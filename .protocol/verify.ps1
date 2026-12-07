#Requires -Version 5.1
<#
.SYNOPSIS
    P5 Deterministic Verification Harness (feeds Gate B in GOAL-LEDGER.md).
    Auto-detects Foundry, Rust, Node tests + runs secret hygiene scan.
#>
$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $RepoRoot
$env:PATH = "$env:USERPROFILE\.foundry\bin;$env:USERPROFILE\.cargo\bin;$env:PATH"

Write-Host "=== [P5] SECRET HYGIENE SCAN ===" -ForegroundColor DarkYellow
$hits = Get-ChildItem $RepoRoot -Recurse -File -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -notmatch '\\\.git\\|\\node_modules\\|\\target\\|\\.venv\\|\\\.protocol\\verify\.ps1$|\\sovereign-ci\.yml$' -and $_.Extension -in @('.sol','.rs','.js','.mjs','.cjs','.ts','.json','.yaml','.yml','.ps1','.md','.py') } |
    Select-String -Pattern 'sk_live_|sk-ant-|gho_|ghp_|AKIA[0-9A-Z]{16}|BEGIN .*PRIVATE KEY' -ErrorAction SilentlyContinue
if ($hits) {
    $hits | Format-Table Path, LineNumber
    Write-Error "FAIL: Potential secret detected."
    exit 1
}
Write-Host "  PASS: Secret hygiene clean (0 hits)" -ForegroundColor Green

if (Test-Path (Join-Path $RepoRoot "foundry.toml")) {
    Write-Host "=== [P5] FOUNDRY BUILD & TEST ===" -ForegroundColor DarkYellow
    forge build; if ($LASTEXITCODE -ne 0) { exit 1 }
    forge test -vvv; if ($LASTEXITCODE -ne 0) { exit 1 }
}
if (Test-Path (Join-Path $RepoRoot "Cargo.toml")) {
    Write-Host "=== [P5] RUST CARGO TEST & CLIPPY ===" -ForegroundColor DarkYellow
    cargo test --all-targets; if ($LASTEXITCODE -ne 0) { exit 1 }
    cargo clippy --all-targets -- -D warnings; if ($LASTEXITCODE -ne 0) { exit 1 }
}
if (Test-Path (Join-Path $RepoRoot "package.json")) {
    $pkg = Get-Content (Join-Path $RepoRoot "package.json") -Raw | ConvertFrom-Json
    if ($pkg.scripts -and $pkg.scripts.test -and (Test-Path (Join-Path $RepoRoot "node_modules"))) {
        Write-Host "=== [P5] NODE TEST ===" -ForegroundColor DarkYellow
        npm test; if ($LASTEXITCODE -ne 0) { exit 1 }
    }
}
Write-Host "`n[GATE B READY] All deterministic verification checks passed." -ForegroundColor Green
