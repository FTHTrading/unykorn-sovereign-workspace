// Shared Sovereign Stack Guardrail, Telemetry & Bounded Self-Repair Contract
// Used by UnyKorn Brain (_ops), UnyKorn Electron (Kal / Operator Dashboard), and CLI automation.
// Zero external dependencies; integer-safe math; never logs secrets or environment dumps.

import { execFile } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, appendFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
const HOME = process.env.USERPROFILE || homedir();

const HERE = dirname(fileURLToPath(import.meta.url));
export const REPAIR_STATE_PATH = join(HERE, 'sovereign-repair-state.json');
export const REPAIR_LOG_PATH = join(HERE, 'sovereign-repair.jsonl');

export const TARGET_HF_HOME = `${HOME}\\.cache\\huggingface`;
export const DEFAULT_THRESHOLDS = {
  minVram30bMib: 18000,
  minVramObliteratus14bMib: 16000,
  minDiskFreeGb: 30,
  repairWindowMs: 10 * 60 * 1000,
  maxRepairsPerWindow: 2,
};

export const CORE_SERVICES = [
  { key: 'ollama',         label: 'Ollama GPU (:11434)',       url: 'http://127.0.0.1:11434/api/version', pm2: null },
  { key: 'gateway',        label: 'OpenClaw Gateway (:18789)', url: 'http://127.0.0.1:18789/health',      pm2: null },
  { key: 'nerve',          label: 'OpenClaw Nerve (:3080)',    url: 'http://127.0.0.1:3080/health',       pm2: 'openclaw-nerve' },
  { key: 'hermes',         label: 'Hermes Router (:4000)',     url: 'http://127.0.0.1:4000/health',       pm2: 'hermes-model-router' },
  { key: 'control_api',    label: 'Control API (:4402)',       url: 'http://127.0.0.1:4402/health',       pm2: 'uc-control-api' },
  { key: 'command_center', label: 'Command Center (:4410)',    url: 'http://127.0.0.1:4410/health',       pm2: 'unykorn-command-center' },
  { key: 'brain',          label: 'UnyKorn Brain (:8796)',     url: 'http://127.0.0.1:8796/',             pm2: 'unykorn-brain' },
];

export const AUDIT_REPOS = [
  'FTHTrading/X20m',
  'FTHTrading/smart-contract-builder',
  'FTHTrading/finn-core',
  'FTHTrading/agent-swarm',
  'FTHTrading/LPS-1-Reference-Implementation',
  'openclaw-nerve',
  'unykorn-control',
];

function runExec(cmd, args, opts = {}) {
  return new Promise((resolve) => {
    execFile(cmd, args, { timeout: opts.timeout || 8000, maxBuffer: opts.maxBuffer || 24 * 1024 * 1024, windowsHide: true, env: opts.env || process.env }, (err, stdout, stderr) => {
      resolve({ ok: !err, code: err ? err.code : 0, stdout: String(stdout || ''), stderr: String(stderr || '') });
    });
  });
}

async function probeHttp(url, timeoutMs = 3000) {
  const start = Date.now();
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    const ms = Date.now() - start;
    const text = await r.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* plain text or HTML */ }
    return { ok: r.status >= 200 && r.status < 300, status: r.status, latency_ms: ms, json };
  } catch (e) {
    return { ok: false, status: 0, latency_ms: Date.now() - start, error: String(e.message || e) };
  }
}

export async function probeGpu() {
  const res = await runExec('nvidia-smi', [
    '--query-gpu=name,memory.total,memory.used,memory.free,utilization.gpu,temperature.gpu',
    '--format=csv,noheader,nounits',
  ], { timeout: 5000 });

  if (!res.ok || !res.stdout.trim()) {
    return {
      ok: false,
      gpu_lost: /GPU is lost|No devices/i.test(res.stdout + res.stderr),
      name: null,
      total_mib: 0,
      used_mib: 0,
      free_mib: 0,
      util_pct: 0,
      temp_c: 0,
      lm_studio_active: false,
      compute_apps: [],
      error: (res.stdout || res.stderr || 'nvidia-smi unavailable').trim(),
    };
  }

  const line = res.stdout.trim().split(/\r?\n/)[0];
  const parts = line.split(',').map((s) => s.trim());
  const total_mib = parseInt(parts[1], 10) || 0;
  const used_mib = parseInt(parts[2], 10) || 0;
  const free_mib = parseInt(parts[3], 10) || 0;
  const util_pct = parseInt(parts[4], 10) || 0;
  const temp_c = parseInt(parts[5], 10) || 0;

  const appsRes = await runExec('nvidia-smi', [
    '--query-compute-apps=pid,process_name,used_memory',
    '--format=csv,noheader',
  ], { timeout: 5000 });

  const compute_apps = appsRes.ok
    ? appsRes.stdout.trim().split(/\r?\n/).filter(Boolean).map((row) => {
        const [pid, process_name, used_memory] = row.split(',').map((s) => s.trim());
        return { pid: parseInt(pid, 10) || 0, process_name, used_memory };
      })
    : [];

  const lm_studio_active = compute_apps.some((a) => /LM Studio/i.test(a.process_name || ''));

  return {
    ok: true,
    gpu_lost: false,
    name: parts[0] || 'NVIDIA GPU',
    total_mib,
    used_mib,
    free_mib,
    util_pct,
    temp_c,
    lm_studio_active,
    compute_apps,
  };
}

export async function probeCacheAndDisk(thresholds = DEFAULT_THRESHOLDS) {
  const psScript = [
    '$hf = [Environment]::GetEnvironmentVariable("HF_HOME","User");',
    '$c = Get-PSDrive C;',
    '$i = Get-PSDrive I -ErrorAction SilentlyContinue;',
    'Write-Output ("HF_HOME=" + $hf);',
    'Write-Output ("C_FREE_MB=" + [int64][math]::Floor($c.Free / 1MB));',
    'if ($i) { Write-Output ("I_FREE_MB=" + [int64][math]::Floor($i.Free / 1MB)); }',
  ].join(' ');

  const res = await runExec('powershell.exe', ['-NoProfile', '-Command', psScript], { timeout: 6000 });
  const kv = {};
  for (const line of res.stdout.split(/\r?\n/)) {
    const idx = line.indexOf('=');
    if (idx > 0) kv[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
  }
  const hf_home = kv.HF_HOME || process.env.HF_HOME || '';
  const c_free_mb = parseInt(kv.C_FREE_MB, 10) || 0;
  const i_free_mb = parseInt(kv.I_FREE_MB, 10) || 0;
  const c_free_gb = Math.floor(c_free_mb / 1024);
  const hf_on_c = /^C:\\/i.test(hf_home);
  const disk_ok = c_free_gb >= thresholds.minDiskFreeGb;
  const ok = hf_on_c && disk_ok;

  return {
    ok,
    hf_home,
    expected_hf_home: TARGET_HF_HOME,
    hf_on_c,
    c_free_gb,
    i_free_gb: Math.floor(i_free_mb / 1024),
    reason: !hf_on_c
      ? `HF_HOME (${hf_home || 'unset'}) is not on C:`
      : !disk_ok
        ? `C: free space (${c_free_gb} GB) below ${thresholds.minDiskFreeGb} GB threshold`
        : 'HF_HOME on C: with healthy disk headroom',
  };
}

export async function probePm2() {
  const npmBin = join(process.env.APPDATA || `${HOME}\\AppData\\Roaming`, 'npm');
  const pm2Js = join(npmBin, 'node_modules', 'pm2', 'bin', 'pm2');
  const res = await runExec(process.execPath, [pm2Js, 'jlist'], {
    timeout: 12000,
    maxBuffer: 32 * 1024 * 1024,
  });
  if (!res.ok) return { ok: false, total: 0, online: 0, errored: 0, stopped: 0, down_names: [] };
  try {
    const startIdx = res.stdout.indexOf('[');
    if (startIdx < 0) return { ok: false, total: 0, online: 0, errored: 0, stopped: 0, down_names: [] };
    const list = JSON.parse(res.stdout.slice(startIdx));
    const apps = list.filter((p) => p?.pm2_env?.pmx_module !== true && p?.name !== 'pm2-logrotate');
    let online = 0, errored = 0, stopped = 0;
    const down_names = [];
    for (const p of apps) {
      const st = p?.pm2_env?.status;
      if (st === 'online') online++;
      else if (st === 'errored') { errored++; down_names.push(p.name); }
      else { stopped++; down_names.push(p.name); }
    }
    return { ok: errored === 0 && online > 0, total: apps.length, online, errored, stopped, down_names };
  } catch {
    return { ok: false, total: 0, online: 0, errored: 0, stopped: 0, down_names: [] };
  }
}

export function evaluatePreflight(telemetry, jobTag = 'standard', thresholds = DEFAULT_THRESHOLDS) {
  const blockers = [];
  const warnings = [];
  let burst_aws_recommended = false;

  if (!telemetry.gpu.ok) {
    blockers.push(telemetry.gpu.gpu_lost ? 'RTX 5090 GPU is lost on PCIe bus (reboot required)' : 'GPU telemetry unavailable');
  }
  if (!telemetry.cache.ok) {
    blockers.push(telemetry.cache.reason);
  }
  if (telemetry.gpu.lm_studio_active) {
    warnings.push('LM Studio.exe is active on GPU — close before 30B-32B or OBLITERATUS runs');
  }

  const svcMap = Object.fromEntries(telemetry.services.map((s) => [s.key, s]));

  if (jobTag === 'gpu-heavy') {
    if (!svcMap.ollama?.ok) blockers.push('Ollama (:11434) is not responding');
    if (telemetry.gpu.free_mib < thresholds.minVram30bMib) {
      blockers.push(`Free VRAM (${telemetry.gpu.free_mib} MiB) below 30B threshold (${thresholds.minVram30bMib} MiB)`);
      burst_aws_recommended = true;
    }
    if (telemetry.gpu.lm_studio_active) blockers.push('LM Studio.exe conflict detected during gpu-heavy pre-flight');
  } else if (jobTag === 'abliteration') {
    if (!existsSync(`${HOME}\\OBLITERATUS\\.venv\\Scripts\\python.exe`)) {
      blockers.push('OBLITERATUS venv missing at ${HOME}\\OBLITERATUS\\.venv');
    }
    if (telemetry.gpu.free_mib < thresholds.minVramObliteratus14bMib) {
      blockers.push(`Free VRAM (${telemetry.gpu.free_mib} MiB) below 14B ablation threshold (${thresholds.minVramObliteratus14bMib} MiB)`);
      burst_aws_recommended = true;
    }
    if (telemetry.gpu.lm_studio_active) blockers.push('LM Studio.exe conflict detected during abliteration pre-flight');
  } else if (jobTag === 'repo-audit') {
    if (!svcMap.nerve?.ok && !svcMap.hermes?.ok) warnings.push('Both OpenClaw Nerve and Hermes Router are down');
  }

  return {
    job_tag: jobTag,
    allowed: blockers.length === 0,
    blockers,
    warnings,
    burst_aws_recommended,
    aws_burst_hint: burst_aws_recommended ? 'Use on-demand AWS EC2 g6.xlarge (24 GB L4) or g6e.2xlarge (48 GB L40S) + DLAMI' : null,
  };
}

export async function getStackGuardrails(thresholds = DEFAULT_THRESHOLDS) {
  const [gpu, cache, pm2, ...svcResults] = await Promise.all([
    probeGpu(),
    probeCacheAndDisk(thresholds),
    probePm2(),
    ...CORE_SERVICES.map(async (s) => {
      const r = await probeHttp(s.url, 3000);
      return { key: s.key, label: s.label, url: s.url, pm2: s.pm2, ...r };
    }),
  ]);

  const telemetry = {
    checked_at: new Date().toISOString(),
    host: 'DIGITALGIANT',
    gpu,
    cache,
    pm2,
    services: svcResults,
    audit_repos: AUDIT_REPOS,
  };

  telemetry.preflights = {
    gpu_heavy: evaluatePreflight(telemetry, 'gpu-heavy', thresholds),
    abliteration: evaluatePreflight(telemetry, 'abliteration', thresholds),
    repo_audit: evaluatePreflight(telemetry, 'repo-audit', thresholds),
  };

  return telemetry;
}

function readRepairState() {
  try {
    if (existsSync(REPAIR_STATE_PATH)) return JSON.parse(readFileSync(REPAIR_STATE_PATH, 'utf8'));
  } catch { /* ignore */ }
  return { history: [] };
}

function writeRepairState(state) {
  mkdirSync(HERE, { recursive: true });
  writeFileSync(REPAIR_STATE_PATH, JSON.stringify(state, null, 2));
}

function logTransition(entry) {
  mkdirSync(HERE, { recursive: true });
  appendFileSync(REPAIR_LOG_PATH, JSON.stringify({ at: new Date().toISOString(), ...entry }) + '\n');
}

export async function runBoundedSelfRepair(thresholds = DEFAULT_THRESHOLDS) {
  const now = Date.now();
  const state = readRepairState();
  state.history = (state.history || []).filter((ts) => now - ts < thresholds.repairWindowMs);

  const before = await getStackGuardrails(thresholds);
  const actions = [];

  if (state.history.length >= thresholds.maxRepairsPerWindow) {
    const out = {
      ok: false,
      throttled: true,
      reason: `Bounded repair limit reached (${state.history.length}/${thresholds.maxRepairsPerWindow} in window)`,
      actions,
      telemetry: before,
    };
    logTransition({ event: 'repair_throttled', reason: out.reason });
    return out;
  }

  // 1. Enforce HF_HOME if drifted
  if (!before.cache.hf_on_c) {
    await runExec('powershell.exe', [
      '-NoProfile', '-Command',
      `[Environment]::SetEnvironmentVariable("HF_HOME","${TARGET_HF_HOME}","User"); New-Item -ItemType Directory -Force -Path "${TARGET_HF_HOME}" | Out-Null`,
    ]);
    actions.push({ target: 'HF_HOME', action: 'set_to_c_drive', ok: true });
  }

  const svcMap = Object.fromEntries(before.services.map((s) => [s.key, s]));
  const npmBin = join(process.env.APPDATA || `${HOME}\\AppData\\Roaming`, 'npm');
  const pm2Cmd = join(npmBin, 'pm2.cmd');

  // 2. Recover OpenClaw Gateway via persistent Scheduled Task
  if (!svcMap.gateway?.ok) {
    const r = await runExec('powershell.exe', ['-NoProfile', '-Command', 'Start-ScheduledTask -TaskName "OpenClaw Gateway"']);
    actions.push({ target: 'openclaw-gateway', action: 'start_scheduled_task', ok: r.ok });
  }

  // 3. Recover Ollama if unreachable
  if (!svcMap.ollama?.ok) {
    const r = await runExec('powershell.exe', ['-NoProfile', '-Command', `Start-Process "${HOME}\\AppData\\Local\\Programs\\Ollama\\ollama.exe" -ArgumentList "serve" -WindowStyle Hidden`]);
    actions.push({ target: 'ollama', action: 'start_ollama_serve', ok: r.ok });
  }

  // 4. Recover down core PM2 services (bounded)
  for (const s of before.services) {
    if (!s.ok && s.pm2) {
      const r = await runExec('cmd.exe', ['/d', '/s', '/c', `"${pm2Cmd}" restart ${s.pm2}`], { timeout: 10000 });
      actions.push({ target: s.pm2, action: 'pm2_restart', ok: r.ok });
    }
  }

  if (actions.length > 0) {
    state.history.push(now);
    writeRepairState(state);
    logTransition({ event: 'repair_executed', actions });
  } else {
    logTransition({ event: 'repair_noop', reason: 'all_core_services_healthy' });
  }

  const after = actions.length > 0 ? await getStackGuardrails(thresholds) : before;
  return { ok: true, throttled: false, actions, telemetry: after };
}

// CLI entrypoint: node sovereign-guardrails.mjs [--repair] [--preflight=gpu-heavy|abliteration|repo-audit]
if (process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === process.argv[1].toLowerCase()) {
  const args = process.argv.slice(2);
  if (args.includes('--repair')) {
    runBoundedSelfRepair().then((r) => console.log(JSON.stringify(r, null, 2)));
  } else {
    const pf = args.find((a) => a.startsWith('--preflight='));
    getStackGuardrails().then((t) => {
      if (pf) console.log(JSON.stringify(evaluatePreflight(t, pf.split('=')[1]), null, 2));
      else console.log(JSON.stringify(t, null, 2));
    });
  }
}
