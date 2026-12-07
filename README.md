# UnyKorn Sovereign VS Code Workspace (`DIGITALGIANT`)

One-click setup for your **VS Code Sovereign Command Workspace** — wiring your local **RTX 5090 GPU** (`Ollama :11434`, `OBLITERATUS 0.9.0`), **Hermes Model Router (`:4000`)**, **UnyKorn Control MCP** (`x402`, `ERC-8004`, `Base 8453`, `UnyKorn 37332`, `A2A`), **Sovereign Guardrails**, and **Desktop Shortcuts** into a single clean VS Code experience.

---

## One-Click Install (Windows / PowerShell)

```powershell
git clone https://github.com/FTHTrading/unykorn-sovereign-workspace.git $env:USERPROFILE\dev\unykorn-sovereign-workspace
powershell -ExecutionPolicy Bypass -File $env:USERPROFILE\dev\unykorn-sovereign-workspace\install.ps1
```

That single command:
1. Locks `HF_HOME` to `$env:USERPROFILE\.cache\huggingface` and enables optimal RTX 5090 Ollama flags (`Flash Attention`, `q8_0` KV cache, `2` co-resident models).
2. Installs the unified VS Code workspace (`UnyKorn-Sovereign.code-workspace`) with 7 built-in one-click Tasks.
3. Configures **Continue**, **Cline**, **Roo Code**, and native **VS Code MCP** to talk directly to your local RTX 5090 models and `unykorn-control` MCP server (no dead LM Studio entries, zero secrets stored).
4. Installs `sovereign-guardrails.mjs` and the custom Obsidian/Molten Copper Desktop shortcuts (`UnyKorn Sovereign VS Code.lnk`, `Sovereign Command UI.lnk`, `OBLITERATUS RTX 5090.lnk`, `Sovereign Guardrails Check.lnk`).

---

## What You Actually Do Day-to-Day (Plain English)

Everything is **already configured**. You do not need to tweak ports or babysit background services.

1. **Double-click `UnyKorn Sovereign VS Code`** on your Desktop.
2. **Use ONE sidebar depending on the job:**
   - **Want fast, free, unlimited local RTX 5090 chat & coding?** Open **Continue** in the VS Code sidebar. Pick **`Qwen 3.8 Abliterated 64k (RTX 5090)`** (top of the list) or **`Hermes Orchestrator`** (if you want Hermes to automatically pick/fallback models for you).
   - **Want an autonomous agent that edits code, runs commands, and calls your UnyKorn agents/chains/x402?** Open **Cline** (or **Roo Code**) in the VS Code sidebar. It already has `unykorn-control` MCP connected—just tell it what you want in plain English and **it automatically picks and calls the right tools/agents for you.**
3. **Run system checks in 1 click:** Press `Ctrl+Shift+P` → **`Tasks: Run Task`** → pick any `Sovereign:` task (Health & Guardrails, Bounded Self-Repair, GPU/VRAM Status, PM2 Fleet, Clear LM Studio, or OBLITERATUS Shell).
4. **Your 44 PM2 background agents run automatically 24/7.** You only step in when an outbound email, deploy, or spend item lands in Mission Control awaiting `APPROVE <id>`.
