# GOAL-LEDGER — Spec-Driven Stateless Build State

> **Invariant:** Conversation is intake only. No agent builds, refactors, or deploys from raw chat history.

## P1 — Ground Truth Audit
- **Repo:** `<fill via repo-auditor>`
- **Runtime & Deps:** `<verified from package.json / Cargo.toml / foundry.toml>`
- **Real vs. Stubbed:** `<verified file paths>`
- **Required Env Vars:** `<names only, zero values>`

## P2 — Locked Requirements (Context Flushed After Lock)
- `REQ-1`:
- `REQ-2`:

## Gate A — Human Approval (Before Any Code or Worktree)
- [ ] Audit verified against real files
- [ ] `REQ-ID`s locked and ambiguities resolved
- [ ] Kevan approval recorded (`APPROVE <id>`)

## P4 / P5 — Stateless Execution & Verification Proofs
- [ ] Every diff traced to a `REQ-ID`
- [ ] `.protocol/verify.ps1` passed (raw pass/fail output logged below)

## Gate B — Human Approval (Before Merge or Live Deploy)
- [ ] Verified proof logs reviewed
- [ ] Kevan approval recorded (`APPROVE <id>`)
