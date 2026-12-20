#!/usr/bin/env node
// node scripts/validate_preview.mjs --browser chromium,firefox,webkit --output preview-results
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const { values } = parseArgs({ options: {
  browser: { type: 'string', default: 'chromium' }, output: { type: 'string', default: 'preview-results' },
  site: { type: 'string', default: fileURLToPath(new URL('../docs', import.meta.url)) },
  'module-dir': { type: 'string', default: process.cwd() }
} });
const require = createRequire(resolve(values['module-dir'], 'preview.cjs'));
const { chromium, firefox, webkit } = require('playwright');
const { PNG } = require('pngjs');
await mkdir(values.output, { recursive: true });

// Test with the GitHub Pages project prefix, including the real local wallpaper.
const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  const file = /^\/glass-ui\/([\w.-]*)$/.exec(pathname)?.[1];
  const name = file === '' ? 'index.html' : file;
  if (name && mime[extname(name)]) {
    try {
      const bytes = await readFile(resolve(values.site, name));
      res.setHeader('Content-Type', mime[extname(name)]);
      return res.end(bytes);
    } catch { /* Return a missing asset as 404. */ }
  }
  res.writeHead(404).end();
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${server.address().port}/glass-ui/`;

// Hold film, shadows and content constant, changing only the SVG displacement scale.
async function measureRim(surface) {
  const filter = await surface.locator('.glass__refraction image').getAttribute('filter');
  assert.match(filter, /^url\(#glass-lens-\d+\)$/);
  const displacement = surface.page().locator(filter.slice(4, -1) + ' feDisplacementMap');
  const scale = await displacement.getAttribute('scale');
  assert.ok(Number(scale) > 0);
  const { width, height, data } = PNG.sync.read(await surface.screenshot());
  let flat;
  try {
    await displacement.evaluate(el => el.setAttribute('scale', '0'));
    flat = PNG.sync.read(await surface.screenshot());
  } finally {
    await displacement.evaluate((el, value) => el.setAttribute('scale', value), scale);
  }
  assert.equal(flat.width, width);
  assert.equal(flat.height, height);
  let changed = 0, centerChanged = 0;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const offset = (y * width + x) * 4;
    if (![0, 1, 2].some(c => Math.abs(data[offset + c] - flat.data[offset + c]) > 8)) continue;
    changed++;
    if (x >= 40 && x < width - 40 && y >= 24 && y < height - 24) centerChanged++;
  }
  assert.ok(changed > 50 && centerChanged === 0, JSON.stringify({ changed, centerChanged }));
  return { changed, centerChanged };
}

async function run(browser, results) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const $ = selector => page.locator(selector);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
  await page.goto(url + '?unrelated=private');
  await page.evaluate(() => document.fonts.ready);
  for (const selector of ['.focus-card', '.material-dock']) results[selector] = await measureRim($(selector));

  await $('#preview-optics').uncheck();
  assert.equal(await $('.glass__refraction').count(), 0);
  assert.equal(await $('#optics-toggle').isChecked(), false);
  await $('#preview-optics').check();
  for (const scene of ['tide.svg', 'dusk.svg', 'alpine.webp']) {
    await $('#change-scene').click();
    await page.waitForFunction(src => {
      const rims = [...document.querySelectorAll('.glass__refraction image')];
      return rims.length === 2 && rims.every(el => el.getAttribute('href').endsWith(src));
    }, scene);
  }
  results.scenes = true;

  const film = () => $('.hero-preview .focus-card, .material-dock').evaluateAll(nodes =>
    nodes.map(node => getComputedStyle(node).backgroundColor));
  await $('#preview-transparency').press('Home');
  assert.equal(await $('#transparency-range').inputValue(), '0');
  const opaque = await film();
  await $('#preview-transparency').press('End');
  const clear = await film();
  assert.equal(clear.length, 2);
  assert.ok(clear.every((color, i) => color !== opaque[i]));
  await $('#transparency-range').evaluate(el => { el.value = '63'; el.dispatchEvent(new Event('input')); });
  assert.equal(await $('#preview-transparency').inputValue(), '63');
  assert.equal(await $('#preview-transparency-value').textContent(), '63%');
  results.film = true;

  await page.setViewportSize({ width: 390, height: 844 });
  const dock = $('.material-dock'), bounds = await dock.boundingBox();
  const y = bounds.y + bounds.height / 2;
  await page.mouse.move(bounds.x + bounds.width * .1, y);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width * .9, y, { steps: 8 });
  await page.mouse.up();
  assert.equal(await $('[name=material]:checked').inputValue(), 'prism');
  assert.equal(await $('#preview-optics').isDisabled(), true);
  await dock.locator('input:checked').press('ArrowLeft');
  assert.equal(await $('[name=material]:checked').inputValue(), 'tinted');
  if (browser.browserType() === chromium) {
    // Touch transfers implicit capture from the pressed icon to the dock.
    // A mouse drag alone cannot catch a bubbling lostpointercapture event.
    const cdp = await page.context().newCDPSession(page);
    const touch = (type, x) => cdp.send('Input.dispatchTouchEvent', {
      type, touchPoints: x == null ? [] : [{ x: bounds.x + bounds.width * x, y }]
    });
    for (const end of ['touchCancel', 'touchEnd']) {
      await touch('touchStart', .7);
      await touch('touchMove', .5);
      await touch('touchMove', .1);
      await touch(end);
      assert.equal(await $('[name=material]:checked').inputValue(), end === 'touchCancel' ? 'tinted' : 'liquid');
    }
    await cdp.detach();
    results.touchCancelAndCommit = true;
  }
  await $('#reset-preview').click();
  assert.equal(await $('[name=material]:checked').inputValue(), 'liquid');
  assert.equal(await $('#preview-optics').isChecked(), true);
  results.swipeKeyboardReset = true;

  // Force manual copy so this test does not rely on system clipboard permissions.
  await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: undefined }); });
  await $('#language-toggle').click();
  await $('#theme-toggle').click();
  await $('#change-scene').click();
  await $('#preview-blur').press('End');
  await $('#preview-transparency').press('Home');
  await $('#preview-optics').uncheck();
  await $('#focus-switch').uncheck();
  await $('#copy-preview').click();
  const shared = new URL(await $('#preview-url').inputValue());
  assert.equal(shared.origin + shared.pathname, url);
  assert.equal(shared.searchParams.has('unrelated'), false);
  assert.equal(shared.hash, '');
  await page.goto(shared.href);
  assert.equal(await $('html').getAttribute('lang'), 'en');
  assert.equal(await $('html').getAttribute('data-theme'), 'light');
  assert.equal(await $('.hero').getAttribute('data-scene'), 'tide');
  assert.equal(await $('#blur-range').inputValue(), '32');
  assert.equal(await $('#transparency-range').inputValue(), '0');
  assert.equal(await $('#preview-optics').isChecked(), false);
  assert.equal(await $('#focus-switch').isChecked(), false);
  assert.equal(await $('.glass__refraction').count(), 0);
  results.shareRestore = true;
  assert.deepEqual(errors, []);
}

const report = [];
try {
  for (const name of values.browser.split(',')) {
    const entry = { name, pass: false, checks: {} };
    report.push(entry);
    let browser;
    try {
      const engine = { chromium, firefox, webkit }[name];
      assert.ok(engine, 'Use --browser chromium,firefox,webkit or a subset');
      browser = await engine.launch();
      entry.version = browser.version();
      await run(browser, entry.checks);
      entry.pass = true;
    } catch (error) {
      entry.error = error.message;
      process.exitCode = 1;
      console.error(error);
    } finally {
      await browser?.close();
    }
    console.log(JSON.stringify(entry));
  }
} finally {
  server.close();
  await writeFile(resolve(values.output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
}
