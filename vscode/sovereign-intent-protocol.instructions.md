---
applyTo: "**"
description: "UnyKorn 4-Layer Intent-Compiled Protocol — NEVER build directly from raw conversation. Always extract a versioned IntentSpec, halt on ambiguities, and compile a stateless (history=NONE) execution prompt first."
---

# UNYKORN SOVEREIGN PROTOCOL — 4-LAYER INTENT-COMPILED PIPELINE (MANDATORY)

Treat conversation strictly as an **input signal**, NEVER as system state. Before writing code, modifying infrastructure, or dispatching agents on ANY request:

## Layer 1 — User-Only Intent Extraction
- Extract `goal`, `domains`, `constraints`, `target_systems`, and `ambiguities` strictly from the user's utterance and the current `IntentSpec` (ignore prior AI framing).
- **Never guess missing critical parameters** (target chain, rate limits, token decimals/supply, SKR custodian/reference/valuation). Surface them as explicit blockers.

## Layer 2 — Canonical Intent Store (`C:\Unykorn-Brain\_ops\intent-store\`)
- Compile/diff against the versioned `IntentSpec` by running:
  ```powershell
  node C:\Unykorn-Brain\_ops\sovereign-prompt-compiler.mjs "<desired outcome>"
  ```
- Every change produces a versioned, SHA-256 stamped `IntentSpec` JSON (`v1.0 -> v1.1`) instead of appending to chat history.

## Layer 3 — Stateless Prompt & Infrastructure Execution (`history: "NONE"`)
- Execute strictly against the compiled prompt saved in `C:\Unykorn-Brain\_ops\compiled-prompts\` and cross-check `C:\Unykorn-Brain\_ops\deployed-registry.json` + `C:\Unykorn-Brain\UnyKorn-Sovereign.code-workspace` so existing contracts, Rust crates, MCPs, and services are reused rather than rebuilt.
- Trace every created file, route, or config back to an explicit requirement in `user_intent`.

## Layer 4 — Deterministic Pre-Flight Gate & Kevan Hold Rule
- If `gate_status` is `HOLD_FOR_AMBIGUITY_RESOLUTION`, STOP and ask Kevan only for the exact missing variables.
- Enforce **Rails, Not Vaults** (non-custodial only), **integer-only math** (`uint256` / `u128` / `bigint`), **zero mocked production data**, **feature branch only** (never edit `main`), and **passphrase isolation** (`$env:USERPROFILE\unykorn-vault-signer` — never put passphrases/keys in chat).
- Stage all mainnet broadcasts, mints, outbound emails, or value transfers for explicit `APPROVE <id>`.
- Always finish with exact pass/fail verification (`forge test -vvv`, `cargo test`, `cargo clippy`, `node --test`, live endpoint health, and secret hygiene scan).

## The 6 Non-Negotiable Protocols (P1–P6) & Two-Tier Routing
- **P1 — Audit Before Intent:** Run `repo-auditor` first (real vs. stubbed, runtimes, ports, env vars) into `.protocol/audit.json` / `GOAL-LEDGER.md`. Never plan from memory.
- **P2 — Spec-as-Source & Context Flush:** Lock numbered `REQ-1, REQ-2, ...` in `GOAL-LEDGER.md`, then flush chat history. Builders read ONLY the ledger and audited code.
- **P3 — Contract-First Isolation:** Keep every repo in its own worktree/runtime; connect systems strictly via thin schema-validated adapters exposing `/health`, `/capabilities`, `/execute` (`.protocol/contract.schema.json`).
- **P4 — Stateless Subagent Execution:** Dispatch small tasks to fresh workers (`history: "NONE"`) with only the `REQ-ID`, target paths, and compressed summaries.
- **P5 — Traceability & Proof-Before-Done:** Every diff maps to a `REQ-ID` (reject scope creep); run `.protocol/verify.ps1` and log raw pass/fail output into `GOAL-LEDGER.md`.
- **P6 — Dual Hold Gates & 1-Click Boot:** Hard stop at **Gate A** (approve audit + spec + plan before code) and **Gate B** (approve verified proofs before merge/deploy). Ship an idempotent 1-click launcher (`launch.ps1`).
- **Two-Tier Rigor Routing:** Full P1–P6 rail for multi-repo integrations, production services, money/credentials/external APIs, or multi-session builds; Fast-Track Micro-Spec (5-line `REQ` list + stateless build + test) allowed ONLY for isolated single-file utilities or throwaway prototypes.
