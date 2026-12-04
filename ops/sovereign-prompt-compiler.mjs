// UnyKorn Sovereign Prompt Compiler — NEVER build directly from raw conversation.
// Converts any spoken/typed conversation or desired outcome into an elite-level,
// cross-checked Engineering Execution Prompt grounded in live repos, MCPs, connectors,
// chains, and UnyKorn invariants, enhanced locally on RTX 5090 Ollama ($0 cloud cost).

import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

export const REGISTRY_PATH = 'C:\\Unykorn-Brain\\_ops\\deployed-registry.json';
export const WORKSPACE_PATH = 'C:\\Unykorn-Brain\\UnyKorn-Sovereign.code-workspace';
export const VSCODE_MCP_PATH = 'C:\\Users\\Kevan\\AppData\\Roaming\\Code\\User\\mcp.json';
export const OUTPUT_DIR = 'C:\\Unykorn-Brain\\_ops\\compiled-prompts';
export const DEFAULT_MODEL = process.env.PROMPT_COMPILER_MODEL || 'qwen3:30b-a3b';
export const OLLAMA_BASE = process.env.OLLAMA_BASE || 'http://127.0.0.1:11434';

function safeReadJson(p, fallback) {
  try {
    if (existsSync(p)) return JSON.parse(readFileSync(p, 'utf8'));
  } catch { /* ignore */ }
  return fallback;
}

export function gatherLiveSystemContext() {
  const registry = safeReadJson(REGISTRY_PATH, {});
  const workspace = safeReadJson(WORKSPACE_PATH, { folders: [], tasks: { tasks: [] } });
  const vscodeMcp = safeReadJson(VSCODE_MCP_PATH, { servers: {} });

  const folders = (workspace.folders || []).map((f) => ({
    name: f.name || basename(f.path || ''),
    path: f.path || '',
  }));
  const mcpServers = Object.keys(vscodeMcp.servers || {});
  const chains = registry.chains || {};
  const endpoints = registry.local_operator_desk?.endpoints || {};

  return {
    captured_at: new Date().toISOString(),
    entity: registry.entity || { name: 'UnyKorn LLC', custody_model: 'non_custodial_rails_only' },
    chains,
    endpoints,
    folders,
    mcp_servers: mcpServers,
    solidity_projects: registry.solidity_projects || [],
    rust_projects: registry.rust_projects || [],
    vault_signer: registry.local_operator_desk?.vault_signer || 'C:\\Users\\Kevan\\unykorn-vault-signer',
  };
}

function inferDomains(text) {
  const t = String(text || '').toLowerCase();
  const domains = [];
  if (/solidity|contract|erc-?20|erc-?721|erc-?1155|foundry|forge|mint|token|base|37332|8453|evm/.test(t)) domains.push('solidity');
  if (/rust|cargo|quantum|pqc|ml-dsa|ml-kem|dna|skr|blake3|sha3/.test(t)) domains.push('rust-pqc');
  if (/skr|safekeeping|rwa|gold|charger|asset|attestation/.test(t)) domains.push('skr-rwa');
  if (/worker|cloudflare|api|mcp|x402|8004|gateway|webhook|site|ui|dashboard|electron|avatar/.test(t)) domains.push('infra-web-mcp');
  if (/ollama|gpu|obliteratus|vram|model|abliterat|aws|ec2/.test(t)) domains.push('gpu-ai');
  if (!domains.length) domains.push('general-sovereign');
  return domains;
}

function buildDeterministicPrompt(rawInput, ctx) {
  const domains = inferDomains(rawInput);
  const verifyCmds = [];
  if (domains.includes('solidity')) verifyCmds.push('forge build && forge test -vvv');
  if (domains.includes('rust-pqc')) verifyCmds.push('cargo test --all-targets && cargo clippy --all-targets -- -D warnings');
  if (domains.includes('infra-web-mcp') || domains.includes('general-sovereign')) verifyCmds.push('node --test / live HTTP health probe');
  if (domains.includes('gpu-ai')) verifyCmds.push('node C:\\Unykorn-Brain\\_ops\\sovereign-guardrails.mjs');
  verifyCmds.push('Recursive secret hygiene scan (0 leaked keys/tokens)');

  return [
    '# ELITE SOVEREIGN EXECUTION PROMPT (COMPILED — DO NOT BUILD FROM RAW CHAT)',
    '',
    '## 1. Desired Outcome (Distilled Objective)',
    String(rawInput).trim(),
    '',
    '## 2. Detected Domains & Mandatory Cross-Check Scope',
    `- Domains: ${domains.join(', ')}`,
    `- Active VS Code Workspace Roots (${ctx.folders.length}): ${ctx.folders.map((f) => f.name).join(' | ')}`,
    `- Connected MCP Servers: ${ctx.mcp_servers.join(', ') || 'unykorn-control'}`,
    `- Live Chains: Base Mainnet (8453), UnyKorn Record Chain (37332)`,
    `- Vault Signer (Interactive Passphrase Only): ${ctx.vault_signer}`,
    '',
    '## 3. Non-Negotiable Architecture & Compliance Invariants',
    '- **Rails, Not Vaults:** Strictly non-custodial infrastructure; zero omnibus custody or pooled fund-holding.',
    '- **Integer-Only Financial Math:** `uint256` (Solidity), `u128`/`i128` (Rust), `bigint` (TS/JS) with explicit rounding and zero dust.',
    '- **Zero Mocked Production Data:** Never emit simulated balances, placeholder ledger hashes, or fabricated telemetry.',
    '- **Branch Discipline:** Never modify `main` directly; create a clean feature branch (`feat/<slug>`).',
    '- **Kevan Hold Rule:** Stage every outbound email, mainnet broadcast, mint, or value transfer in Mission Control for explicit `APPROVE <id>` and interactive passphrase signing.',
    '- **Zero-Rebuild Check:** Inspect `C:\\Unykorn-Brain\\_ops\\deployed-registry.json` and existing repos first; reuse live contracts, connectors, and MCPs instead of recreating boilerplate.',
    '',
    '## 4. Required Connectors, Plugins & Add-Ons Cross-Check',
    '- Verify exact ports, env vars (`HF_HOME=C:\\Users\\Kevan\\.cache\\huggingface`), ABI/API contracts, and MCP tool schemas before writing code.',
    '- Flag any missing dependency, broken connector, or schema drift explicitly before proceeding.',
    '',
    '## 5. Execution & Verification Gate (Pass/Fail Required)',
    ...verifyCmds.map((c) => `- [ ] Run & verify: \`${c}\``),
    '- [ ] Update `C:\\Unykorn-Brain\\_ops\\deployed-registry.json` with any new live artifact, contract address, or SKR commitment.',
    '- [ ] Report exact files changed, command outputs, pass/fail counts, and any staged `APPROVE <id>` items.',
  ].join('\n');
}

export async function compileElitePrompt({
  rawInput,
  useAi = true,
  model = DEFAULT_MODEL,
  save = true,
} = {}) {
  const clean = String(rawInput || '').trim();
  if (!clean) throw new Error('rawInput (conversation or desired outcome) is required');

  const ctx = gatherLiveSystemContext();
  const basePrompt = buildDeterministicPrompt(clean, ctx);
  let compiledPrompt = basePrompt;
  let aiEnhanced = false;
  let aiError = null;

  if (useAi) {
    try {
      const sys = [
        'You are the UnyKorn Sovereign Prompt Compiler. Your ONLY job is to turn a raw conversation or desired outcome into an ELITE, zero-ambiguity, production-grade Engineering Execution Prompt.',
        'NEVER write the implementation code yourself — ONLY output the compiled elite execution prompt in clean Markdown.',
        'You MUST include these exact 6 sections:',
        '1. Objective & Exact Deliverables (zero fluff, zero ambiguity)',
        '2. Target Repositories, Files & Reuse Check (reference real paths from the provided live workspace & deployed registry)',
        '3. Required Connectors, MCPs, Plugins & Env Contracts (exact ports, env vars, schemas)',
        '4. Non-Negotiable Invariants (Rails-Not-Vaults non-custodial, integer-only uint256/u128/bigint math, zero mocked data, feature branch only, Kevan Hold Rule APPROVE <id>, passphrase isolation)',
        '5. Ordered Implementation Plan (atomic steps)',
        '6. Cross-Check & Verification Matrix (exact forge/cargo/node/health/secret-scan commands and pass/fail acceptance criteria)',
      ].join('\n');

      const userMsg = [
        'RAW CONVERSATION / DESIRED OUTCOME:',
        clean,
        '',
        'LIVE SYSTEM CONTEXT (GROUND TRUTH):',
        JSON.stringify({
          folders: ctx.folders,
          mcp_servers: ctx.mcp_servers,
          chains: Object.keys(ctx.chains),
          endpoints: ctx.endpoints,
          solidity_projects: ctx.solidity_projects,
          rust_projects: ctx.rust_projects,
        }, null, 2),
      ].join('\n');

      const resp = await fetch(`${OLLAMA_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        signal: AbortSignal.timeout(45000),
        body: JSON.stringify({
          model,
          stream: false,
          options: { num_ctx: 8192, temperature: 0.2 },
          messages: [
            { role: 'system', content: sys },
            { role: 'user', content: userMsg },
          ],
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        const text = String(data?.message?.content || '').trim();
        if (text.length > 200) {
          compiledPrompt = text;
          aiEnhanced = true;
        }
      } else {
        aiError = `Ollama HTTP ${resp.status}`;
      }
    } catch (e) {
      aiError = String(e.message || e);
    }
  }

  let savedPath = null;
  if (save) {
    mkdirSync(OUTPUT_DIR, { recursive: true });
    const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const slug = clean.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36) || 'build';
    savedPath = join(OUTPUT_DIR, `${ts}-${slug}.md`);
    writeFileSync(savedPath, compiledPrompt + '\n', 'utf8');
  }

  return {
    ok: true,
    ai_enhanced: aiEnhanced,
    model: aiEnhanced ? model : 'deterministic-compiler',
    ai_error: aiError,
    saved_path: savedPath,
    domains: inferDomains(clean),
    compiled_prompt: compiledPrompt,
  };
}

// CLI entrypoint: node sovereign-prompt-compiler.mjs "desired outcome..." [--no-ai] [--json]
if (process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === process.argv[1].toLowerCase()) {
  const args = process.argv.slice(2);
  const noAi = args.includes('--no-ai');
  const asJson = args.includes('--json');
  const rawInput = args.filter((a) => !a.startsWith('--')).join(' ').trim();
  if (!rawInput) {
    console.error('Usage: node sovereign-prompt-compiler.mjs "<conversation or desired outcome>" [--no-ai] [--json]');
    process.exit(1);
  }
  compileElitePrompt({ rawInput, useAi: !noAi, save: true }).then((res) => {
    if (asJson) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      console.log(res.compiled_prompt);
      console.log(`\n--- SAVED TO: ${res.saved_path} (ai_enhanced=${res.ai_enhanced}, model=${res.model}) ---`);
    }
  }).catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
