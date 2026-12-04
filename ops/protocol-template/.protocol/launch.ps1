#Requires -Version 5.1
<#
.SYNOPSIS
    P6 Idempotent 1-Click Repo Launcher (Pre-Flight -> Verify -> Boot).
#>
$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
Write-Host "=== [P6] PRE-FLIGHT & VERIFY: $RepoRoot ===" -ForegroundColor DarkYellow
& (Join-Path $PSScriptRoot "verify.ps1")
Write-Host "=== [P6] LAUNCH COMPLETE ===" -ForegroundColor Green
