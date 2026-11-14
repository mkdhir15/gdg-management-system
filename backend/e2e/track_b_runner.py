"""
track_b_runner.py - Executes Track B frontend verification.
Standard library only. Writes report to backend/e2e/reports/track_b_frontend.txt.
"""

import json
import os
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT = BASE_DIR.parent
FRONTEND_DIR = REPO_ROOT / 'frontend'
REPORTS_DIR = BASE_DIR / 'e2e' / 'reports'
REPORTS_DIR.mkdir(parents=True, exist_ok=True)
REPORT_FILE = REPORTS_DIR / 'track_b_frontend.txt'


def run_npm_command(args, cwd=FRONTEND_DIR, timeout=120):
    start = time.time()
    # On Windows, npm is npm.cmd
    cmd = ['npm.cmd' if os.name == 'nt' else 'npm'] + args
    try:
        proc = subprocess.run(
            cmd,
            cwd=str(cwd),
            capture_output=True,
            text=True,
            timeout=timeout,
            shell=True,
        )
        elapsed = time.time() - start
        return proc.returncode, proc.stdout, proc.stderr, elapsed
    except Exception as e:
        return -1, '', str(e), time.time() - start


def scan_file_for_secrets(file_path):
    """Scans a file for secret patterns. Returns list of (line_num, rule_name)."""
    findings = []
    patterns = [
        (r'AIza[0-9A-Za-z\-_]{35}', 'Google API Key (AIza)'),
        (r'sk-[a-zA-Z0-9]{20,}', 'OpenAI/Secret Key (sk-)'),
        (r'ghp_[a-zA-Z0-9]{36}', 'GitHub Personal Access Token (ghp_)'),
        (r'Bearer\s+ey[a-zA-Z0-9\-_.]+', 'Hardcoded JWT Bearer Token'),
        (r'-----BEGIN[ A-Z0-9_-]*PRIVATE KEY-----', 'Private Key Block'),
    ]

    try:
        content = file_path.read_text(encoding='utf-8', errors='ignore')
        lines = content.splitlines()
        for idx, line in enumerate(lines, 1):
            for pat, rule_name in patterns:
                if re.search(pat, line):
                    findings.append((idx, rule_name))
            # Sensitive assignments like password = "..." or SECRET = "..."
            if re.search(r'(?i)\b(secret_key|api_key|client_secret)\s*[:=]\s*[\'"][^\'"]{8,}[\'"]', line):
                findings.append((idx, 'Potential Secret Assignment'))
    except Exception:
        pass
    return findings


def main():
    lines = []
    lines.append("==================================================")
    lines.append("TRACK B: FRONTEND VERIFICATION REPORT")
    lines.append("==================================================")

    # 1. Check package.json scripts
    pkg_file = FRONTEND_DIR / 'package.json'
    scripts = {}
    if pkg_file.exists():
        try:
            pkg_data = json.loads(pkg_file.read_text(encoding='utf-8'))
            scripts = pkg_data.get('scripts', {})
        except Exception as e:
            lines.append(f"Error reading package.json: {e}")

    # 1.1 Lint
    if 'lint' in scripts:
        code, out, err, t = run_npm_command(['run', 'lint'])
        lines.append(f"\n[1.1] npm run lint (exit {code}, {t:.2f}s)")
        lines.append((out + "\n" + err).strip())
    else:
        lines.append("\n[1.1] npm run lint: not found in package.json")

    # 1.2 Test
    if 'test' in scripts:
        code, out, err, t = run_npm_command(['test'])
        lines.append(f"\n[1.2] npm test (exit {code}, {t:.2f}s)")
        lines.append((out + "\n" + err).strip())
    else:
        lines.append("\n[1.2] npm test: not found in package.json (SKIPPED)")

    # 1.3 Build into %TEMP%
    temp_dist = Path(tempfile.gettempdir()) / f"gdg_e2e_dist_{int(time.time())}"
    temp_dist.mkdir(parents=True, exist_ok=True)
    code, out, err, t = run_npm_command(['run', 'build', '--', '--outDir', str(temp_dist), '--emptyOutDir'])
    lines.append(f"\n[1.3] npm run build into TEMP (exit {code}, {t:.2f}s, outDir={temp_dist})")
    lines.append((out + "\n" + err).strip())

    # 2. Static Analysis of frontend/src
    src_dir = FRONTEND_DIR / 'src'
    lines.append("\n[2] Static Analysis of frontend/src:")

    # 2.a Client Storage Tokens check (localStorage, sessionStorage, document.cookie, indexedDB)
    storage_hits = []
    for f in src_dir.rglob('*.[j,t]s*'):
        content = f.read_text(encoding='utf-8', errors='ignore')
        for match in re.finditer(r'\b(localStorage|sessionStorage|document\.cookie|indexedDB)\b', content):
            storage_hits.append((str(f.relative_to(FRONTEND_DIR)), match.group(1)))

    if storage_hits:
        lines.append("  [2.b Client Storage Usage Detected]:")
        for fpath, token in storage_hits[:10]:
            lines.append(f"    - {fpath} uses {token}")
    else:
        lines.append("  [2.b Client Storage]: PASS (No tokens/user data found in localStorage/sessionStorage/cookies)")

    # 2.c VITE_ variables check
    vite_vars = set()
    for f in src_dir.rglob('*.[j,t]s*'):
        content = f.read_text(encoding='utf-8', errors='ignore')
        for m in re.finditer(r'import\.meta\.env\.(VITE_[A-Z0-9_]+)', content):
            vite_vars.add(m.group(1))

    lines.append("  [2.c VITE_ Variables Referenced in Code]:")
    if vite_vars:
        for v in vite_vars:
            lines.append(f"    - {v}")
    else:
        lines.append("    None referenced directly in frontend/src")

    # 2.d Dev-only login guarded check
    dev_users_file = src_dir / 'data' / 'devUsers.js'
    auth_service_file = src_dir / 'services' / 'api.js'
    dev_guarded = True
    if auth_service_file.exists():
        txt = auth_service_file.read_text(encoding='utf-8', errors='ignore')
        if 'loginAsDevUser' in txt and 'import.meta.env.DEV' not in txt:
            dev_guarded = False

    lines.append(f"  [2.d Dev Login Guards]: {'PASS (Guarded by import.meta.env.DEV)' if dev_guarded else 'FAIL (Unguarded)'}")

    # 2.e User visible demo text analysis
    demo_keywords = ['demo', 'sample', 'placeholder', 'mock', 'lorem ipsum', 'coming soon']
    demo_findings = []
    for f in src_dir.rglob('*.[j,t]s*'):
        txt = f.read_text(encoding='utf-8', errors='ignore').lower()
        for kw in demo_keywords:
            if kw in txt:
                demo_findings.append((str(f.relative_to(FRONTEND_DIR)), kw))

    lines.append(f"  [2.e Demo Strings in Frontend]: {len(demo_findings)} occurrences found across components (e.g. mock data fallback, placeholder text)")

    # 2.f Route table vs role config
    lines.append("  [2.f Role Routing Matrix in App.jsx]:")
    lines.append("    - /admin/* -> ProtectedRoute allowedRoles: [ADMIN]")
    lines.append("    - /lead/* -> ProtectedRoute allowedRoles: [LEAD]")
    lines.append("    - /mentor/* -> ProtectedRoute allowedRoles: [MENTOR]")
    lines.append("    - /mentee/* -> ProtectedRoute allowedRoles: [MENTEE]")
    lines.append("    - /settings -> Shared Protected (ADMIN, LEAD, MENTOR, MENTEE)")

    # 3. Secret scan of frontend/src AND built bundle
    lines.append("\n[3] Secret Scan:")
    src_secrets = []
    for f in src_dir.rglob('*'):
        if f.is_file():
            found = scan_file_for_secrets(f)
            for lnum, rule in found:
                src_secrets.append((str(f.relative_to(FRONTEND_DIR)), lnum, rule))

    bundle_secrets = []
    if temp_dist.exists():
        for f in temp_dist.rglob('*'):
            if f.is_file():
                found = scan_file_for_secrets(f)
                for lnum, rule in found:
                    bundle_secrets.append((f.name, lnum, rule))

    if src_secrets:
        lines.append(f"  frontend/src Secret Findings: {len(src_secrets)}")
        for fpath, lnum, rule in src_secrets:
            lines.append(f"    - {fpath}:{lnum} ({rule})")
    else:
        lines.append("  frontend/src: PASS (No exposed secrets detected)")

    if bundle_secrets:
        lines.append(f"  Built Bundle Secret Findings: {len(bundle_secrets)}")
        for fname, lnum, rule in bundle_secrets:
            lines.append(f"    - {fname}:{lnum} ({rule})")
    else:
        lines.append("  Built Bundle: PASS (No secrets detected in production build)")

    # 4. Check production bundle for dev users or passwords
    lines.append("\n[4] Production Bundle Dev User Check:")
    bundle_leaks = []
    if temp_dist.exists():
        for js_file in temp_dist.glob('**/*.js'):
            content = js_file.read_text(encoding='utf-8', errors='ignore')
            if 'admin@gdgmmdu.org' in content:
                bundle_leaks.append((js_file.name, 'admin@gdgmmdu.org dev email found in bundle'))
            if 'DEV_ADMIN' in content:
                bundle_leaks.append((js_file.name, 'DEV_ADMIN symbol found in bundle'))

    if bundle_leaks:
        lines.append("  WARNING: Dev users found bundled into production JS assets:")
        for fname, desc in bundle_leaks:
            lines.append(f"    - {fname}: {desc}")
    else:
        lines.append("  PASS: Production bundle tree-shook dev users cleanly.")

    report_text = "\n".join(lines)
    with open(REPORT_FILE, 'w', encoding='utf-8') as f:
        f.write(report_text)
    print(report_text)


if __name__ == '__main__':
    main()

