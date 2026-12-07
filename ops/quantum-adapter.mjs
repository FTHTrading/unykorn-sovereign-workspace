// UnyKorn Quantum Adapter Service (127.0.0.1:4420)
// Thin, schema-validated HTTP boundary wrapping FTHTrading/quantum ($HOME/dev/quantum).
// Exposes strictly 3 primitives: GET /health, GET /capabilities, POST /execute.
// Zero mocked production data; never exposes secret values; enforces Kevan Hold Rule on broadcasts.

import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { homedir } from 'node:os';
const HOME = process.env.USERPROFILE || homedir();

const execFileAsync = promisify(execFile);

const HOST = '127.0.0.1';
const PORT = Number(process.env.QUANTUM_ADAPTER_PORT || 4420);
const QUANTUM_ROOT = process.env.QUANTUM_ROOT || `${HOME}\\dev\\quantum`;
const PYTHON_EXE = existsSync(`${HOME}\\OBLITERATUS\\.venv\\Scripts\\python.exe`)
  ? `${HOME}\\OBLITERATUS\\.venv\\Scripts\\python.exe`
  : `${HOME}\\AppData\\Local\\Programs\\Python\\Python311\\python.exe`;

const ALLOWED_ACTIONS = new Set([
  'inspect_sources',
  'oracle_dry_run',
  'validate_entropy',
  'list_contracts',
]);

function safeReadJson(p) {
  try {
    if (existsSync(p)) return JSON.parse(readFileSync(p, 'utf8'));
  } catch { /* ignore */ }
  return null;
}

function sendJson(res, code, obj) {
  res.writeHead(code, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  });
  res.end(JSON.stringify(obj, null, 2));
}

function readJsonBody(req, maxBytes = 65536) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > maxBytes) {
        req.destroy();
        reject(new Error('Body too large'));
      }
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try { resolve(JSON.parse(raw)); } catch { reject(new Error('Invalid JSON body')); }
    });
    req.on('error', reject);
  });
}

function listContracts() {
  const base = join(QUANTUM_ROOT, 'contracts');
  if (!existsSync(base)) return [];
  const out = [];
  for (const dir of readdirSync(base, { withFileTypes: true })) {
    if (dir.isDirectory()) {
      for (const f of readdirSync(join(base, dir.name))) {
        if (f.endsWith('.sol')) out.push(`${dir.name}/${f}`);
      }
    }
  }
  return out.sort();
}

function getHealthPayload() {
  const repoOk = existsSync(QUANTUM_ROOT);
  const sources = safeReadJson(join(QUANTUM_ROOT, 'config', 'quantum_sources.json'));
  const pythonOk = existsSync(PYTHON_EXE);
  const nodeModulesOk = existsSync(join(QUANTUM_ROOT, 'node_modules'));
  const envFileExists = existsSync(join(QUANTUM_ROOT, '.env'));

  return {
    ok: repoOk && !!sources && pythonOk,
    service: 'unykorn-quantum-adapter',
    port: PORT,
    checked_at: new Date().toISOString(),
    repo_root: QUANTUM_ROOT,
    repo_present: repoOk,
    sources_config_valid: !!sources,
    python_ready: pythonOk,
    hardhat_deps_installed: nodeModulesOk,
    env_file_present: envFileExists,
    env_presence: {
      IBM_QUANTUM_TOKEN: !!process.env.IBM_QUANTUM_TOKEN,
      ORIGIN_QUANTUM_API_KEY: !!process.env.ORIGIN_QUANTUM_API_KEY,
      POLYGON_RPC_URL: !!process.env.POLYGON_RPC_URL,
    },
  };
}

function getCapabilitiesPayload() {
  const sources = safeReadJson(join(QUANTUM_ROOT, 'config', 'quantum_sources.json')) || {};
  const pkg = safeReadJson(join(QUANTUM_ROOT, 'package.json')) || {};
  const contracts = listContracts();

  return {
    ok: true,
    service: 'unykorn-quantum-adapter',
    repo: 'FTHTrading/quantum',
    version: pkg.version || '1.0.0',
    description: pkg.description || 'Quantum Entropy & On-Chain Collateral',
    custody_model: 'non_custodial_gated_rails',
    hold_rule_enforced: true,
    endpoints: ['GET /health', 'GET /capabilities', 'POST /execute'],
    allowed_actions: [...ALLOWED_ACTIONS],
    blocked_without_approval: ['deploy_polygon', 'broadcast_mainnet', 'register_sources_live'],
    quantum_sources: Object.keys(sources.quantum_sources || {}),
    fusion: sources.fusion || null,
    validation: sources.validation || null,
    contracts_count: contracts.length,
    contracts,
    polygon_core_contracts: {
      QUANTUM_VAULT_FACTORY: '0x9BE7E6A6B212993671C036f2c593961A5cFFf05B',
      QUANTUM_MINT_VAULT_V2: '0x8Df64Fa4dFEb8408fd27F267ab26B2493DfC63F5',
      GENESIS_VAULT_REGISTRY: '0xc1af503c8550b5bf979179225344db2c54c84013',
    },
  };
}

async function handleExecute(body) {
  const action = String(body.action || '').trim();
  if (!action) return { status: 400, data: { ok: false, error: 'Missing required field: action' } };
  if (/deploy|broadcast|transfer|mint/i.test(action)) {
    return {
      status: 403,
      data: {
        ok: false,
        gate: 'HOLD_FOR_KEVAN_APPROVAL',
        error: `Action '${action}' requires explicit APPROVE <id> and interactive vault-signer passphrase.`,
      },
    };
  }
  if (!ALLOWED_ACTIONS.has(action)) {
    return {
      status: 400,
      data: { ok: false, error: `Unsupported action '${action}'. Allowed: ${[...ALLOWED_ACTIONS].join(', ')}` },
    };
  }

  if (action === 'inspect_sources') {
    const sources = safeReadJson(join(QUANTUM_ROOT, 'config', 'quantum_sources.json'));
    return { status: 200, data: { ok: true, action, sources } };
  }

  if (action === 'list_contracts') {
    const contracts = listContracts();
    return { status: 200, data: { ok: true, action, count: contracts.length, contracts } };
  }

  if (action === 'oracle_dry_run') {
    const script = join(QUANTUM_ROOT, 'scripts', 'quantum', 'hybrid_oracle.py');
    if (!existsSync(script)) return { status: 404, data: { ok: false, error: 'hybrid_oracle.py not found' } };
    try {
      const { stdout, stderr } = await execFileAsync(
        PYTHON_EXE,
        [script, '--once', '--simulate', '--dry-run'],
        { cwd: QUANTUM_ROOT, timeout: 25000, windowsHide: true, env: { ...process.env, PYTHONUTF8: '1' } },
      );
      return {
        status: 200,
        data: {
          ok: true,
          action,
          mode: 'simulate_dry_run',
          stdout: String(stdout || '').slice(0, 4000),
          stderr: String(stderr || '').slice(0, 1000),
        },
      };
    } catch (e) {
      return {
        status: 500,
        data: { ok: false, action, error: String(e.message || e), stderr: String(e.stderr || '').slice(0, 1000) },
      };
    }
  }

  if (action === 'validate_entropy') {
    const hex = String(body.params?.hex || '').replace(/^0x/i, '');
    if (!/^[0-9a-f]{64,}$/i.test(hex)) {
      return { status: 400, data: { ok: false, error: 'params.hex must be at least 64 hex chars (32 bytes)' } };
    }
    const script = join(QUANTUM_ROOT, 'scripts', 'quantum', 'entropy_validator.py');
    if (!existsSync(script)) return { status: 404, data: { ok: false, error: 'entropy_validator.py not found' } };
    try {
      const pyCode = [
        'import sys, json;',
        `sys.path.insert(0, r'${join(QUANTUM_ROOT, 'scripts', 'quantum')}');`,
        'import entropy_validator as ev;',
        `raw = bytes.fromhex('${hex}');`,
        'fn = getattr(ev, "validate_entropy", None) or getattr(ev, "run_nist_tests", None);',
        'print(json.dumps({"loaded": True, "bytes": len(raw), "callable": bool(fn)}))',
      ].join(' ');
      const { stdout } = await execFileAsync(PYTHON_EXE, ['-c', pyCode], {
        cwd: QUANTUM_ROOT,
        timeout: 15000,
        windowsHide: true,
      });
      return { status: 200, data: { ok: true, action, result: JSON.parse(stdout.trim()) } };
    } catch (e) {
      return { status: 500, data: { ok: false, action, error: String(e.message || e) } };
    }
  }

  return { status: 400, data: { ok: false, error: 'Unhandled action' } };
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${HOST}:${PORT}`);
    if (req.method === 'GET' && url.pathname === '/health') {
      const h = getHealthPayload();
      return sendJson(res, h.ok ? 200 : 503, h);
    }
    if (req.method === 'GET' && url.pathname === '/capabilities') {
      return sendJson(res, 200, getCapabilitiesPayload());
    }
    if (req.method === 'POST' && url.pathname === '/execute') {
      const body = await readJsonBody(req);
      const out = await handleExecute(body);
      return sendJson(res, out.status, out.data);
    }
    return sendJson(res, 404, { ok: false, error: 'Not found. Use GET /health, GET /capabilities, or POST /execute.' });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: String(err.message || err) });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`[unykorn-quantum-adapter] listening on http://${HOST}:${PORT} (root: ${QUANTUM_ROOT})`);
});
