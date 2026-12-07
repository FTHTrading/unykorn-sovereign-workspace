---
id: SOVEREIGN-GPU-NERVE-STACK
type: ops
status: live
owner: kevan
updated: 2026-12-04
money: enabler - local RTX 5090 GPU inference, zero-refusal weights, and autonomous PM2/Nerve orchestration
---
# SOVEREIGN GPU, NERVE & OBLITERATUS STACK (DIGITALGIANT)

> **Host:** `DIGITALGIANT` (RTX 5090 Laptop GPU · 24,463 MiB VRAM · 64 GB RAM · CUDA 12.8/13.x)
> **Control Surfaces:** OpenClaw Nerve (`http://127.0.0.1:3080/`) · UnyKorn Brain (`http://127.0.0.1:8796/`) · UnyKorn Electron (`C:\unykorn-electron`)

---

## 1. Local GPU & Inference Layer (Ollama + OBLITERATUS)

### Active Environment Flags (Windows User Scope)
- `OLLAMA_FLASH_ATTENTION=1`
- `OLLAMA_KV_CACHE_TYPE=q8_0`
- `OLLAMA_MAX_LOADED_MODELS=1`
- `OLLAMA_NUM_GPU=99`
- `OLLAMA_CONTEXT_LENGTH=65536`
- `OLLAMA_MODELS=$env:USERPROFILE\.ollama\models`

### Installed Local & Abliterated Models
| Model Tag | Size | Role |
|---|---|---|
| `qwen3.8-abliterated-64k:latest` | 17 GB | Primary 64k abliterated reasoning/agent model |
| `huihui_ai/qwen3.8-abliterated:latest` | 17 GB | Abliterated general reasoning |
| `huihui_ai/deepseek-r1-abliterated:14b` | 9.0 GB | Fast abliterated chain-of-thought |
| `qwen2.5-coder:32b` | 19 GB | Heavy local code generation / refactoring |
| `qwen3:30b-a3b` | 18 GB | MoE reasoning & tool calling (Hermes primary local) |
| `qwen2.5-coder:14b` | 9.0 GB | Fast local coding fallback |
| `nomic-embed-text:latest` | 274 MB | Local vector embeddings |

### OBLITERATUS Local Ablation Environment
- **Repo:** `$env:USERPROFILE\OBLITERATUS`
- **Venv:** `$env:USERPROFILE\OBLITERATUS\.venv` (Python 3.11)
- **Verified Runtime:** `obliteratus 0.9.0` · `torch 2.11.0+cu128` · `CUDA: True (NVIDIA GeForce RTX 5090 Laptop GPU)`
- **Storage Warning:** `HF_HOME` currently points to `I:\AI_SYSTEMS\HuggingFace` (`I:` has <10 GB free). Set `HF_HOME=$env:USERPROFILE\.cache\huggingface` (`C:` has ~292 GB free) before downloading large Hugging Face checkpoints.
- **VRAM Sizing:** 7B–14B models run FP16/BF16 natively in 24 GB VRAM; 27B–32B models require 4-bit/8-bit loading or `device_map="auto"` into 64 GB RAM, then GGUF quantization (`Q4_K_M`/`Q5_K_M`) into Ollama.

---

## 2. Live Local Endpoints & Automation Ports

| Service | Port / Endpoint | Manager |
|---|---|---|
| **Ollama OpenAI-Compatible GPU API** | `http://127.0.0.1:11434/v1` | Scheduled Task `Ollama Serve` |
| **OpenClaw Gateway (HTTP + WS)** | `http://127.0.0.1:18789/health` / `ws://127.0.0.1:18789/ws` | Scheduled Task `OpenClaw Gateway` |
| **OpenClaw Nerve UI & API** | `http://127.0.0.1:3080/health` | PM2 (`openclaw-nerve`) |
| **Hermes Model Router** | `http://127.0.0.1:4000/v1` (`hermes-orchestrator`, `hermes-coder`) | PM2 (`hermes-model-router`) |
| **UnyKorn Control API** | `http://127.0.0.1:4402/health` | PM2 (`uc-control-api`) |
| **UnyKorn Brain (3D Cockpit)** | `http://127.0.0.1:8796/` | PM2 (`unykorn-brain`) |
| **MCP & Swarm Workers** | 44 PM2 processes (`fth-mcp-hub`, `swarm-probe`, `swarm-executor`, `uc-finn`, `uc-hobbs`, `uc-super-agent-runner`) | PM2 (`$env:USERPROFILE\.pm2\dump.pm2`) |

---

## 3. Five-Layer Sovereign Stack Invariants
1. **Weight & Inference Sovereignty:** Local open-weight / abliterated checkpoints on RTX 5090 via Ollama + multi-provider fallback via `hermes-model-router`.
2. **Owned Memory & State:** Obsidian Vault (`C:\Unykorn-Brain`), ChromaDB, local SQLite/JSON ledgers, and deterministic state machines.
3. **Self-Hosted Orchestration & Sandboxed Tools:** OpenClaw Nerve + PM2 44-process fleet + `unykorn-electron` Operator Dashboard; secrets stay outside LLM context behind deterministic tool wrappers.
4. **Sovereign Network, Identity & Payment Rails:** Tailscale mesh + Cloudflare tunnels + non-custodial EIP-3009/x402/ERC-8004 settlement rails.
5. **Independent Evals & Cryptographic Proof:** Append-only SHA-256 audit chain (`uc-control-api` 35,000+ rows) + automated smoke/regression checks.

---

## 4. AWS EC2 GPU Burst Option (Zero Local SSD / >24 GB VRAM)
Use on-demand raw EC2 GPU instances with AWS Deep Learning AMI (Ubuntu + CUDA) + self-hosted Ollama/vLLM over Tailscale when workloads exceed 24 GB VRAM or local SSD space:
- **Dev / 24 GB Burst:** `g6.xlarge` / `g5.xlarge` (~$0.80–$1.20/hr, L4 / A10G)
- **High VRAM / Long Context:** `g6e.2xlarge` / `g7e.2xlarge` (~$3.36+/hr, L40S / up to 96 GB)
- **Heavy Multi-GPU:** `p5` / `p6` (H100/H200/Blackwell — burst only, always **Stop** when idle)

---

## 5. Quick Recovery Commands
```powershell
# 1. Verify RTX 5090 GPU & Ollama VRAM allocation
nvidia-smi
ollama ps

# 2. Recover Gateway + Nerve + PM2 Fleet
Start-ScheduledTask -TaskName "OpenClaw Gateway"
pm2 resurrect

# 3. Verify OBLITERATUS CUDA binding
& $env:USERPROFILE\OBLITERATUS\.venv\Scripts\python.exe -c "import torch, obliteratus; print(torch.__version__, torch.cuda.is_available(), torch.cuda.get_device_name(0))"

# 4. Smoke-test local GPU OpenAI endpoint
curl.exe -s http://127.0.0.1:11434/v1/chat/completions -H "Content-Type: application/json" -d "{\"model\":\"qwen3:30b-a3b\",\"messages\":[{\"role\":\"user\",\"content\":\"Respond with OK only.\"}],\"stream\":false}"
```
