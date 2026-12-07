#Requires -Version 5.1
<#
.SYNOPSIS
    Idempotent 1-Click Launcher for the entire UnyKorn Sovereign + Quantum Stack on DIGITALGIANT.
    1. Pre-flight check (RTX 5090 VRAM, HF_HOME on C:, disk headroom, PM2)
    2. Boot sequence (Ollama :11434, OpenClaw Gateway :18789, Quantum Adapter :4420, PM2 fleet)
    3. Live end-to-end wiring handshake (halts immediately if any check fails)
    4. Opens UnyKorn Sovereign VS Code (and optional Floating Kal+Hobbs+Finn Trio with -WithTrio)
#>
param(
    [switch]$WithTrio,
    [switch]$NoOpenUI
)
$ErrorActionPreference = "Stop"
$env:PATH = "$env:USERPROFILE\.foundry\bin;$env:USERPROFILE\.cargo\bin;$env:USERPROFILE\AppData\Local\Programs\Ollama;$env:APPDATA\npm;$env:PATH"
$env:HF_HOME = "$env:USERPROFILE\.cache\huggingface"

Write-Host "=== [1/4] PRE-FLIGHT CHECK (GPU, HF_HOME, DISK) ===" -ForegroundColor DarkYellow
$guardJson = node C:\Unykorn-Brain\_ops\sovereign-guardrails.mjs | ConvertFrom-Json
if (-not $guardJson.cache.ok) {
    Write-Error "Pre-flight failed: $($guardJson.cache.reason)"
    exit 1
}
Write-Host "  GPU: $($guardJson.gpu.name) | Free VRAM: $($guardJson.gpu.free_mib) MiB | C: Free: $($guardJson.cache.c_free_gb) GB" -ForegroundColor Green

Write-Host "=== [2/4] BOOT SEQUENCE (OLLAMA -> GATEWAY -> QUANTUM ADAPTER -> PM2) ===" -ForegroundColor DarkYellow
# Ensure Ollama
try { Invoke-WebRequest -Uri http://127.0.0.1:11434/api/version -TimeoutSec 2 -UseBasicParsing | Out-Null }
catch {
    Write-Host "  Starting Ollama..." -ForegroundColor Yellow
    Start-Process "$env:USERPROFILE\AppData\Local\Programs\Ollama\ollama.exe" -ArgumentList "serve" -WindowStyle Hidden
    Start-Sleep -Seconds 3
}

# Ensure OpenClaw Gateway
try { Invoke-WebRequest -Uri http://127.0.0.1:18789/health -TimeoutSec 2 -UseBasicParsing | Out-Null }
catch {
    Write-Host "  Starting OpenClaw Gateway..." -ForegroundColor Yellow
    Start-ScheduledTask -TaskName "OpenClaw Gateway" -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 4
}

# Ensure Quantum Adapter (:4420) via PM2
$qUp = $false
try {
    $qh = Invoke-RestMethod -Uri http://127.0.0.1:4420/health -TimeoutSec 2
    if ($qh.ok) { $qUp = $true }
} catch {}

if (-not $qUp) {
    Write-Host "  Starting unykorn-quantum-adapter (:4420) in PM2..." -ForegroundColor Yellow
    pm2 start C:\Unykorn-Brain\_ops\quantum-adapter.mjs --name unykorn-quantum-adapter 2>&1 | Out-Null
    pm2 save | Out-Null
    for ($i = 0; $i -lt 10; $i++) {
        Start-Sleep -Seconds 1
        try {
            $qh = Invoke-RestMethod -Uri http://127.0.0.1:4420/health -TimeoutSec 2
            if ($qh.ok) { $qUp = $true; break }
        } catch {}
    }
}
if (-not $qUp) {
    Write-Error "FATAL: unykorn-quantum-adapter (:4420) failed health check."
    exit 1
}

Write-Host "=== [3/4] LIVE END-TO-END WIRING HANDSHAKE ===" -ForegroundColor DarkYellow
$checks = @(
    @{ Name = "Ollama RTX 5090 (:11434)";    Url = "http://127.0.0.1:11434/api/version" },
    @{ Name = "OpenClaw Gateway (:18789)";   Url = "http://127.0.0.1:18789/health" },
    @{ Name = "Hermes Router (:4000)";       Url = "http://127.0.0.1:4000/health" },
    @{ Name = "Command Center (:4410)";      Url = "http://127.0.0.1:4410/health" },
    @{ Name = "Quantum Adapter (:4420)";     Url = "http://127.0.0.1:4420/health" },
    @{ Name = "UnyKorn Brain (:8796)";       Url = "http://127.0.0.1:8796/" }
)
foreach ($c in $checks) {
    $resp = Invoke-WebRequest -Uri $c.Url -TimeoutSec 4 -UseBasicParsing
    if ($resp.StatusCode -lt 200 -or $resp.StatusCode -ge 300) {
        Write-Error "Handshake failed on $($c.Name): HTTP $($resp.StatusCode)"
        exit 1
    }
    Write-Host "  OK: $($c.Name)" -ForegroundColor Green
}

# Verify Quantum Adapter /capabilities + /execute contract
$cap = Invoke-RestMethod -Uri http://127.0.0.1:4420/capabilities -TimeoutSec 4
$execRes = Invoke-RestMethod -Uri http://127.0.0.1:4420/execute -Method Post -ContentType "application/json" -Body '{"action":"list_contracts"}' -TimeoutSec 5
if (-not $cap.ok -or -not $execRes.ok) {
    Write-Error "FATAL: Quantum Adapter /capabilities or /execute handshake failed."
    exit 1
}
Write-Host "  OK: Quantum Adapter -> FTHTrading/quantum ($($execRes.count) Solidity contracts, sources: $($cap.quantum_sources -join ', '))" -ForegroundColor Cyan

Write-Host "=== [4/4] LAUNCHING SOVEREIGN INTERFACE ===" -ForegroundColor DarkYellow
if (-not $NoOpenUI) {
    $codeExe = "$env:USERPROFILE\AppData\Local\Programs\Microsoft VS Code\Code.exe"
    if (Test-Path $codeExe) {
        Start-Process -FilePath $codeExe -ArgumentList "`"C:\Unykorn-Brain\UnyKorn-Sovereign.code-workspace`""
    }
    if ($WithTrio) {
        Start-Process -FilePath "$env:USERPROFILE\unykorn-control\node_modules\electron\dist\electron.exe" `
            -ArgumentList "`"$env:USERPROFILE\unykorn-control\command-center\launch-avatar.cjs`" --persona=trio" `
            -WorkingDirectory "$env:USERPROFILE\unykorn-control\command-center"
    }
}
Write-Host "ALL SYSTEMS GREEN — UNYKORN SOVEREIGN + QUANTUM STACK LIVE." -ForegroundColor Green
