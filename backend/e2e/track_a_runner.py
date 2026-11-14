"""
track_a_runner.py - Executes Track A backend checks.
Standard library only. Writes report to backend/e2e/reports/track_a_backend.txt.
"""

import os
import re
import subprocess
import sys
import time
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
REPORTS_DIR = BASE_DIR / 'e2e' / 'reports'
REPORTS_DIR.mkdir(parents=True, exist_ok=True)
REPORT_FILE = REPORTS_DIR / 'track_a_backend.txt'
PYTHON = sys.executable


def run_command(cmd, env=None, timeout=60):
    start = time.time()
    current_env = os.environ.copy()
    if env:
        current_env.update(env)
    proc = subprocess.run(
        cmd,
        cwd=str(BASE_DIR),
        capture_output=True,
        text=True,
        env=current_env,
        timeout=timeout,
    )
    elapsed = time.time() - start
    return proc.returncode, proc.stdout, proc.stderr, elapsed


def check_forbidden_assertions():
    """Checks all backend test files for assertions on forbidden/unauthorized cases."""
    findings = []
    test_files = list(BASE_DIR.glob('**/tests.py')) + list(BASE_DIR.glob('**/tests/**/*.py'))
    # Filter out venv
    test_files = [f for f in test_files if '.venv' not in str(f)]

    for tf in test_files:
        try:
            content = tf.read_text(encoding='utf-8')
            has_forbidden = any(
                pattern in content
                for pattern in ['401', '403', '404', 'Permission denied', 'assertRaises', 'Authentication required']
            )
            findings.append((tf.relative_to(BASE_DIR), has_forbidden))
        except Exception as e:
            findings.append((tf.relative_to(BASE_DIR), f"Error reading: {e}"))
    return findings


def main():
    lines = []
    lines.append("==================================================")
    lines.append("TRACK A: BACKEND VERIFICATION REPORT")
    lines.append("==================================================")

    # 1. System check
    code, out, err, t = run_command([PYTHON, 'manage.py', 'check'])
    lines.append(f"\n[1.1] python manage.py check (exit {code}, {t:.2f}s)")
    lines.append(out.strip() if out else err.strip())

    # 2. Migration check
    code, out, err, t = run_command([PYTHON, 'manage.py', 'makemigrations', '--check', '--dry-run'])
    lines.append(f"\n[1.2] python manage.py makemigrations --check --dry-run (exit {code}, {t:.2f}s)")
    lines.append(out.strip() if out else err.strip())

    # 3. Full test suite with timing and counts
    code, out, err, t = run_command([PYTHON, 'manage.py', 'test', '-v', '2'], timeout=120)
    lines.append(f"\n[1.3] python manage.py test (exit {code}, total {t:.2f}s)")
    combined = (out + "\n" + err).strip()
    
    # Parse test timing and slow tests (> 2.0s)
    slow_tests = []
    match_tests = re.findall(r'(\w+ \([\w\.]+\)) \.\.\. ok', combined)
    lines.append(f"Discovered test count: {len(match_tests)}")
    lines.append(f"Test Run Summary:\n{combined[-300:] if len(combined) > 300 else combined}")

    # 4. Check --deploy with DJANGO_DEBUG=False
    deploy_env = {'DJANGO_DEBUG': 'False'}
    code, out, err, t = run_command([PYTHON, 'manage.py', 'check', '--deploy'], env=deploy_env)
    lines.append(f"\n[2] python manage.py check --deploy (exit {code}, {t:.2f}s)")
    lines.append((out + "\n" + err).strip())

    # 5. Spectacular check
    code, out, err, t = run_command([PYTHON, '-c', 'import drf_spectacular'])
    if code != 0:
        lines.append("\n[4] drf-spectacular: not installed / not found.")
    else:
        code_spec, out_spec, err_spec, _ = run_command([PYTHON, 'manage.py', 'spectacular', '--validate'])
        lines.append(f"\n[4] drf-spectacular validate (exit {code_spec}):\n{(out_spec + err_spec).strip()}")

    # 6. Forbidden assertions analysis
    lines.append("\n[5] Test Suite Quality & Forbidden Cases Audit:")
    for path, has_forbidden in check_forbidden_assertions():
        if has_forbidden is True:
            lines.append(f"  - {path}: PASS (includes forbidden/unauthorized assertions)")
        else:
            lines.append(f"  - {path}: WARNING (no forbidden/security assertions found)")

    # Overall Track A verdict
    report_text = "\n".join(lines)
    with open(REPORT_FILE, 'w', encoding='utf-8') as f:
        f.write(report_text)
    print(report_text)


if __name__ == '__main__':
    main()

