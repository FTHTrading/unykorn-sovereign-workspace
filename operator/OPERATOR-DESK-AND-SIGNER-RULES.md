---
name: UnyKorn Operator Desk & Passphrase Signer Protocol
description: Connects VS Code AI agents to the UnyKorn Control Operator Desk (:4402/:4403/:4410/:8765/:8796) and enforces interactive passphrase isolation via unykorn-vault-signer for all mints, deploys, and value movement.
---

# UNYKORN OPERATOR DESK & PASSPHRASE SIGNER PROTOCOL

## 1. Interactive Passphrase Isolation (Minting, Deploying & Moving Value)
- **Never Ask for Passphrases or Private Keys in Chat:** Secrets, seed phrases, and vault passphrases NEVER enter the LLM context or chat history.
- **Exact Two-Step Execution Flow for Any Financial Action (Mint / Deploy / Transfer / x402 Settlement):**
  1. **Prepare & Dry-Run:** The agent builds/compiles/tests the contract or transaction (`forge test`, `cargo test`, dry-run simulation without `--broadcast`) and stages the action in Mission Control via `stage_approval_action` for Kevan's `APPROVE <id>`.
  2. **Interactive Passphrase Handoff:** Once approved, the agent outputs the exact local command for Kevan to run in the dedicated **VS Code `Vault Signer: Interactive Passphrase Signing Shell`** (`$env:USERPROFILE\unykorn-vault-signer`), where Kevan enters his passphrase directly at the terminal prompt to sign and broadcast.

## 2. Live Operator Desk Surfaces (Already Running on DIGITALGIANT)
- **UnyKorn Control API (`:4402`):** Approvals queue, 35,000+ row SHA-256 audit chain, policy engine, x402 EIP-3009 signing.
- **Chuck 3D Desk Avatar (`:4403`):** Live operator board (`uc-avatar`).
- **UnyKorn Command Center (`:4410`):** Desktop operator command interface.
- **War Room Controller (`:8765`):** Multi-agent mission army state.
- **UnyKorn 3D Sovereign Brain (`:8796`):** Knowledge constellation, deals, foundry, and wallet views.
- **UnyKorn Vault Signer (`$env:USERPROFILE\unykorn-vault-signer`):** Local AES-GCM passphrase-protected signer for minting, deployments, and settlements.

## 3. Zero-Rebuild Discipline
- Never rebuild boilerplate from scratch: reuse existing Foundry factories (`smart-contract-builder`), Rust PQC crates (`unykorn-dna-engine`), and MCP tools (`unykorn-control`).
- Persist every completed build, contract address, SKR commitment, and audit receipt into `C:\Unykorn-Brain` so all future sessions inherit the exact live state.
