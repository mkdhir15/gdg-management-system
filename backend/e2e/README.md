throwaway test database only

# GDG Management System - E2E Integration Test Suite

This directory contains the automated end-to-end integration and QA testing framework for the GDG Management System. It tests the Django backend and Vite/React frontend both in parallel and together.

## Safety & Isolation Guarantees
- **Zero Production/Local DB Impact**: All tests run exclusively against a throwaway SQLite database (`backend/e2e/e2e.sqlite3`) using `config.settings_e2e`. Never touches `backend/.env` or any production database.
- **Runtime Generated Credentials**: No hardcoded test passwords in repo code. Passwords are generated using Python's `secrets` module and kept in memory or temp files.
- **Strict Process Hygiene**: Server processes (Django on `127.0.0.1:8000` and Vite on `127.0.0.1:5173`) are spawned with `Start-Process`, tracked by exact PID, and cleanly stopped in `try/finally` blocks.

## How to Run

Open PowerShell in the repository root (`gdg-management-system`):

### 1. Full E2E Integration Suite (Recommended)
Runs all preflight checks, Track A (backend unit/deploy tests), Track B (frontend static analysis/lint/build/security audit), starts both test servers, runs Track C (cross-tier API & auth lifecycle checks), and cleans up:

```powershell
powershell -ExecutionPolicy Bypass -File backend\e2e\run_e2e.ps1 -SkipBrowser
```

### 2. Quick Mode
Runs core smoke checks and auth verification only:

```powershell
powershell -ExecutionPolicy Bypass -File backend\e2e\run_e2e.ps1 -Quick -SkipBrowser
```

### Available Switches
- `-Quick`: Runs quick smoke checks instead of full deep checks.
- `-SkipBrowser`: Skips Track D (manual browser smoke test checklist). Recommended since the test runner uses Python standard library without browser drivers.
- `-DebugKeepServer`: Keeps the test servers running on 8000 and 5173 after tests finish so you can manually inspect the API via curl or Postman.

## Reports Generated
All test execution outputs are written to `backend/e2e/reports/`:
- `DETECTION.md`: Pre-flight feature coverage & contract detection table.
- `INTEGRATION_REPORT.md`: Comprehensive 9-section master integration report.
- `track_a_backend.txt`: Django unit tests, deploy check, migration dry-run.
- `track_b_frontend.txt`: ESLint, Vite build check, bundle secret scan, client storage audit.
- `track_c_integration.txt`: Live HTTP proxy parity, auth lifecycle, role matrix, IDOR, input abuse, and latency benchmarks.
- `track_c_results.json`: Raw structured JSON output of Track C integration checks.

