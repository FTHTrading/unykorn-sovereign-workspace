# Contributing to unykorn-sovereign-workspace

Thank you for your interest in contributing to unykorn-sovereign-workspace.
Please review the rules below before opening a pull request.

## Branch and Signed-Commit Workflow

1. Never commit directly to `main`. Create a descriptive feature branch from
   `main` (for example, `feat/your-change`, `fix/your-fix`, or
   `chore/your-task`).
2. Sign all commits with SSH (`git config commit.gpgsign true` and
   `git config gpg.format ssh`). Verify with `git log -1 --show-signature`.
3. Open a pull request against `main` and ensure all CI checks pass before
   merging.

## Engineering and Governance Invariants

- **Non-Custodial Architecture (Rails, Not Vaults):** All scripts, adapters,
  and workspace templates must operate strictly as non-custodial software
  infrastructure.
- **Integer-Only Financial Math:** Any token, fee, cap-table, or settlement
  calculations must use integer-only arithmetic (`uint256`, `u128`/`i128`, or
  `bigint`) with explicit rounding and zero floating-point math.
- **Zero Secrets or Local Paths:** Never commit private keys, passphrases, API
  tokens, `.env` files, or workstation-specific user directories. Use `$HOME`
  or `$env:USERPROFILE` instead of hardcoded user paths.
- **Zero Emojis:** Keep repository documentation, code, commit messages, and
  pull request descriptions free of emojis.

## Local Verification

Validate JSON/workspace files, Node `.mjs` syntax (`node --check ops/*.mjs`),
and PowerShell `.ps1` syntax before pushing.

## Code of Conduct

All contributors must adhere to [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
Report security vulnerabilities privately per [SECURITY.md](SECURITY.md).