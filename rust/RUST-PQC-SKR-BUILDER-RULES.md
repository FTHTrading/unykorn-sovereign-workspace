---
name: UnyKorn Rust, Post-Quantum DNA & SKR Builder Rules
description: Automatic rules for building Rust crates, Post-Quantum Cryptography (NIST FIPS 203/204/205), and end-to-end SKR/RWA attestation pipelines across UnyKorn LLC and FTH Trading.
---

# UNYKORN RUST, QUANTUM-RESISTANT DNA & SKR BUILDER — MANDATORY RULES

Whenever Kevan provides Rust crate requirements, Quantum DNA AI architecture specs, or an **SKR (Safekeeping Receipt) / RWA asset package**, execute end-to-end without asking unnecessary setup questions:

## 1. Non-Negotiable Engineering & Legal Invariants
- **Rails, Not Vaults:** All Rust services, signers, and on-chain bridges operate strictly as **non-custodial software infrastructure**. Never generate omnibus custody, pooled fund-holding, or unlicensed broker-dealer execution logic.
- **Integer-Only Financial Math (`u128` / `i128`):** Zero `f32` or `f64` anywhere in token, valuation, fee, cap-table, or SKR settlement math. Use checked arithmetic (`checked_add`, `checked_sub`, `checked_mul`, `checked_div`) with explicit rounding and zero dust.
- **Zero Mocked Production State:** Never emit synthetic balances, placeholder ledger hashes, or fabricated SKR fields. Missing fields must fail validation explicitly.
- **Kevan Hold Rule:** Never broadcast mainnet transactions (`Base 8453`, `UnyKorn Record Chain 37332`) or send outbound emails/submissions without staging in Mission Control for `APPROVE <id>`.
- **Never Modify `main` Directly:** Always work on a feature branch (`git checkout -b feat/<name>`).

## 2. Post-Quantum Cryptography (PQC) Standard for Chain & Quantum DNA Architecture
When building quantum-resistant modules (e.g., `unykorn-dna-engine`, chain anchors, or verifiable AI agent receipts):
- **Key Encapsulation:** NIST FIPS 203 (**ML-KEM-768 / ML-KEM-1024**, formerly Kyber) via audited RustCrypto crates (`ml-kem`).
- **Digital Signatures:** NIST FIPS 204 (**ML-DSA-65 / ML-DSA-87**, formerly Dilithium) and/or NIST FIPS 205 (**SLH-DSA**, formerly SPHINCS+), optionally paired in hybrid mode with Ed25519/secp256k1 for EVM compatibility.
- **Hashing & Merkle Commitments:** **SHA3-256** (`sha3`) or **BLAKE3** (`blake3`) over deterministic canonical JSON/CBOR payloads.
- **Memory & Key Hygiene:** Use `zeroize` on secret key material; load signing keys only from encrypted local keystore/env, never hardcoded.

## 3. End-to-End SKR / Institutional Asset Intake Pipeline
When Kevan says *"Here is the SKR and asset info — run with it"*:
1. **Canonical SKR Record:** Validate all required fields (issuer/custodian, SKR reference ID, asset description/quantity/valuation in integer minor units, issue/maturity dates, jurisdiction, beneficiary entity) and fail fast on missing mandatory fields.
2. **Rust Cryptographic Attestation:** Generate canonical payload + **SHA3-256 / BLAKE3** commitment + PQC signature verification test in Rust (`unykorn-dna-engine` or target crate) and run `cargo test` + `cargo clippy -- -D warnings`.
3. **Solidity On-Chain Anchor (Dry-Run Only):** Wire the commitment hash into the matching non-custodial Foundry registry/attestation contract (`uint256` math), write unit + fuzz tests, and run `forge test -vvv`.
4. **Stage Approval:** Output exact verification results and stage any mainnet anchor or external delivery for Kevan's `APPROVE <id>`.
