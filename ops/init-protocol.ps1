#Requires -Version 5.1
<#
.SYNOPSIS
    Drops the universal UnyKorn .protocol/ scaffold (GOAL-LEDGER.md, audit.json, contract.schema.json, verify.ps1, launch.ps1)
    into any target repository without overwriting existing files unless -Force is passed.
.EXAMPLE
    .\init-protocol.ps1 -TargetRepo $env:USERPROFILE\dev\smart-contract-builder
#>
param(
    [Parameter(Mandatory=$true)][string]$TargetRepo,
    [switch]$Force
)
$ErrorActionPreference = "Stop"
$TemplateDir = "C:\Unykorn-Brain\_ops\protocol-template"

if (-not (Test-Path $TargetRepo)) {
    Write-Error "Target repo path does not exist: $TargetRepo"
    exit 1
}

$ProtoDest = Join-Path $TargetRepo ".protocol"
New-Item -ItemType Directory -Path $ProtoDest -Force | Out-Null

$files = @(
    @{ Src = "GOAL-LEDGER.md";                 Dst = "GOAL-LEDGER.md" },
    @{ Src = ".protocol\audit.json";           Dst = ".protocol\audit.json" },
    @{ Src = ".protocol\contract.schema.json"; Dst = ".protocol\contract.schema.json" },
    @{ Src = ".protocol\verify.ps1";           Dst = ".protocol\verify.ps1" },
    @{ Src = ".protocol\launch.ps1";           Dst = ".protocol\launch.ps1" }
)

foreach ($f in $files) {
    $srcPath = Join-Path $TemplateDir $f.Src
    $dstPath = Join-Path $TargetRepo $f.Dst
    if ((Test-Path $dstPath) -and (-not $Force)) {
        Write-Host "  SKIP (exists): $dstPath" -ForegroundColor DarkGray
    } else {
        Copy-Item $srcPath $dstPath -Force
        Write-Host "  INSTALLED: $dstPath" -ForegroundColor Green
    }
}
Write-Host "`nProtocol scaffold ready in $TargetRepo. Run .\.protocol\verify.ps1 to verify." -ForegroundColor Cyan
