/**
 * Compares @bbob/parser throughput between a base git ref and the working tree.
 *
 *   node packages/bbob-parser/bench/compare.mjs
 *   node packages/bbob-parser/bench/compare.mjs --base origin/master --out report.md
 *
 * Only the parser sources differ between the two sides: both run the same
 * fixtures against the same @bbob/plugin-helper build, so the delta is the
 * parser's alone.
 *
 * Methodology:
 *  - Base sources are read from git (`git archive`), no second checkout needed.
 *  - Each side runs in its own Node process, so one build's JIT state cannot
 *    skew the other, and the processes alternate (base, head, base, head, ...)
 *    so machine-load drift lands on both sides evenly.
 *  - Reports the median ops/sec over all runs of a side, plus how far the runs
 *    of a side spread. A delta smaller than that spread is reported as noise.
 *
 * The report is markdown: printed to stdout, appended to $GITHUB_STEP_SUMMARY
 * when set, and written to `--out` when given.
 */
import { execFileSync } from 'node:child_process';
import {
  appendFileSync, existsSync, mkdirSync, rmSync, writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

import { FIXTURES } from './fixtures.mjs';

const SELF = fileURLToPath(import.meta.url);
const PKG = resolve(dirname(SELF), '..');
const REPO = resolve(PKG, '../..');
const PKG_IN_REPO = 'packages/bbob-parser';

const argv = process.argv.slice(2);
const argOf = (flag, fallback = null) => {
  const i = argv.indexOf(flag);
  return i >= 0 ? argv[i + 1] : fallback;
};

// Timing knobs. Every process measures ROUNDS * ITERS iterations per job.
const RUNS = Number(argOf('--runs', 5)); // processes per side
const WARMUP = 100;
const ROUNDS = 9;
const ITERS = 100;
// Deltas inside this band are reported as noise, not as a change. The band
// widens per row to the spread actually measured between runs.
const NOISE_PCT = 5;

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

// ---------------------------------------------------------------------------
// Worker: measure one compiled build, print { [job]: opsSec } as JSON.
// ---------------------------------------------------------------------------

function worker(dir) {
  const require = createRequire(import.meta.url);
  const { createLexer } = require(join(dir, 'lexer.js'));
  const { parse } = require(join(dir, 'parse.js'));

  const jobs = FIXTURES.flatMap((f) => [
    { name: `lexer/${f.name}`, fn: () => createLexer(f.input, f.opts).tokenize(), xs: [] },
    { name: `parse/${f.name}`, fn: () => parse(f.input, f.opts), xs: [] },
  ]);

  for (const job of jobs) {
    for (let i = 0; i < WARMUP; i++) job.fn();
  }

  // Jobs are interleaved across rounds for the same reason the processes are.
  for (let round = 0; round < ROUNDS; round++) {
    for (const job of jobs) {
      const t0 = performance.now();
      for (let i = 0; i < ITERS; i++) job.fn();
      job.xs.push((performance.now() - t0) / ITERS);
    }
  }

  console.log(JSON.stringify(Object.fromEntries(
    jobs.map((job) => [job.name, 1000 / median(job.xs)]),
  )));
}

// ---------------------------------------------------------------------------
// Build: compile a `src` dir to CJS with swc.
// ---------------------------------------------------------------------------

/**
 * `root` must hold a `src` dir and live inside the package: the compiled output
 * does `require('@bbob/plugin-helper')`, which Node resolves by walking up to
 * the workspace node_modules.
 */
function compile(root) {
  const out = join(root, 'out');
  const swcrc = join(root, '.swcrc');

  mkdirSync(out, { recursive: true });
  writeFileSync(swcrc, JSON.stringify({
    jsc: { parser: { syntax: 'typescript' }, target: 'es2022' },
    module: { type: 'commonjs' },
  }));

  // swc must be given a *relative* source dir: with an absolute one it
  // silently emits nothing.
  execFileSync(
    join(REPO, 'node_modules/.bin/swc'),
    ['src', '-d', 'out', '--config-file', swcrc, '--quiet'],
    { stdio: 'inherit', cwd: root },
  );

  const dir = [join(out, 'src'), out].find((p) => existsSync(join(p, 'parse.js')));

  if (!dir) {
    throw new Error(`swc output not found in ${out}`);
  }

  return dir;
}

function git(args, opts = {}) {
  return execFileSync('git', args, { cwd: REPO, ...opts });
}

function buildBase(work, ref) {
  const root = join(work, 'base');
  mkdirSync(root, { recursive: true });

  const tar = git(['archive', ref, `${PKG_IN_REPO}/src`], { maxBuffer: 64 * 1024 * 1024 });
  // strip "packages/bbob-parser/" so the sources land in <root>/src
  execFileSync('tar', ['-x', '--strip-components=2', '-C', root], { input: tar });

  return compile(root);
}

function buildHead(work) {
  const root = join(work, 'head');
  mkdirSync(root, { recursive: true });

  const tar = execFileSync('tar', ['-c', '-C', PKG, 'src'], { maxBuffer: 64 * 1024 * 1024 });
  execFileSync('tar', ['-x', '-C', root], { input: tar });

  return compile(root);
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

const fmtOps = (n) => Math.round(n).toLocaleString('en-US');
const fmtPct = (pct) => `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`;

/** Half the min-max range of a side's runs, as a percentage of their median. */
const spreadPct = (xs) => ((Math.max(...xs) - Math.min(...xs)) / 2 / median(xs)) * 100;

function verdict(pct, noise = NOISE_PCT) {
  if (Math.abs(pct) < Math.max(noise, NOISE_PCT)) return '≈ same';
  return pct > 0 ? '🟢 faster' : '🔴 slower';
}

function report(baseRef, baseSha, headSha, samples) {
  const names = Object.keys(samples.base[0]);
  const lines = [
    '## @bbob/parser benchmark',
    '',
    `Base \`${baseRef}\` (${baseSha}) vs head (${headSha}). `
    + `Median ops/sec of ${RUNS} alternating runs per side; higher is better. `
    + `A change smaller than ±${NOISE_PCT}%, or than the spread between runs, is noise.`,
    '',
  ];

  for (const group of ['parse', 'lexer']) {
    lines.push(
      `### ${group === 'parse' ? 'parse() — full parse' : 'createLexer().tokenize()'}`,
      '',
      '| fixture | base | head | change | spread | |',
      '|---|--:|--:|--:|--:|---|',
    );

    const ratios = [];
    let worstSpread = 0;

    for (const name of names.filter((n) => n.startsWith(`${group}/`))) {
      const baseRuns = samples.base.map((r) => r[name]);
      const headRuns = samples.head.map((r) => r[name]);
      const base = median(baseRuns);
      const head = median(headRuns);
      const pct = (head / base - 1) * 100;
      const spread = Math.max(spreadPct(baseRuns), spreadPct(headRuns));

      ratios.push(head / base);
      worstSpread = Math.max(worstSpread, spread);
      lines.push(
        `| ${name.slice(group.length + 1)} | ${fmtOps(base)} | ${fmtOps(head)} `
        + `| ${fmtPct(pct)} | ±${spread.toFixed(1)}% | ${verdict(pct, spread)} |`,
      );
    }

    // geometric mean: the fair average of ratios
    const geo = (Math.exp(ratios.reduce((s, r) => s + Math.log(r), 0) / ratios.length) - 1) * 100;
    lines.push(
      `| **geometric mean** | | | **${fmtPct(geo)}** | | ${verdict(geo)} |`,
      '',
    );

    if (worstSpread > 15) {
      lines.push(`> Runs spread up to ±${worstSpread.toFixed(0)}% here: the machine was busy, re-run before trusting these rows.`, '');
    }
  }

  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main() {
  const baseRef = argOf('--base', 'origin/master');
  const outPath = argOf('--out');
  const work = join(PKG, '.bench-build', 'compare');

  rmSync(work, { recursive: true, force: true });

  const sides = { base: buildBase(work, baseRef), head: buildHead(work) };
  const samples = { base: [], head: [] };

  for (let run = 0; run < RUNS; run++) {
    for (const side of ['base', 'head']) {
      const stdout = execFileSync(process.execPath, [SELF, '--worker', sides[side]], { encoding: 'utf8' });
      samples[side].push(JSON.parse(stdout));
      process.stderr.write(`run ${run + 1}/${RUNS} ${side} done\n`);
    }
  }

  const sha = (ref) => git(['rev-parse', '--short', ref], { encoding: 'utf8' }).trim();
  const dirty = git(['status', '--porcelain', '--', `${PKG_IN_REPO}/src`], { encoding: 'utf8' }).trim();
  const markdown = report(
    baseRef,
    sha(baseRef),
    `${sha('HEAD')}${dirty ? ' + uncommitted changes' : ''}`,
    samples,
  );

  console.log(markdown);

  if (outPath) {
    writeFileSync(outPath, `${markdown}\n`);
  }

  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n`);
  }
}

const workerDir = argOf('--worker');

if (workerDir) {
  worker(workerDir);
} else {
  main();
}
