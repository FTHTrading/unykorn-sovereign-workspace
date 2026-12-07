# Security Policy

## Reporting a Vulnerability
Report suspected vulnerabilities privately to the UnyKorn LLC repository owner (`kevan.burns@fthtrading.com`). Do not open a public issue, and do not disclose vulnerability details outside authorized channels until remediated.

## Secret Hygiene
- Never commit private keys, passphrases, seeds, mnemonics, API tokens, certificates, `.env`, or `.dev.vars` files.
- Interactive signing and passphrase entry occur strictly in a local isolated terminal (`$env:USERPROFILE\unykorn-vault-signer`); never store or echo passphrases in configuration files or logs.
- Use environment variables (`$HOME` / `$env:USERPROFILE`) rather than workstation-specific user directories.
- If a secret is committed inadvertently, rotate it immediately at the issuer before purging git history.
