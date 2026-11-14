# run_e2e.ps1 - Automated End-to-End Test Orchestrator for GDG Management System
# Supports switches: -Quick, -SkipBrowser
# Uses throwaway test database only (backend/e2e/e2e.sqlite3)

[CmdletBinding()]
param (
    [switch]$Quick,
    [switch]$SkipBrowser
)

$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$BackendDir = Split-Path -Parent $ScriptDir
$RepoRoot = Split-Path -Parent $BackendDir
$FrontendDir = Join-Path $RepoRoot "frontend"
$ReportsDir = Join-Path $ScriptDir "reports"
$Python = Join-Path $BackendDir ".venv\Scripts\python.exe"

if (!(Test-Path $ReportsDir)) {
    New-Item -ItemType Directory -Path $ReportsDir -Force | Out-Null
}

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "GDG MANAGEMENT SYSTEM - E2E INTEGRATION SUITE" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Python Executable: $Python"
Write-Host "Frontend Directory: $FrontendDir"
Write-Host "Reports Directory: $ReportsDir"

# 1. Port Verification
Write-Host "`n[STEP 1] Checking ports 8000 and 5173..." -ForegroundColor Yellow
$occupied8000 = Get-NetTCPConnection -LocalPort 8000 -ErrorAction SilentlyContinue | Where-Object { $_.State -eq 'Listen' }
$occupied5173 = Get-NetTCPConnection -LocalPort 5173 -ErrorAction SilentlyContinue | Where-Object { $_.State -eq 'Listen' }

if ($occupied8000) {
    Write-Error "ABORT: Port 8000 is already in use by PID $($occupied8000.OwningProcess). Stop it before running tests."
    exit 1
}
if ($occupied5173) {
    Write-Error "ABORT: Port 5173 is already in use by PID $($occupied5173.OwningProcess). Stop it before running tests."
    exit 1
}
Write-Host "[OK] Ports 8000 and 5173 are free." -ForegroundColor Green

# 2. Database Bootstrap
Write-Host "`n[STEP 2] Setting up throwaway database..." -ForegroundColor Yellow
& $Python (Join-Path $ScriptDir "setup_e2e.py")
if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to bootstrap throwaway database."
    exit 1
}

$backendProc = $null
$frontendProc = $null
$overallSuccess = $true

try {
    # 3. Launch Track A & Track B in parallel
    Write-Host "`n[STEP 3] Launching Track A (Backend) and Track B (Frontend) in parallel..." -ForegroundColor Yellow
    
    $trackAJobs = Start-Process -FilePath $Python -ArgumentList (Join-Path $ScriptDir "track_a_runner.py") -WorkingDirectory $BackendDir -NoNewWindow -PassThru
    $trackBJobs = Start-Process -FilePath $Python -ArgumentList (Join-Path $ScriptDir "track_b_runner.py") -WorkingDirectory $BackendDir -NoNewWindow -PassThru

    # 4. Launch Django backend server on 127.0.0.1:8000
    Write-Host "`n[STEP 4] Starting Django throwaway server on 127.0.0.1:8000..." -ForegroundColor Yellow
    $backendProc = Start-Process -FilePath $Python `
        -ArgumentList "manage.py runserver 127.0.0.1:8000 --settings=config.settings_e2e --noreload" `
        -WorkingDirectory $BackendDir `
        -PassThru

    Write-Host "[OK] Backend server started with PID: $($backendProc.Id)" -ForegroundColor Green

    # 5. Launch Vite frontend dev server on 127.0.0.1:5173 with VITE_USE_REAL_API=true
    Write-Host "`n[STEP 5] Starting Vite frontend server on 127.0.0.1:5173..." -ForegroundColor Yellow
    $env:VITE_USE_REAL_API = "true"
    $npmCmd = if ($IsWindows -or $env:OS -like "*Windows*") { "npm.cmd" } else { "npm" }
    
    $frontendProc = Start-Process -FilePath $npmCmd `
        -ArgumentList "run dev -- --port 5173 --host 127.0.0.1" `
        -WorkingDirectory $FrontendDir `
        -PassThru

    Write-Host "[OK] Frontend server started with PID: $($frontendProc.Id)" -ForegroundColor Green

    # 6. Poll both servers until ready
    Write-Host "`n[STEP 6] Waiting for servers to respond..." -ForegroundColor Yellow
    $maxWait = 30
    $waited = 0
    $backendReady = $false
    $frontendReady = $false

    while ($waited -lt $maxWait) {
        if (-not $backendReady) {
            try {
                $resp = Invoke-WebRequest -Uri "http://127.0.0.1:8000/api/auth/csrf/" -UseBasicParsing -TimeoutSec 2 -ErrorAction SilentlyContinue
                if ($resp.StatusCode -eq 200) { $backendReady = $true }
            } catch {}
        }
        if (-not $frontendReady) {
            try {
                $resp = Invoke-WebRequest -Uri "http://127.0.0.1:5173/" -UseBasicParsing -TimeoutSec 2 -ErrorAction SilentlyContinue
                if ($resp.StatusCode -eq 200) { $frontendReady = $true }
            } catch {}
        }

        if ($backendReady -and $frontendReady) { break }
        Start-Sleep -Seconds 1
        $waited++
    }

    if (-not $backendReady) {
        Write-Error "Timeout waiting for Django backend server on port 8000."
        $overallSuccess = $false
    }
    if (-not $frontendReady) {
        Write-Error "Timeout waiting for Vite frontend server on port 5173."
        $overallSuccess = $false
    }

    if ($backendReady -and $frontendReady) {
        Write-Host "[OK] Both servers are responsive!" -ForegroundColor Green

        # 7. Execute Track C Integration Checks
        Write-Host "`n[STEP 7] Executing Track C Integration checks..." -ForegroundColor Yellow
        & $Python (Join-Path $ScriptDir "e2e_checks.py")
        if ($LASTEXITCODE -ne 0) {
            $overallSuccess = $false
        }
    }

    # Wait for Track A and Track B to conclude
    Write-Host "`n[STEP 8] Awaiting Track A and Track B completion..." -ForegroundColor Yellow
    $trackAJobs | Wait-Process -Timeout 120 -ErrorAction SilentlyContinue
    $trackBJobs | Wait-Process -Timeout 120 -ErrorAction SilentlyContinue

} finally {
    Write-Host "`n[STEP 9] Stopping server processes by exact PID..." -ForegroundColor Yellow
    if ($backendProc -and (-not $backendProc.HasExited)) {
        Stop-Process -Id $backendProc.Id -Force -ErrorAction SilentlyContinue
        Write-Host "Stopped backend PID: $($backendProc.Id)"
    }
    if ($frontendProc -and (-not $frontendProc.HasExited)) {
        Stop-Process -Id $frontendProc.Id -Force -ErrorAction SilentlyContinue
        Write-Host "Stopped frontend PID: $($frontendProc.Id)"
    }

    # Clean up throwaway database
    $throwawayDb = Join-Path $ScriptDir "e2e.sqlite3"
    if (Test-Path $throwawayDb) {
        Remove-Item $throwawayDb -Force -ErrorAction SilentlyContinue
        Write-Host "Removed throwaway database: $throwawayDb"
    }

    # Clean up temp credentials
    $tempCreds = Join-Path $env:TEMP "gdg_e2e_creds.json"
    if (Test-Path $tempCreds) {
        Remove-Item $tempCreds -Force -ErrorAction SilentlyContinue
        Write-Host "Removed temp credentials file: $tempCreds"
    }
}

Write-Host "`n==================================================" -ForegroundColor Cyan
if ($overallSuccess) {
    Write-Host "E2E SUITE COMPLETED SUCCESSFULLY" -ForegroundColor Green
    exit 0
} else {
    Write-Host "E2E SUITE FINISHED WITH FINDINGS/FAILURES" -ForegroundColor Red
    exit 1
}

