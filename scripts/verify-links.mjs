import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CURATED_PROGRAMS } from './curated-global.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PROGRAMS_PATH = path.join(ROOT_DIR, 'public', 'data', 'programs.json');

const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9'
};

const TIMEOUT_MS = 12000;
const CONCURRENCY = 6;

export async function checkUrlStatus(url) {
  const tryFetch = async (method) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        method,
        redirect: 'follow',
        signal: controller.signal,
        headers: HEADERS
      });
      try {
        await res.body?.cancel();
      } catch {
        // ignore cancel failures
      }
      clearTimeout(timer);
      return { status: res.status, finalUrl: res.url, error: null };
    } catch (err) {
      clearTimeout(timer);
      return { status: null, finalUrl: url, error: err?.name === 'AbortError' ? 'TIMEOUT' : err?.message || 'ERR' };
    }
  };

  let result = await tryFetch('GET');
  if (result.error && result.error !== 'TIMEOUT') {
    await new Promise((r) => setTimeout(r, 500));
    result = await tryFetch('GET');
  }
  return result;
}

export function classifyResult(r) {
  if (r.error === 'TIMEOUT') return 'TIMEOUT';
  if (r.error) return 'NETWORK_ERR';
  if (r.status >= 200 && r.status < 400) return 'OK';
  if (r.status === 403) return 'WAF_BLOCKED';
  if (r.status === 404 || r.status === 410 || r.status >= 500) return 'BROKEN';
  return 'OTHER';
}

async function runPool(items, worker, concurrency = CONCURRENCY) {
  const results = new Array(items.length);
  let idx = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (idx < items.length) {
      const current = idx++;
      results[current] = await worker(items[current]);
    }
  });
  await Promise.all(runners);
  return results;
}

async function main() {
  const jsonFlag = process.argv.includes('--json');

  let sampledApi = [];
  try {
    const raw = await fs.readFile(PROGRAMS_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    const daad = (parsed.programs || []).filter((p) => p.source === 'DAAD Official API').slice(0, 15);
    const fi = (parsed.programs || []).filter((p) => p.source === 'Studyinfo.fi Official API').slice(0, 15);
    sampledApi = [...daad, ...fi];
  } catch {
    // programs.json may not exist yet
  }

  const targets = [...CURATED_PROGRAMS, ...sampledApi];
  const checked = await runPool(targets, async (p) => {
    const res = await checkUrlStatus(p.url);
    const kind = classifyResult(res);
    return {
      id: p.id,
      source: p.source,
      university: p.university,
      course: p.course,
      url: p.url,
      finalUrl: res.finalUrl,
      status: res.status,
      error: res.error,
      kind
    };
  });

  const counts = { OK: 0, WAF_BLOCKED: 0, BROKEN: 0, TIMEOUT: 0, NETWORK_ERR: 0, OTHER: 0 };
  for (const r of checked) counts[r.kind] = (counts[r.kind] || 0) + 1;

  const broken = checked.filter((r) => r.kind === 'BROKEN');
  const warnings = checked.filter((r) => r.kind === 'TIMEOUT' || r.kind === 'NETWORK_ERR' || r.kind === 'OTHER');

  if (jsonFlag) {
    console.log(JSON.stringify({ counts, broken, warnings, total: checked.length }, null, 2));
  } else {
    console.log(`Checked ${checked.length} URLs ->`, counts);
    if (broken.length > 0) {
      console.log(`\nBROKEN (${broken.length}):`);
      for (const b of broken) {
        console.log(`  [${b.status}] ${b.id} (${b.university} - ${b.course}) => ${b.url}`);
      }
    }
    if (warnings.length > 0) {
      console.log(`\nWARNINGS / TIMEOUTS (${warnings.length}):`);
      for (const w of warnings) {
        console.log(`  [${w.error || w.status}] ${w.id} (${w.university}) => ${w.url}`);
      }
    }
  }

  if (broken.length > 0) {
    process.exit(1);
  }
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  main().catch((err) => {
    console.error('verify-links error:', err);
    process.exit(1);
  });
}
