# CLAUDE.md — UnyKorn Sovereign 4-Layer Intent-Compiled Protocol

**Mandatory Law:** Never build directly from raw conversation. Treat chat strictly as an input signal, never as system state.

1. **Compile Intent First:** Before writing code or editing infrastructure, run:
   ```powershell
   node C:\Unykorn-Brain\_ops\sovereign-prompt-compiler.mjs "<user desired outcome>"
   ```
   This updates the versioned `IntentSpec` in `C:\Unykorn-Brain\_ops\intent-store\`, checks ambiguities (`HOLD_FOR_AMBIGUITY_RESOLUTION`), cross-checks `C:\Unykorn-Brain\_ops\deployed-registry.json` & `UnyKorn-Sovereign.code-workspace`, and compiles a stateless (`history: "NONE"`) execution prompt into `C:\Unykorn-Brain\_ops\compiled-prompts\`.
2. **Halt on Ambiguity:** If `gate_status` is `HOLD_FOR_AMBIGUITY_RESOLUTION`, stop and ask Kevan only for the missing parameters—never guess and build on assumptions.
3. **Non-Negotiable Invariants:**
   - **Rails, Not Vaults** (strictly non-custodial)
   - **Integer-Only Math** (`uint256` in Solidity, `u128`/`i128` in Rust, `bigint` in TS/JS)
   - **Zero Mocked Production Data**
   - **Feature Branch Only** (never modify `main` directly)
   - **Kevan Hold Rule (`APPROVE <id>`)** & **Passphrase Isolation** (`C:\Users\Kevan\unykorn-vault-signer`)
4. **Verify Before Done:** Run `forge test -vvv` / `cargo test` / `cargo clippy` / `node --test` + secret hygiene scan and report real pass/fail output.
