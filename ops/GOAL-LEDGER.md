# GOAL-LEDGER — `FTHTrading/quantum` Integration & 1-Click Sovereign Launcher

> **Status:** VERIFIED & INTEGRATED (Local Adapter + 1-Click Launcher Live; Mainnet Broadcasts Gated by `APPROVE <id>`)
> **Audited Repo:** `https://github.com/FTHTrading/quantum` → Local Checkout: `$env:USERPROFILE\dev\quantum`
> **Adapter Endpoint:** `http://127.0.0.1:4420` (`GET /health`, `GET /capabilities`, `POST /execute`) · PM2: `unykorn-quantum-adapter`

---

## 1. Repo-Auditor Verified Facts (`FTHTrading/quantum`)

| Component | Verified Finding |
| :--- | :--- |
| **Runtime & Deps** | **Solidity + Hardhat 2.22 + OpenZeppelin v5** (`package.json`, Node.js) + **Python 3.11** (`scripts/quantum/*.py`, `scripts/oracle/*.py`, `scripts/verification/*.py`). `node_modules` not yet installed locally (clean clone); Python 3.11 runtime ready via `$env:USERPROFILE\OBLITERATUS\.venv\Scripts\python.exe`. |
| **Real vs. Stubbed** | **22 real Solidity contracts** (`core/`, `entropy/`, `governance/`, `oracle/`, `risk/`, `vault/`, `xtf/`) + **9 Hardhat test suites** (`test/*.js`) + real Python NIST SP 800-22 entropy validator & IBM Brisbane / Origin Wukong XOR hybrid oracle (`config/quantum_sources.json`). `MockPriceOracle.sol` is strictly a test helper; live price feeds use `ChainlinkPriceOracle.sol`. |
| **Secrets & Config** | Documented in `.env.example` & `config/.env.quantum.example`: `DEPLOYER_PRIVATE_KEY`, `POLYGON_RPC_URL`, `POLYGONSCAN_API_KEY`, `IBM_QUANTUM_TOKEN`, `ORIGIN_QUANTUM_API_KEY`, `ORACLE_FEEDER_PRIVATE_KEY`, `PINATA_JWT`. **Zero secrets hardcoded or committed.** |
| **Entry Points** | Hardhat CLI (`npm run compile`, `npm test`, `npm run deploy:local`), Python Oracle (`scripts/quantum/hybrid_oracle.py --once --simulate --dry-run`, `scripts/quantum/entropy_validator.py`, `scripts/verification/quantum_proof_verifier.py`), and Polygon Mainnet core addresses (`QUANTUM_VAULT_FACTORY`, `QUANTUM_MINT_VAULT_V2`, `GENESIS_VAULT_REGISTRY`). |

---

## 2. Locked Requirements (`REQ-1` – `REQ-4`)
- **REQ-1 (Adapter Contract):** Wrap `FTHTrading/quantum` behind a thin local HTTP adapter (`127.0.0.1:4420`) exposing strictly `GET /health`, `GET /capabilities`, and schema-validated `POST /execute` (`inspect_sources`, `list_contracts`, `oracle_dry_run`, `validate_entropy`) with hard `403 HOLD_FOR_KEVAN_APPROVAL` blocks on any live deploy/broadcast/mint.
- **REQ-2 (Ledger & Registry Wiring):** Register `FTHTrading/quantum` and `:4420` in `deployed-registry.json`, `UnyKorn-Sovereign.code-workspace`, and Kal/Hobbs/Finn's `repos.json`.
- **REQ-3 (1-Click Idempotent Launcher):** Build `C:\Unykorn-Brain\_ops\launch-system.ps1` + Desktop shortcut `Launch UnyKorn Full Stack.lnk` executing Pre-Flight → Boot Sequence → Live End-to-End Handshake → Open UI.
- **REQ-4 (Live Verification Proof):** Verify `200 OK` on `/health`, `/capabilities`, and `POST /execute` (`inspect_sources` + `list_contracts`), and record proof below.
