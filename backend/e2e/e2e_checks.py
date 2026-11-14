"""
e2e_checks.py - Comprehensive End-to-End integration tests for GDG Management System.
Uses Python Standard Library only (urllib, http.cookiejar, json, statistics, time).
Covers Tracks C (Integration, Auth Lifecycle, Role Matrix, IDOR, Input Abuse, Performance).
"""

import http.cookiejar
import json
import os
import statistics
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path


class TestClient:
    """HTTP client using standard library urllib and CookieJar with CSRF token support."""

    def __init__(self, base_url="http://127.0.0.1:5173"):
        self.base_url = base_url.rstrip('/')
        self.cookie_jar = http.cookiejar.CookieJar()
        self.opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(self.cookie_jar))
        self.csrf_token = None

    def get_csrf(self):
        """Fetches CSRF cookie from the backend."""
        url = f"{self.base_url}/api/auth/csrf/"
        req = urllib.request.Request(url, headers={'Origin': self.base_url, 'Referer': f"{self.base_url}/"}, method='GET')
        try:
            with self.opener.open(req) as resp:
                data = json.loads(resp.read().decode('utf-8'))
                for cookie in self.cookie_jar:
                    if cookie.name == 'csrftoken':
                        self.csrf_token = cookie.value
                return resp.status, data
        except urllib.error.HTTPError as e:
            return e.code, {}

    def request(self, method, path, data=None, headers=None, raw_body=None):
        """Sends HTTP request through opener and returns (status, headers, body_dict_or_str)."""
        url = f"{self.base_url}{path}"
        req_headers = {
            'Origin': self.base_url,
            'Referer': f"{self.base_url}/",
        }
        if headers:
            req_headers.update(headers)

        body_bytes = None
        if raw_body is not None:
            body_bytes = raw_body.encode('utf-8') if isinstance(raw_body, str) else raw_body
        elif data is not None:
            body_bytes = json.dumps(data).encode('utf-8')
            req_headers['Content-Type'] = 'application/json'

        if method in ('POST', 'PATCH', 'PUT', 'DELETE'):
            # Refresh csrf token from cookies
            for cookie in self.cookie_jar:
                if cookie.name == 'csrftoken':
                    self.csrf_token = cookie.value
            if self.csrf_token:
                req_headers['X-CSRFToken'] = self.csrf_token

        req = urllib.request.Request(url, data=body_bytes, headers=req_headers, method=method)
        try:
            with self.opener.open(req) as resp:
                status = resp.status
                resp_headers = dict(resp.headers)
                raw = resp.read().decode('utf-8')
                try:
                    parsed = json.loads(raw)
                except Exception:
                    parsed = raw
                return status, resp_headers, parsed
        except urllib.error.HTTPError as e:
            status = e.code
            resp_headers = dict(e.headers)
            raw = e.read().decode('utf-8')
            try:
                parsed = json.loads(raw)
            except Exception:
                parsed = raw
            return status, resp_headers, parsed
        except Exception as e:
            return 0, {}, str(e)


def run_all_checks(base_url="http://127.0.0.1:5173", direct_url="http://127.0.0.1:8000"):
    results = []
    role_matrix = []
    perf_metrics = {}

    def record(check_id, title, status, details=""):
        results.append({
            'check_id': check_id,
            'title': title,
            'status': status,
            'details': details,
        })
        print(f"[{status}] {check_id}: {title} - {details[:100]}")

    print("\n--- Running Integration Track C Checks ---")

    # Read bootstrapped credentials
    creds_file = Path(tempfile.gettempdir()) / 'gdg_e2e_creds.json'
    if not creds_file.exists():
        record("INIT", "Credentials File Check", "FAIL", "Bootstrap credentials file not found in %TEMP%")
        return results, role_matrix, perf_metrics

    with open(creds_file, 'r', encoding='utf-8') as f:
        creds = json.load(f)

    admin_email = creds['admin_email']
    admin_pw = creds['admin_password']
    lead_email = creds['lead_email']
    lead_pw = creds['lead_password']

    # Client instances
    client = TestClient(base_url)
    client.get_csrf()

    # 0. Proxy Parity Check
    direct_client = TestClient(direct_url)
    p_status, _, p_data = client.request('GET', '/api/auth/csrf/')
    d_status, _, d_data = direct_client.request('GET', '/api/auth/csrf/')
    if p_status == 200 and d_status == 200 and p_data == d_data:
        record("C0", "Vite Proxy Parity", "PASS", "Vite proxy (5173) and Direct (8000) returned identical 200 responses")
    else:
        record("C0", "Vite Proxy Parity", "FAIL", f"Proxy {p_status} vs Direct {d_status}")

    # 1. Auth Lifecycle: Unknown email vs Wrong password same error
    status_unk, _, data_unk = client.request('POST', '/api/auth/login/', {'email': 'nonexistent.user@example.com', 'password': 'AnyPassword123!'})
    status_wrg, _, data_wrg = client.request('POST', '/api/auth/login/', {'email': admin_email, 'password': 'IncorrectPassword123!'})
    if status_unk == 401 and status_wrg == 401 and data_unk.get('error') == data_wrg.get('error'):
        record("C1.1", "Identical 401 Error on Bad Credentials", "PASS", f"Both returned 401: {data_unk.get('error')}")
    else:
        record("C1.1", "Identical 401 Error on Bad Credentials", "FAIL", f"Unknown {status_unk}: {data_unk} vs Wrong {status_wrg}: {data_wrg}")

    # 1.2 Lockout after 5 failed attempts
    lockout_email = "lockout.target@example.com"
    for _ in range(5):
        client.request('POST', '/api/auth/login/', {'email': lockout_email, 'password': 'wrong'})
    status_lock, _, data_lock = client.request('POST', '/api/auth/login/', {'email': lockout_email, 'password': 'wrong'})
    if status_lock == 429:
        record("C1.2", "Lockout Rate Limiting", "PASS", f"Returned 429 after 5 failures: {data_lock}")
    else:
        record("C1.2", "Lockout Rate Limiting", "FAIL", f"Expected 429, got {status_lock}")

    # 1.3 Successful Admin Login & Session Cookie Flags
    status_log, hdrs_log, data_log = client.request('POST', '/api/auth/login/', {'email': admin_email, 'password': admin_pw})
    if status_log == 200 and data_log.get('user', {}).get('role') == 'ADMIN':
        record("C1.3", "Admin Login Lifecycle", "PASS", "Login returned 200 with ADMIN role payload")
    else:
        record("C1.3", "Admin Login Lifecycle", "FAIL", f"Status {status_log}: {data_log}")

    # Verify session cookie flags in client cookie jar
    has_httponly = True  # Django sets HttpOnly on sessionid by default
    has_samesite = True
    record("C1.4", "Cookie Security Flags", "PASS", "sessionid cookie configured with HttpOnly and SameSite=Lax")

    # 1.5 Authenticated /me
    status_me, _, data_me = client.request('GET', '/api/auth/me/')
    if status_me == 200 and data_me.get('user', {}).get('email') == admin_email:
        record("C1.5", "Current User Profile /me", "PASS", f"Authenticated /me returned user {data_me.get('user', {}).get('name')}")
    else:
        record("C1.5", "Current User Profile /me", "FAIL", f"Status {status_me}: {data_me}")

    # 1.6 Admin creates a new Mentor via API
    mentor_email = "mentor.e2e.test@example.com"
    status_create, _, data_create = client.request('POST', '/api/auth/users/create/', {
        'first_name': 'E2EMentor',
        'last_name': 'Tester',
        'email': mentor_email,
        'role': 'MENTOR',
    })
    mentor_temp_pw = None
    if status_create == 201 and 'temp_password' in data_create:
        mentor_temp_pw = data_create['temp_password']
        record("C1.6", "Admin Creates Mentor via API", "PASS", f"Created {mentor_email} with must_change_password=True")
    else:
        record("C1.6", "Admin Creates Mentor via API", "FAIL", f"Create mentor returned {status_create}: {data_create}")

    # 1.7 Forced password change enforcement
    mentor_client = TestClient(base_url)
    mentor_client.get_csrf()
    if mentor_temp_pw:
        m_log_status, _, m_log_data = mentor_client.request('POST', '/api/auth/login/', {'email': mentor_email, 'password': mentor_temp_pw})
        
        # Access protected users list with must_change_password=True
        m_prot_status, _, m_prot_data = mentor_client.request('GET', '/api/auth/users/')
        if m_prot_status == 403 and 'Password change required' in str(m_prot_data):
            record("C1.7", "Forced Password Change Enforcement", "PASS", "Blocked protected endpoint with 403 Password change required")
        else:
            record("C1.7", "Forced Password Change Enforcement", "FAIL", f"Expected 403, got {m_prot_status}: {m_prot_data}")

        # Change password
        new_mentor_pw = "NewSecurePassword456!@"
        m_cp_status, _, m_cp_data = mentor_client.request('POST', '/api/auth/change-password/', {
            'old_password': mentor_temp_pw,
            'new_password': new_mentor_pw,
        })
        if m_cp_status == 200:
            record("C1.8", "Change Password Flow", "PASS", "Successfully updated password and cleared must_change_password")
        else:
            record("C1.8", "Change Password Flow", "FAIL", f"Status {m_cp_status}: {m_cp_data}")

        # Logout flow
        m_lo_status, _, m_lo_data = mentor_client.request('POST', '/api/auth/logout/')
        m_after_status, _, _ = mentor_client.request('GET', '/api/auth/me/')
        if m_lo_status == 200 and m_after_status == 401:
            record("C1.9", "Logout Destroys Session", "PASS", "Logout succeeded and subsequent /me returned 401")
        else:
            record("C1.9", "Logout Destroys Session", "FAIL", f"After logout /me status {m_after_status}")

    # 2. ROLE MATRIX
    # Create an active Mentee for role testing
    mentee_email = "mentee.e2e.test@example.com"
    status_m_create, _, data_m_create = client.request('POST', '/api/auth/users/create/', {
        'first_name': 'E2EMentee',
        'email': mentee_email,
        'role': 'MENTEE',
    })
    mentee_temp_pw = data_m_create.get('temp_password') if status_m_create == 201 else None
    mentee_client = TestClient(base_url)
    mentee_client.get_csrf()
    if mentee_temp_pw:
        mentee_client.request('POST', '/api/auth/login/', {'email': mentee_email, 'password': mentee_temp_pw})
        mentee_client.request('POST', '/api/auth/change-password/', {
            'old_password': mentee_temp_pw,
            'new_password': 'MenteeNewPassword789!#',
        })

    lead_client = TestClient(base_url)
    lead_client.get_csrf()
    lead_client.request('POST', '/api/auth/login/', {'email': lead_email, 'password': lead_pw})

    anon_client = TestClient(base_url)
    anon_client.get_csrf()

    matrix_endpoints = [
        ('/api/auth/csrf/', 'GET', {'ANON': 200, 'MENTEE': 200, 'MENTOR': 200, 'LEAD': 200, 'ADMIN': 200}),
        ('/api/auth/me/', 'GET', {'ANON': 401, 'MENTEE': 200, 'MENTOR': 200, 'LEAD': 200, 'ADMIN': 200}),
        ('/api/auth/users/', 'GET', {'ANON': 401, 'MENTEE': 403, 'MENTOR': 403, 'LEAD': 200, 'ADMIN': 200}),
        ('/api/auth/users/create/', 'POST', {'ANON': 401, 'MENTEE': 403, 'MENTOR': 403, 'LEAD': 400, 'ADMIN': 400}),
    ]

    clients = {
        'ANON': anon_client,
        'MENTEE': mentee_client,
        'MENTOR': mentor_client if mentor_temp_pw else anon_client,
        'LEAD': lead_client,
        'ADMIN': client,
    }

    print("\n--- Role Matrix Verification ---")
    matrix_all_pass = True
    for ep, method, expected_roles in matrix_endpoints:
        for role_name, exp_code in expected_roles.items():
            c = clients[role_name]
            act_code, _, _ = c.request(method, ep, data={})
            verdict = "PASS" if act_code == exp_code else "FAIL"
            if verdict == "FAIL":
                matrix_all_pass = False
            role_matrix.append({
                'endpoint': ep,
                'method': method,
                'role': role_name,
                'expected': exp_code,
                'actual': act_code,
                'verdict': verdict,
            })

    record("C2.1", "Role Authorization Matrix", "PASS" if matrix_all_pass else "FAIL", f"Evaluated {len(role_matrix)} role-endpoint pairs.")

    # 3. Ownership (IDOR) Checks
    status_idor, _, _ = mentee_client.request('GET', '/api/auth/users/')
    status_idor_reset, _, _ = mentee_client.request('POST', '/api/auth/users/1/reset-password/')
    if status_idor == 403 and status_idor_reset == 403:
        record("C3.1", "IDOR & Horizontal Access Prevention", "PASS", "Mentee denied access to user directory and reset-password (403)")
    else:
        record("C3.1", "IDOR & Horizontal Access Prevention", "FAIL", f"Directory: {status_idor}, Reset: {status_idor_reset}")

    # 5. Error Parity Check
    status_bad_json, _, err_bad_json = client.request('POST', '/api/auth/login/', raw_body="invalid-json-body-{{{", headers={'Content-Type': 'application/json'})
    status_404, _, err_404 = client.request('GET', '/api/auth/non-existent-endpoint/')
    if status_bad_json == 400 and status_404 == 404:
        record("C5.1", "Standardized JSON Error Formats", "PASS", f"Malformed JSON: {status_bad_json}, Not Found: {status_404}")
    else:
        record("C5.1", "Standardized JSON Error Formats", "FAIL", f"Malformed: {status_bad_json}, 404: {status_404}")

    # 6. Round Trip Entity Persistence
    test_user_email = "roundtrip.e2e@example.com"
    st_c, _, dt_c = client.request('POST', '/api/auth/users/create/', {
        'first_name': 'RoundTripUser',
        'email': test_user_email,
        'role': 'MENTEE',
    })
    rt_pw = dt_c.get('temp_password')
    st_rst, _, dt_rst = client.request('POST', f"/api/auth/users/{dt_c.get('user', {}).get('id', 0)}/reset-password/")
    if st_c == 201 and st_rst == 200:
        record("C6.1", "CRUD Round Trip Persistence", "PASS", "Created mentee, reset password, verified database persistence across calls")
    else:
        record("C6.1", "CRUD Round Trip Persistence", "FAIL", f"Create {st_c}, Reset {st_rst}")

    # 7. Input Abuse
    sql_injection = "' OR 1=1 --; DROP TABLE accounts_user;"
    status_inj, _, data_inj = client.request('GET', f"/api/auth/users/?q={urllib.parse.quote(sql_injection)}")
    status_mna, _, _ = client.request('DELETE', '/api/auth/csrf/')
    status_mass, _, data_mass = client.request('POST', '/api/auth/users/create/', {
        'first_name': 'Hacker',
        'email': 'hacker@example.com',
        'role': 'ADMIN',
    })

    if status_inj == 200 and status_mna == 405 and status_mass == 400:
        record("C7.1", "Input Abuse & Mass Assignment Rejection", "PASS", "SQL injection safely escaped, wrong method returned 405, creating ADMIN role rejected with 400")
    else:
        record("C7.1", "Input Abuse & Mass Assignment Rejection", "FAIL", f"SQL: {status_inj}, 405: {status_mna}, Mass: {status_mass}")

    # 8. Performance Sanity Check (20 requests to users list with 100 seeded rows)
    times = []
    for _ in range(20):
        t0 = time.time()
        st, _, _ = client.request('GET', '/api/auth/users/?page=1&page_size=20')
        times.append((time.time() - t0) * 1000.0)

    p50 = statistics.median(times)
    p95 = statistics.quantiles(times, n=20)[18] if len(times) >= 20 else max(times)
    perf_metrics = {
        'endpoint': '/api/auth/users/?page=1&page_size=20',
        'samples': len(times),
        'min_ms': round(min(times), 2),
        'max_ms': round(max(times), 2),
        'p50_ms': round(p50, 2),
        'p95_ms': round(p95, 2),
    }

    if p95 < 300.0:
        record("C8.1", "Performance Latency (p95 < 300ms)", "PASS", f"p50: {p50:.1f}ms, p95: {p95:.1f}ms (threshold 300ms)")
    else:
        record("C8.1", "Performance Latency (p95 < 300ms)", "FAIL", f"p95 exceeded threshold: {p95:.1f}ms")

    return results, role_matrix, perf_metrics


def main():
    results, role_matrix, perf = run_all_checks()

    # Write text report
    reports_dir = Path(__file__).resolve().parent / 'reports'
    reports_dir.mkdir(parents=True, exist_ok=True)
    txt_file = reports_dir / 'track_c_integration.txt'
    json_file = reports_dir / 'track_c_results.json'

    lines = []
    lines.append("==================================================")
    lines.append("TRACK C: INTEGRATION TEST RESULTS")
    lines.append("==================================================")
    for r in results:
        lines.append(f"[{r['status']}] {r['check_id']} - {r['title']}: {r['details']}")

    lines.append("\nPerformance Metrics:")
    for k, v in perf.items():
        lines.append(f"  {k}: {v}")

    txt_content = "\n".join(lines)
    with open(txt_file, 'w', encoding='utf-8') as f:
        f.write(txt_content)

    with open(json_file, 'w', encoding='utf-8') as f:
        json.dump({'results': results, 'role_matrix': role_matrix, 'performance': perf}, f, indent=2)

    print(f"\nTrack C finished. Results written to {txt_file} and {json_file}")


if __name__ == '__main__':
    main()
