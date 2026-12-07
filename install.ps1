#Requires -Version 5.1
<#
.SYNOPSIS
    One-click installer for the UnyKorn Sovereign VS Code Workspace, RTX 5090 Guardrails, MCP configs, and Desktop shortcuts.
#>
$ErrorActionPreference = "Stop"
$RepoRoot = $PSScriptRoot

Write-Host "=== 1. Enforcing HF_HOME on C: and RTX 5090 Ollama GPU Flags ===" -ForegroundColor DarkYellow
$HfHome = "$env:USERPROFILE\.cache\huggingface"
New-Item -ItemType Directory -Path $HfHome -Force | Out-Null
[Environment]::SetEnvironmentVariable("HF_HOME", $HfHome, "User")
[Environment]::SetEnvironmentVariable("OLLAMA_FLASH_ATTENTION", "1", "User")
[Environment]::SetEnvironmentVariable("OLLAMA_KV_CACHE_TYPE", "q8_0", "User")
[Environment]::SetEnvironmentVariable("OLLAMA_MAX_LOADED_MODELS", "2", "User")
[Environment]::SetEnvironmentVariable("OLLAMA_NUM_GPU", "99", "User")
[Environment]::SetEnvironmentVariable("OLLAMA_CONTEXT_LENGTH", "65536", "User")

Write-Host "=== 2. Installing UnyKorn Brain Workspace & Guardrails ===" -ForegroundColor DarkYellow
$BrainRoot = "C:\Unykorn-Brain"
$OpsRoot   = Join-Path $BrainRoot "_ops"
$DevOpsDir = Join-Path $BrainRoot "02_DEVOPS_AUTOMATION"
$AssetsDir = Join-Path $OpsRoot "desktop-shortcuts\assets"
New-Item -ItemType Directory -Path $OpsRoot, $DevOpsDir, $AssetsDir -Force | Out-Null

Copy-Item (Join-Path $RepoRoot "UnyKorn-Sovereign.code-workspace") (Join-Path $BrainRoot "UnyKorn-Sovereign.code-workspace") -Force
Copy-Item (Join-Path $RepoRoot "ops\sovereign-guardrails.mjs") (Join-Path $OpsRoot "sovereign-guardrails.mjs") -Force
Copy-Item (Join-Path $RepoRoot "ops\sovereign-prompt-compiler.mjs") (Join-Path $OpsRoot "sovereign-prompt-compiler.mjs") -Force
Copy-Item (Join-Path $RepoRoot "ops\SOVEREIGN-GPU-NERVE-STACK.md") (Join-Path $DevOpsDir "SOVEREIGN-GPU-NERVE-STACK.md") -Force
Copy-Item (Join-Path $RepoRoot "registry\deployed-registry.json") (Join-Path $OpsRoot "deployed-registry.json") -Force
New-Item -ItemType Directory -Path (Join-Path $OpsRoot "aws"), (Join-Path $OpsRoot "ci") -Force | Out-Null
Copy-Item (Join-Path $RepoRoot "aws\*.ps1") (Join-Path $OpsRoot "aws") -Force
Copy-Item (Join-Path $RepoRoot "ci\sovereign-ci.yml") (Join-Path $OpsRoot "ci\sovereign-ci.yml") -Force
Copy-Item (Join-Path $RepoRoot "assets\sovereign-icon.ico") (Join-Path $AssetsDir "sovereign-icon.ico") -Force
Copy-Item (Join-Path $RepoRoot "assets\sovereign-icon.png") (Join-Path $AssetsDir "sovereign-icon.png") -Force

Write-Host "=== 3. Wiring VS Code Continue, Cline, Roo Code & Native MCP ===" -ForegroundColor DarkYellow
function Install-ConfigWithBackup($Source, $Dest) {
    $parent = Split-Path -Parent $Dest
    New-Item -ItemType Directory -Path $parent -Force | Out-Null
    if (Test-Path $Dest) {
        Copy-Item $Dest "$Dest.bak" -Force
    }
    Copy-Item $Source $Dest -Force
    Write-Host "  Installed: $Dest"
}

Install-ConfigWithBackup (Join-Path $RepoRoot "continue\config.yaml") "$env:USERPROFILE\.continue\config.yaml"
Install-ConfigWithBackup (Join-Path $RepoRoot "solidity\SOLIDITY-BUILDER-RULES.md") "$env:USERPROFILE\.continue\rules\unykorn-solidity.md"
Install-ConfigWithBackup (Join-Path $RepoRoot "rust\RUST-PQC-SKR-BUILDER-RULES.md") "$env:USERPROFILE\.continue\rules\unykorn-rust-pqc-skr.md"
Install-ConfigWithBackup (Join-Path $RepoRoot "operator\OPERATOR-DESK-AND-SIGNER-RULES.md") "$env:USERPROFILE\.continue\rules\unykorn-operator-desk.md"
Install-ConfigWithBackup (Join-Path $RepoRoot "solidity\SOLIDITY-BUILDER-RULES.md") (Join-Path $BrainRoot ".clinerules")
Add-Content -Path (Join-Path $BrainRoot ".clinerules") -Value ("`n`n" + (Get-Content (Join-Path $RepoRoot "rust\RUST-PQC-SKR-BUILDER-RULES.md") -Raw))
Add-Content -Path (Join-Path $BrainRoot ".clinerules") -Value ("`n`n" + (Get-Content (Join-Path $RepoRoot "operator\OPERATOR-DESK-AND-SIGNER-RULES.md") -Raw))
Install-ConfigWithBackup (Join-Path $RepoRoot "solidity\NEW-CONTRACT-INTAKE.md") (Join-Path $OpsRoot "NEW-CONTRACT-INTAKE.md")
Install-ConfigWithBackup (Join-Path $RepoRoot "rust\NEW-SKR-ASSET-INTAKE.md") (Join-Path $OpsRoot "NEW-SKR-ASSET-INTAKE.md")
Install-ConfigWithBackup (Join-Path $RepoRoot "vscode\mcp.json") "$env:APPDATA\Code\User\mcp.json"
Install-ConfigWithBackup (Join-Path $RepoRoot "vscode\cline_mcp_settings.json") "$env:APPDATA\Code\User\globalStorage\saoudrizwan.claude-dev\settings\cline_mcp_settings.json"
Install-ConfigWithBackup (Join-Path $RepoRoot "vscode\roo_mcp_settings.json") "$env:APPDATA\Code\User\globalStorage\rooveterinaryinc.roo-cline\settings\mcp_settings.json"
$PromptsDir = "$env:APPDATA\Code\User\prompts"
New-Item -ItemType Directory -Path $PromptsDir -Force | Out-Null
Copy-Item (Join-Path $RepoRoot "vscode\agents\*.agent.md") $PromptsDir -Force
Copy-Item (Join-Path $RepoRoot "vscode\sovereign-intent-protocol.instructions.md") $PromptsDir -Force
Install-ConfigWithBackup (Join-Path $RepoRoot "prompt-compiler\00-prompt-compiler-first.md") "$env:USERPROFILE\.continue\rules\00-prompt-compiler-first.md"
Install-ConfigWithBackup (Join-Path $RepoRoot "vscode\CLAUDE.md") (Join-Path $BrainRoot "CLAUDE.md")
Install-ConfigWithBackup (Join-Path $RepoRoot "vscode\copilot-instructions.md") (Join-Path $BrainRoot ".github\copilot-instructions.md")
Write-Host "  Installed VS Code 4-Layer Intent-Compiled Protocol & Sovereign Chat Agents"

Write-Host "=== 4. Creating Clickable Desktop Shortcuts ===" -ForegroundColor DarkYellow
$IconIco = Join-Path $AssetsDir "sovereign-icon.ico"
$CodeExe = "$env:LOCALAPPDATA\Programs\Microsoft VS Code\Code.exe"
$WsFile  = Join-Path $BrainRoot "UnyKorn-Sovereign.code-workspace"
$WshShell = New-Object -ComObject WScript.Shell

$DesktopCandidates = @(
    [Environment]::GetFolderPath("Desktop"),
    "$env:USERPROFILE\Desktop",
    "$env:USERPROFILE\OneDrive\Desktop"
) | Select-Object -Unique

foreach ($desk in $DesktopCandidates) {
    if ($desk -and (Test-Path $desk)) {
        if (Test-Path $CodeExe) {
            $s = $WshShell.CreateShortcut((Join-Path $desk "UnyKorn Sovereign VS Code.lnk"))
            $s.TargetPath = $CodeExe
            $s.Arguments = "`"$WsFile`""
            $s.WorkingDirectory = $BrainRoot
            $s.IconLocation = $IconIco
            $s.Description = "Open UnyKorn Sovereign Command Workspace in VS Code"
            $s.Save()
            Write-Host "  Shortcut: $desk\UnyKorn Sovereign VS Code.lnk"
        }
    }
}

Write-Host "=== 5. Running Live Sovereign Guardrails Verification ===" -ForegroundColor DarkYellow
if (Get-Command node -ErrorAction SilentlyContinue) {
    node (Join-Path $OpsRoot "sovereign-guardrails.mjs")
}

Write-Host "`nDone! Double-click 'UnyKorn Sovereign VS Code' on your Desktop to start." -ForegroundColor Green
