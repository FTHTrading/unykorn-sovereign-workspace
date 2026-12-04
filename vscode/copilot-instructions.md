# GitHub Copilot & VS Code Chat — UnyKorn 4-Layer Intent-Compiled Protocol

Never build directly from raw conversation. For every build, contract, Rust crate, SKR, or infrastructure request:
1. Extract user-only intent and run `node C:\Unykorn-Brain\_ops\sovereign-prompt-compiler.mjs "<desired outcome>"` to produce a versioned `IntentSpec` (`C:\Unykorn-Brain\_ops\intent-store\`) and stateless (`history: "NONE"`) compiled prompt (`C:\Unykorn-Brain\_ops\compiled-prompts\`).
2. If `gate_status` is `HOLD_FOR_AMBIGUITY_RESOLUTION`, halt and surface the exact missing variables instead of guessing.
3. Cross-check `C:\Unykorn-Brain\_ops\deployed-registry.json` before creating new contracts/services to avoid rebuilding what already exists.
4. Enforce Rails-Not-Vaults (non-custodial), integer-only financial math (`uint256`/`u128`/`bigint`), zero mocked data, feature branch only, Kevan Hold Rule (`APPROVE <id>`), and passphrase isolation (`unykorn-vault-signer`).
5. Verify every change with real `forge test`, `cargo test`, `node --test`, and secret hygiene checks.
