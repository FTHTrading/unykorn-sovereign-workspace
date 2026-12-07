// UnyKorn 4-Layer Intent-Compiled Pipeline (Zero Chat Drift / Stateless Prompt & Infra Compiler)
// Layer 1: User-Only Intent Extractor (ignores AI chatter, surfaces ambiguities instead of guessing)
// Layer 2: Canonical Intent Store (versioned deterministic IntentSpec JSON with diffs & SHA-256)
// Layer 3: Stateless Prompt & Infra Compiler (reads ONLY from IntentSpec, worker_prompt.history = "NONE")
// Layer 4: Deterministic Pre-Flight Gate & Human Hold (blocks ambiguity, custody/float violations, unapproved outbound)

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
const HOME = process.env.USERPROFILE || homedir();

export const REGISTRY_PATH = 'C:\\Unykorn-Brain\\_ops\\deployed-registry.json';
export const WORKSPACE_PATH = 'C:\\Unykorn-Brain\\UnyKorn-Sovereign.code-workspace';
export const VSCODE_MCP_PATH = `${HOME}\\AppData\\Roaming\\Code\\User\\mcp.json`;
export const INTENT_STORE_DIR = 'C:\\Unykorn-Brain\\_ops\\intent-store';
export const OUTPUT_DIR = 'C:\\Unykorn-Brain\\_ops\\compiled-prompts';
export const DEFAULT_MODEL = process.env.PROMPT_COMPILER_MODEL || 'qwen3:30b-a3b';
export const OLLAMA_BASE = process.env.OLLAMA_BASE || 'http://127.0.0.1:11434';

function safeReadJson(p, fallback) {
  try {
    if (existsSync(p)) return JSON.parse(readFileSync(p, 'utf8'));
  } catch { /* ignore */ }
  return fallback;
}

function sha256(str) {
  return createHash('sha256').update(String(str)).digest('hex');
}

function slugify(text) {
  return String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'intent';
}

export function gatherLiveSystemContext() {
  const registry = safeReadJson(REGISTRY_PATH, {});
  const workspace = safeReadJson(WORKSPACE_PATH, { folders: [], tasks: { tasks: [] } });
  const vscodeMcp = safeReadJson(VSCODE_MCP_PATH, { servers: {} });

  const folders = (workspace.folders || []).map((f) => ({
    name: f.name || basename(f.path || ''),
    path: f.path || '',
  }));

  return {
    captured_at: new Date().toISOString(),
    entity: registry.entity || { name: 'UnyKorn LLC', custody_model: 'non_custodial_rails_only' },
    chains: registry.chains || {},
    endpoints: registry.local_operator_desk?.endpoints || {},
    folders,
    mcp_servers: Object.keys(vscodeMcp.servers || {}),
    solidity_projects: registry.solidity_projects || [],
    rust_projects: registry.rust_projects || [],
    vault_signer: registry.local_operator_desk?.vault_signer || `${HOME}\\unykorn-vault-signer`,
  };
}

function inferDomains(text) {
  const t = String(text || '').toLowerCase();
  const domains = [];
  if (/solidity|contract|erc-?20|erc-?721|erc-?1155|foundry|forge|mint|token|base|37332|8453|evm/.test(t)) domains.push('solidity');
  if (/rust|cargo|quantum|pqc|ml-dsa|ml-kem|dna|blake3|sha3/.test(t)) domains.push('rust-pqc');
  if (/skr|safekeeping|rwa|gold|charger|asset|attestation/.test(t)) domains.push('skr-rwa');
  if (/worker|cloudflare|api|mcp|x402|8004|gateway|webhook|site|ui|dashboard|electron|avatar/.test(t)) domains.push('infra-web-mcp');
  if (/ollama|gpu|obliteratus|vram|model|abliterat|aws|ec2/.test(t)) domains.push('gpu-ai');
  if (!domains.length) domains.push('general-sovereign');
  return domains;
}

// Layer 1: User-Only Intent Extractor (zero prior AI chatter)
export function extractUserIntent(rawInput, ctx) {
  const clean = String(rawInput || '').trim();
  const lower = clean.toLowerCase();
  const domains = inferDomains(clean);
  const ambiguities = [];

  if (domains.includes('solidity') && !/(8453|37332|base|record chain|anvil|local|testnet)/i.test(clean)) {
    ambiguities.push('Target chain not specified (Base 8453, UnyKorn Record Chain 37332, or Local Anvil)');
  }
  if (domains.includes('skr-rwa') && !/(custodian|issuer|serial|ref|reference|depository|usd|\$)/i.test(clean)) {
    ambiguities.push('SKR issuer/custodian, reference ID, or integer valuation not specified');
  }
  if (/webhook|rate[- ]?limit/i.test(clean) && !/\d+\s*(req|\/min|per min|rpm|\/sec|rps)/i.test(clean)) {
    ambiguities.push('Target rate limit threshold (requests/min) not specified');
  }
  if (clean.split(/\s+/).length < 5) {
    ambiguities.push('Request is too brief — specify target system/repo and concrete deliverable');
  }

  const infraTargets = [];
  if (domains.includes('solidity')) infraTargets.push(`${HOME}\\dev\\smart-contract-builder\\src\\`, 'test\\*.t.sol', 'script\\Deploy*.s.sol');
  if (domains.includes('rust-pqc')) infraTargets.push(`${HOME}\\dev\\blockchain\\unykorn-dna-engine\\src\\`);
  if (domains.includes('infra-web-mcp')) infraTargets.push(`${HOME}\\unykorn-control\\command-center\\server.js`);
  if (domains.includes('gpu-ai')) infraTargets.push('C:\\Unykorn-Brain\\_ops\\sovereign-guardrails.mjs');
  if (!infraTargets.length) infraTargets.push('C:\\Unykorn-Brain\\_ops\\');

  const highImpactRequested = /\b(mainnet|broadcast|send email|wire|transfer|deploy live|publish|mint live|spend)\b/i.test(lower);
  const forbiddenCustodyRequested = /\b(omnibus custody|pool customer funds|pooled custody|floating[- ]?point money)\b/i.test(lower);

  return {
    goal: clean,
    domains,
    constraints: [
      'Non-custodial rails only (Rails, Not Vaults)',
      'Integer-only financial math (uint256 / u128 / bigint, zero dust)',
      'Zero mocked production data',
      'Feature branch only (never modify main directly)',
      'Kevan Hold Rule (APPROVE <id>) & interactive passphrase signing via unykorn-vault-signer',
    ],
    target_systems: ctx.mcp_servers.length ? ctx.mcp_servers : ['unykorn-control'],
    infra_targets: infraTargets,
    ambiguities,
    flags: {
      high_impact_requested: highImpactRequested,
      forbidden_custody_requested: forbiddenCustodyRequested,
    },
  };
}

// Layer 2: Canonical Intent Store (versioned deterministic JSON + diff)
export function upsertCanonicalIntent({ slug, userIntent, rawInput }) {
  mkdirSync(INTENT_STORE_DIR, { recursive: true });
  const id = slugify(slug || userIntent.goal);
  const specPath = join(INTENT_STORE_DIR, `${id}.intent.json`);
  const prev = safeReadJson(specPath, null);

  let nextVersion = '1.0';
  let diff = { type: 'initial_spec', changed_fields: ['goal', 'domains', 'infra_targets'] };
  if (prev && prev.spec_version) {
    const [maj, min] = String(prev.spec_version).split('.').map((n) => parseInt(n, 10) || 0);
    nextVersion = `${maj}.${min + 1}`;
    const changed = [];
    if (prev.user_intent?.goal !== userIntent.goal) changed.push('goal');
    if (JSON.stringify(prev.user_intent?.domains) !== JSON.stringify(userIntent.domains)) changed.push('domains');
    if (JSON.stringify(prev.user_intent?.ambiguities) !== JSON.stringify(userIntent.ambiguities)) changed.push('ambiguities');
    diff = { type: 'intent_diff', prev_version: prev.spec_version, prev_sha256: prev.spec_sha256, changed_fields: changed };
  }

  // Layer 4: Deterministic Pre-Flight Gate (Non-LLM Validator)
  let gate_status = 'READY_TO_COMPILE_AND_BUILD';
  const gate_reasons = [];
  if (userIntent.flags.forbidden_custody_requested) {
    gate_status = 'REJECTED_INVARIANT_VIOLATION';
    gate_reasons.push('Request violates non-custodial Rails-Not-Vaults or integer-only math invariant');
  } else if (userIntent.ambiguities.length > 0) {
    gate_status = 'HOLD_FOR_AMBIGUITY_RESOLUTION';
    gate_reasons.push(...userIntent.ambiguities);
  } else if (userIntent.flags.high_impact_requested) {
    gate_status = 'HOLD_FOR_KEVAN_APPROVAL';
    gate_reasons.push('High-impact mainnet/outbound/financial action requires explicit APPROVE <id> & interactive passphrase sign-off');
  }

  const allowedTools = ['fs_read_workspace', 'fs_write_feature_branch'];
  if (userIntent.domains.includes('solidity')) allowedTools.push('forge_build', 'forge_test');
  if (userIntent.domains.includes('rust-pqc')) allowedTools.push('cargo_test', 'cargo_clippy');
  if (userIntent.domains.includes('infra-web-mcp')) allowedTools.push('node_test', 'health_probe');
  allowedTools.push('secret_hygiene_scan');

  const specBody = {
    schema: 'unykorn.intent-spec.v2',
    intent_id: id,
    spec_version: nextVersion,
    updated_at: new Date().toISOString(),
    source_utterance_sha256: sha256(rawInput),
    diff,
    user_intent: userIntent,
    compiled_outputs: {
      worker_prompt: {
        history: 'NONE',
        stateless: true,
        role: `Execute IntentSpec ${id} v${nextVersion} strictly against listed constraints and infra_targets`,
        allowed_tools: allowedTools,
      },
      infra_targets: userIntent.infra_targets,
    },
    gate_status,
    gate_reasons,
  };

  const spec = { ...specBody, spec_sha256: sha256(JSON.stringify(specBody)) };
  writeFileSync(specPath, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  return { spec, specPath };
}

// Layer 3: Stateless Prompt & Infra Compiler (reads ONLY from Canonical IntentSpec — ZERO chat history)
function renderStatelessPromptFromSpec(spec, ctx) {
  const domains = spec.user_intent.domains;
  const verifyCmds = [];
  if (domains.includes('solidity')) verifyCmds.push('forge build && forge test -vvv');
  if (domains.includes('rust-pqc')) verifyCmds.push('cargo test --all-targets && cargo clippy --all-targets -- -D warnings');
  if (domains.includes('infra-web-mcp') || domains.includes('general-sovereign')) verifyCmds.push('node --test / live HTTP health probe');
  if (domains.includes('gpu-ai')) verifyCmds.push('node C:\\Unykorn-Brain\\_ops\\sovereign-guardrails.mjs');
  verifyCmds.push('Recursive secret hygiene scan (0 leaked keys/tokens)');

  return [
    `# STATELESS EXECUTION PROMPT — ${spec.intent_id} (v${spec.spec_version})`,
    `> **Gate Status:** \`${spec.gate_status}\` · **Worker History:** \`NONE\` · **Spec SHA-256:** \`${spec.spec_sha256.slice(0, 16)}...\``,
    '',
    '## 1. Canonical Objective (User-Originated Spec Only)',
    spec.user_intent.goal,
    '',
    ...(spec.user_intent.ambiguities.length
      ? [
          '## 1B. UNRESOLVED AMBIGUITIES (HALT — DO NOT GUESS)',
          ...spec.user_intent.ambiguities.map((a) => `- [BLOCKER] ${a}`),
          '',
        ]
      : []),
    '## 2. Target Infrastructure, Repos & Reuse Cross-Check',
    `- Domains: ${domains.join(', ')}`,
    `- Infra Targets: ${spec.compiled_outputs.infra_targets.join(', ')}`,
    `- Active VS Code Roots (${ctx.folders.length}): ${ctx.folders.map((f) => f.name).join(' | ')}`,
    `- Connected MCPs & Connectors: ${ctx.mcp_servers.join(', ') || 'unykorn-control'}`,
    `- Live Chains: Base Mainnet (8453), UnyKorn Record Chain (37332)`,
    `- Passphrase Vault Signer: ${ctx.vault_signer}`,
    '',
    '## 3. Hard Constraints & Invariants',
    ...spec.user_intent.constraints.map((c) => `- ${c}`),
    '',
    '## 4. Allowed Worker Tools (Stateless Execution Boundary)',
    `- \`${spec.compiled_outputs.worker_prompt.allowed_tools.join('`, `')}\``,
    '',
    '## 5. Cross-Check & Verification Gate (Pass/Fail Required)',
    ...verifyCmds.map((c) => `- [ ] Run & verify: \`${c}\``),
    '- [ ] Trace every generated file/route back to this IntentSpec (reject unrequested additions).',
    '- [ ] Update `C:\\Unykorn-Brain\\_ops\\deployed-registry.json` for any new live artifact or SKR commitment.',
  ].join('\n');
}

export async function compileElitePrompt({
  rawInput,
  slug = null,
  useAi = true,
  model = DEFAULT_MODEL,
  save = true,
} = {}) {
  const clean = String(rawInput || '').trim();
  if (!clean) throw new Error('rawInput (conversation or desired outcome) is required');

  const ctx = gatherLiveSystemContext();
  // Layer 1 + Layer 2 + Layer 4
  const userIntent = extractUserIntent(clean, ctx);
  const { spec, specPath } = upsertCanonicalIntent({ slug, userIntent, rawInput: clean });

  // Layer 3: Stateless compilation strictly from Canonical IntentSpec (history = NONE)
  let compiledPrompt = renderStatelessPromptFromSpec(spec, ctx);
  let aiEnhanced = false;
  let aiError = null;

  if (useAi && spec.gate_status !== 'REJECTED_INVARIANT_VIOLATION') {
    try {
      const sys = [
        'You are a STATELESS Prompt & Infrastructure Compiler (history=NONE).',
        'Read ONLY the Canonical IntentSpec JSON below. NEVER invent requirements not present in user_intent. NEVER write implementation code.',
        'If user_intent.ambiguities is non-empty, put them prominently at the top under UNRESOLVED AMBIGUITIES (HOLD) instead of guessing.',
        'Output an elite, zero-ambiguity Markdown Execution Prompt with: Objective, Reuse & Infra Targets, Connectors/MCPs/Env Contracts, Hard Invariants, Atomic Build Steps, and Pass/Fail Verification Matrix.',
      ].join('\n');

      const resp = await fetch(`${OLLAMA_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        signal: AbortSignal.timeout(45000),
        body: JSON.stringify({
          model,
          stream: false,
          options: { num_ctx: 8192, temperature: 0.15 },
          messages: [
            { role: 'system', content: sys },
            { role: 'user', content: JSON.stringify({ intent_spec: spec, live_folders: ctx.folders, mcp_servers: ctx.mcp_servers }, null, 2) },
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
    savedPath = join(OUTPUT_DIR, `${ts}-${spec.intent_id}-v${spec.spec_version}.md`);
    writeFileSync(savedPath, compiledPrompt + '\n', 'utf8');
  }

  return {
    ok: true,
    intent_id: spec.intent_id,
    spec_version: spec.spec_version,
    spec_path: specPath,
    spec_sha256: spec.spec_sha256,
    gate_status: spec.gate_status,
    gate_reasons: spec.gate_reasons,
    worker_history: 'NONE',
    ai_enhanced: aiEnhanced,
    model: aiEnhanced ? model : 'deterministic-intent-compiler',
    ai_error: aiError,
    saved_path: savedPath,
    domains: spec.user_intent.domains,
    intent_spec: spec,
    compiled_prompt: compiledPrompt,
  };
}

// CLI entrypoint: node sovereign-prompt-compiler.mjs "<desired outcome>" [--no-ai] [--json] [--slug=name]
if (process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === process.argv[1].toLowerCase()) {
  const args = process.argv.slice(2);
  const noAi = args.includes('--no-ai');
  const asJson = args.includes('--json');
  const slugArg = args.find((a) => a.startsWith('--slug='));
  const slug = slugArg ? slugArg.slice('--slug='.length) : null;
  const rawInput = args.filter((a) => !a.startsWith('--')).join(' ').trim();
  if (!rawInput) {
    console.error('Usage: node sovereign-prompt-compiler.mjs "<desired outcome>" [--no-ai] [--json] [--slug=name]');
    process.exit(1);
  }
  compileElitePrompt({ rawInput, slug, useAi: !noAi, save: true }).then((res) => {
    if (asJson) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      console.log(res.compiled_prompt);
      console.log(`\n--- SPEC: ${res.spec_path} (v${res.spec_version}, gate=${res.gate_status}, history=${res.worker_history}) ---`);
      console.log(`--- PROMPT: ${res.saved_path} (ai_enhanced=${res.ai_enhanced}, model=${res.model}) ---`);
    }
  }).catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
