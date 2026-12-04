---
name: UnyKorn Solidity Contract Builder Rules
description: Automatic rules for building, testing, and auditing Solidity smart contracts across UnyKorn LLC and FTH Trading Foundry repos.
---

# UNYKORN SOLIDITY CONTRACT BUILDER — MANDATORY RULES

Whenever Kevan provides contract parameters (or pastes `NEW-CONTRACT-INTAKE.md`), build the complete Foundry contract package end-to-end without asking unnecessary setup questions:

## 1. Non-Negotiable Architecture & Compliance Invariants
- **Rails, Not Vaults:** All smart contracts must be strictly **non-custodial** software infrastructure. Never write omnibus custody, pooled fund-holding, or unlicensed broker-dealer execution logic.
- **Integer-Only Math (`uint256`):** Use integer-only arithmetic with explicit basis-point (`10_000`) or WAD (`1e18`) scaling, explicit rounding direction, and zero unallocated dust.
- **Checks-Effects-Interactions & Reentrancy Protection:** Use `ReentrancyGuard`, `SafeERC20`, explicit custom errors (`error Unauthorized();`), and strict role separation (`AccessControl` / `Ownable2Step`).
- **No Mainnet Broadcast Without Approval:** Always write a dry-run Foundry deploy script (`script/Deploy<Name>.s.sol`) and run local simulation (`forge script ...` WITHOUT `--broadcast`). Never broadcast to Base Mainnet (`8453`) or UnyKorn Record Chain (`37332`) until Kevan explicitly approves (`APPROVE <id>`).
- **Never Modify `main` Directly:** Work on a clean feature branch (`git checkout -b feat/<contract-name>`).

## 2. Automatic End-to-End Build Workflow
When given a contract intake spec:
1. **Scaffold Contract:** Create `src/<ContractName>.sol` using `pragma solidity ^0.8.24;` and OpenZeppelin v5 conventions.
2. **Scaffold Deploy Script:** Create `script/Deploy<ContractName>.s.sol` reading addresses from environment variables (zero hardcoded private keys).
3. **Scaffold Foundry Test Suite:** Create `test/<ContractName>.t.sol` covering:
   - Happy-path execution & events
   - Access control / unauthorized reverts
   - Zero-address & boundary checks
   - Exact integer math & zero-dust invariants (including at least one fuzz test `testFuzz_*`)
4. **Compile & Verify Live:** Run `forge build` and `forge test -vvv` in the target project directory and report exact pass/fail counts and gas usage.
