// Practice #12 Task #05: run T1–T8 in a real browser (Microsoft Edge via playwright-core) against `vite preview`.
// Screenshots go to ../screenshots/, the observation table to ../evidence/03_ui_checks_code_based.md.
// Usage: npm run build && node scripts/ui-check.mjs
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const SHOTS = resolve(ROOT, '..', 'screenshots');
const PORT = 4700 + Math.floor(Math.random() * 300);
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { cwd: ROOT, shell: true });
await new Promise((ok) => server.stdout.on('data', (d) => String(d).includes(String(PORT)) && ok()));

const CASES = [
  { id: 'T1', input: [540, 720, 60, false], expected: 'Available (AVAILABLE)', ok: (t) => t.startsWith('Available') && t.includes('AVAILABLE') },
  { id: 'T2', input: [540, 630, 60, false], expected: 'Unavailable (OVERLAP)', ok: (t) => t.startsWith('Unavailable') && t.includes('OVERLAP') },
  { id: 'T3', input: [540, 720, 60, true], expected: 'Unavailable (ROOM_BLOCKED)', ok: (t) => t.startsWith('Unavailable') && t.includes('ROOM_BLOCKED') },
  { id: 'T4', input: [540, 720, 0, false], expected: 'Invalid input (INVALID_DURATION)', ok: (t) => t.startsWith('Invalid input') && t.includes('INVALID_DURATION') },
  { id: 'T5', input: [540, 720, 121, false], expected: 'Invalid input (INVALID_DURATION)', ok: (t) => t.startsWith('Invalid input') && t.includes('INVALID_DURATION') },
  { id: 'T6', input: [540, 500, 30, false], expected: 'Invalid input (PAST_START)', ok: (t) => t.startsWith('Invalid input') && t.includes('PAST_START') },
  { id: 'T7', input: [540, 660, 60, false], expected: 'Available (AVAILABLE)', ok: (t) => t.startsWith('Available') && t.includes('AVAILABLE') },
];

const rows = [];
const browser = await chromium.launch({ channel: 'msedge', headless: true });

async function run(page, [now, start, duration, blocked]) {
  await page.fill('#current-time', String(now));
  await page.fill('#start-time', String(start));
  await page.fill('#duration', String(duration));
  await page.setChecked('#room-blocked', blocked);
  await page.click('text=Check availability');
  return (await page.getByTestId('result').innerText()).replace(/\s*\n\s*/g, ' | ');
}

for (const vp of [{ name: 'desktop', width: 1280, height: 900 }, { name: 'mobile', width: 375, height: 812 }]) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
  await page.goto(`http://localhost:${PORT}/`);
  const bookingsBefore = await page.getByTestId('bookings').innerText();
  for (const c of CASES) {
    const observed = await run(page, c.input);
    const pass = c.ok(observed);
    // Desktop: every case. Mobile (375 px): one result of each kind.
    const shot = vp.name === 'desktop' || ['T1', 'T2', 'T4'].includes(c.id) ? `code_${vp.name}_${c.id}.png` : '';
    if (shot) await page.screenshot({ path: resolve(SHOTS, shot), fullPage: true });
    rows.push({ id: c.id, vp: vp.name, input: c.input.join(' / '), expected: c.expected, observed, pass, shot });
  }
  const bookingsAfter = await page.getByTestId('bookings').innerText();
  const t8 = bookingsAfter === bookingsBefore;
  const shot = `code_${vp.name}_T8.png`;
  await page.screenshot({ path: resolve(SHOTS, shot), fullPage: true });
  rows.push({ id: 'T8', vp: vp.name, input: 'after T1–T7', expected: 'bookings list unchanged (10:00 – 11:00)',
    observed: `before="${bookingsBefore.replace(/\n/g, ' ')}" after="${bookingsAfter.replace(/\n/g, ' ')}"`, pass: t8, shot });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  rows.push({ id: 'Layout', vp: vp.name, input: `${vp.width} px`, expected: 'no horizontal scroll', observed: overflow ? 'horizontal overflow' : 'no overflow', pass: !overflow, shot: '' });
  await page.close();
}
await browser.close();
server.kill();

for (const r of rows) console.log(`${r.pass ? 'PASS' : 'FAIL'} ${r.vp} ${r.id} -> ${r.observed}`);
const md = [
  '# Code-based UI checks (T1–T8) — Microsoft Edge headless, `vite preview`',
  '',
  `Run: ${new Date().toISOString()}. Input = current time / start / duration / blocked.`,
  '',
  '| Test | Viewport | Input | Expected | Observed | Result | Screenshot |',
  '|---|---|---|---|---|---|---|',
  ...rows.map((r) => `| ${r.id} | ${r.vp} | ${r.input} | ${r.expected} | ${r.observed} | ${r.pass ? 'PASS' : 'FAIL'} | ${r.shot} |`),
  '',
  `Total: ${rows.filter((r) => r.pass).length}/${rows.length} PASS`,
].join('\n');
writeFileSync(resolve(ROOT, '..', 'evidence', '03_ui_checks_code_based.md'), md + '\n');
process.exit(rows.every((r) => r.pass) ? 0 : 1);
