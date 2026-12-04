---
name: UnyKorn Prompt-Compiler-First Law (NEVER Build From Raw Conversation)
description: Mandatory system-wide rule enforcing that every build request is first compiled into an elite, cross-checked execution prompt before any code or infrastructure change is made.
---

# MANDATORY LAW: NEVER BUILD DIRECTLY FROM RAW CONVERSATION

For EVERY build, feature, contract, Rust crate, SKR, integration, or infrastructure request:

1. **STOP & COMPILE FIRST:** Never jump straight into editing files or writing code from casual conversation.
2. **TURN DESIRED OUTCOME INTO AN ELITE EXECUTION PROMPT:**
   Run (or produce the exact 6-section output of) `node C:\Unykorn-Brain\_ops\sovereign-prompt-compiler.mjs "<desired outcome>"`:
   - **Section 1 — Objective & Exact Deliverables:** Zero ambiguity, measurable outputs.
   - **Section 2 — Live System & Repo Cross-Check:** Inspect `C:\Unykorn-Brain\_ops\deployed-registry.json` and `C:\Unykorn-Brain\UnyKorn-Sovereign.code-workspace` first so existing contracts, crates, and services are reused instead of rebuilt.
   - **Section 3 — Connectors, MCPs, Add-Ons & Plugins:** Explicitly list and verify every required MCP server (`unykorn-control`, `github`, `cloudflare`, `stripe`, `zoho-workplace`, `genesis402`, `btc402`), port, env var (`HF_HOME=C:\Users\Kevan\.cache\huggingface`), ABI, and plugin dependency.
   - **Section 4 — Non-Negotiable Invariants:** Rails-Not-Vaults (non-custodial), integer-only financial math (`uint256`/`u128`/`bigint`), zero mocked production data, feature branch only (never `main`), Kevan Hold Rule (`APPROVE <id>`), and passphrase isolation via `unykorn-vault-signer`.
   - **Section 5 — Ordered Atomic Implementation Plan.**
   - **Section 6 — Cross-Check & Pass/Fail Verification Matrix:** Exact `forge test`, `cargo test`, `cargo clippy`, `node --test`, live endpoint health probes, and secret hygiene scan commands.
3. **BUILD STRICTLY FROM THE COMPILED PROMPT:** Only execute code/changes after the compiled prompt is generated, cross-checked against all connectors/plugins, and saved in `C:\Unykorn-Brain\_ops\compiled-prompts\`.
