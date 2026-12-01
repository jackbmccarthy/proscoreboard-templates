import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import manifest from '../templates/html-replications/manifest.json' with { type: 'json' };

// Jack (2026-12-01), replacing the 2026-11-18 bottom-third rule: "All lower third scoreboards need to be at the top left hand
// corner of the web page, so that the browser window within the app can be dragged and dropped to the bottom lower thirds
// portion ... there needs to be some padding for where the scoreboard starts." The same day the rule was extended to corner
// boards, and to every state: "wherever the highest conditional or non-conditional component is ... I want all of that to still
// fit within the main screen, plus some padding." The streamer positions the browser source in OBS, so lower thirds and corners
// are laid out 24px from the top and left of the transparent page, never anchored to the bottom, right or centre, and no pop-up
// (game/match point, timeout, serve, card, between games, event tab) may start above or left of that padding. Full-screen and
// courtside boards fill or centre on the frame and are not checked here. The server's stream-output gate
// (scripts/qa/template-transparency.mjs placementFailure) measures the same union through the real runtime.
export const TOP_LEFT_PADDING = 24;
export const TOP_LEFT_BAND = 48;
export const TOP_LEFT_PLACEMENTS = ['lower-third', 'corner'];

const boards = manifest.filter(entry => !entry.retired && TOP_LEFT_PLACEMENTS.includes(entry.placement));
const source = entry => readFileSync(new URL(`../templates/${entry.output}`, import.meta.url), 'utf8');
const styleOf = html => [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(match => match[1]).join('\n');
const rules = css => [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .map(([, selector, body]) => ({ selector: selector.trim(), body: body.replace(/\s+/g, ' ').trim() }));
const declares = (body, property) => new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`).exec(body)?.[1].trim();

test('there are active lower thirds and corners to check', () => {
  assert.ok(boards.filter(entry => entry.placement === 'lower-third').length >= 16, 'lower thirds');
  assert.ok(boards.filter(entry => entry.placement === 'corner').length >= 16, 'corners');
});

for (const entry of boards) {
  test(`${entry.output} (${entry.placement}): laid out at the top-left of the page with the shared padding`, () => {
    const all = rules(styleOf(source(entry)));
    // the page anchor: a fixed stage/board at top/left 24px, or body padding that starts 24px from the top and left
    const fixedAnchor = all.find(rule => declares(rule.body, 'position') === 'fixed'
      && ((declares(rule.body, 'top') === `${TOP_LEFT_PADDING}px` && declares(rule.body, 'left') === `${TOP_LEFT_PADDING}px`)
        || (declares(rule.body, 'inset') === '0' && /^24px 0 0 24px$/.test(declares(rule.body, 'padding') || '')
          && declares(rule.body, 'align-items') === 'flex-start' && declares(rule.body, 'justify-content') === 'flex-start')));
    const bodyAnchor = all.find(rule => /(^|,)\s*body\s*$/.test(rule.selector) && /^24px 24px( \S+)?$/.test(declares(rule.body, 'padding') || ''));
    assert.ok(fixedAnchor || bodyAnchor, 'no top-left anchor with 24px padding');
    for (const rule of all) {
      const page = declares(rule.body, 'position') === 'fixed' || /(^|,)\s*(html|body)\s*$/.test(rule.selector);
      if (!page) continue;
      // nothing anchors the board to the bottom, right or centre of the viewport
      assert.equal(declares(rule.body, 'bottom'), undefined, `${rule.selector} anchors to the bottom`);
      assert.doesNotMatch(rule.body, /translate|margin[^;:]*:\s*[^;]*auto|align-items:\s*(flex-)?end|justify-content:\s*(center|flex-end|end)|\bvh\b/,
        `${rule.selector} centres or bottom-aligns the board: ${rule.body}`);
      if (declares(rule.body, 'position') === 'fixed' && declares(rule.body, 'inset') !== '0') assert.equal(declares(rule.body, 'right'), undefined, `${rule.selector} anchors to the right`);
    }
    // a later rule must not move the anchored stage/board again (left/top other than 24px)
    for (const rule of all) if (/^\.(stage|board)$/.test(rule.selector)) for (const side of ['left', 'top']) {
      const value = declares(rule.body, side)?.replace(/\s*!important$/, '');
      if (value !== undefined && declares(rule.body, 'position') !== 'relative' && value !== `${TOP_LEFT_PADDING}px` && value !== '0') assert.fail(`${rule.selector} moves the board: ${side}: ${value}`);
    }
    // the board itself is not centred inside the page padding
    for (const rule of all) if (/^\.(osb|board)$/.test(rule.selector)) assert.doesNotMatch(rule.body, /margin:\s*0 auto|margin:\s*auto/, `${rule.selector} is centred`);
    // a pop-up above the board would start off the page: point labels and tabs drop below or overlay it
    for (const rule of all) if (/\.(pslot|ev)\b/.test(rule.selector)) assert.notEqual(declares(rule.body, 'bottom'), '100%', `${rule.selector} sits above the board`);
  });
}

// Rendered: the union of every painted element with each conditional shown in turn (opacity/display toggled on the stored
// hidden elements, which also fires the templates' own :has() rules), at 1920x1080 and at 150% zoom (1280x720 CSS pixels).
// Content clipped by an ancestor (a value parked in a 1px slot) does not paint and is not counted. Needs Playwright:
// PLAYWRIGHT_MODULE_PATH=/path/to/playwright/index.mjs.
const modulePath = process.env.PLAYWRIGHT_MODULE_PATH;
const browserOptions = { headless: true, ...(process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {}) };

function paintedUnion() {
  const visible = element => { for (let current = element; current; current = current.parentElement) { const style = getComputedStyle(current); if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return false; } return true; };
  const clear = color => !color || color === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(color);
  let union = null;
  for (const element of document.body.querySelectorAll('*')) {
    if (['STYLE', 'SCRIPT', 'TITLE', 'META', 'LINK'].includes(element.tagName) || element.closest('.osb-core-fields') || !visible(element)) continue;
    const style = getComputedStyle(element);
    const text = [...element.childNodes].some(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim()) && !clear(style.color);
    const pseudo = ['::before', '::after'].some(name => { const p = getComputedStyle(element, name); return p.content !== 'none' && p.content !== 'normal' && (!clear(p.backgroundColor) || p.backgroundImage !== 'none'); });
    const paints = text || pseudo || ['IMG', 'SVG', 'CANVAS'].includes(element.tagName.toUpperCase()) || !clear(style.backgroundColor) || style.backgroundImage !== 'none'
      || (parseFloat(style.borderTopWidth) > 0 && !clear(style.borderTopColor)) || (parseFloat(style.borderLeftWidth) > 0 && !clear(style.borderLeftColor));
    if (!paints) continue;
    let rect = element.getBoundingClientRect();
    for (let current = element.parentElement; current && current !== document.body && rect; current = current.parentElement) {
      const clip = getComputedStyle(current);
      if (clip.overflow === 'visible' && clip.clipPath === 'none') continue;
      const outer = current.getBoundingClientRect();
      const box = { left: Math.max(rect.left, outer.left), top: Math.max(rect.top, outer.top), right: Math.min(rect.right, outer.right), bottom: Math.min(rect.bottom, outer.bottom) };
      rect = box.right > box.left && box.bottom > box.top ? box : null;
    }
    if (!rect || rect.right - rect.left < 1 || rect.bottom - rect.top < 1) continue;
    if (rect.right - rect.left >= innerWidth * 0.95 && rect.bottom - rect.top >= innerHeight * 0.95) continue;
    union = union ? [Math.min(union[0], rect.left), Math.min(union[1], rect.top), Math.max(union[2], rect.right), Math.max(union[3], rect.bottom)] : [rect.left, rect.top, rect.right, rect.bottom];
  }
  return union;
}

function showEachConditional(measure) {
  const hidden = [...document.querySelectorAll('[style*="opacity:0"],[style*="opacity: 0"],[style*="display:none"],[style*="display: none"]')].filter(element => !element.closest('.osb-core-fields'));
  const boxes = [[ 'base', measure() ]];
  for (const element of hidden) {
    const stored = element.getAttribute('style');
    element.setAttribute('style', stored.replace(/opacity:\s*0(?![.\d])/, 'opacity: 1').replace(/display:\s*none/, ''));
    boxes.push([[...element.classList].slice(0, 3).join('.'), measure()]);
    element.setAttribute('style', stored);
  }
  return boxes;
}

test('lower thirds and corners keep every state inside the frame, 24px from the top-left (rendered)', { skip: !modulePath, timeout: 300_000 }, async () => {
  const { chromium } = await import(pathToFileURL(path.resolve(modulePath)).href);
  const browser = await chromium.launch(browserOptions);
  try {
    for (const [label, viewport, scale] of [['1920x1080', { width: 1920, height: 1080 }, 1], ['150% zoom', { width: 1280, height: 720 }, 1.5]]) {
      const context = await browser.newContext({ viewport, deviceScaleFactor: scale, javaScriptEnabled: true, reducedMotion: 'reduce' });
      await context.route('**/*', route => route.request().url().startsWith('data:') || route.request().url() === 'about:blank' ? route.continue() : route.abort());
      const page = await context.newPage();
      for (const entry of boards) {
        // typical names, so name-driven widths are realistic; stored documents keep empty names
        const html = source(entry).replace(/(class="[^"]*\bcombinedAName\b[^"]*"[^>]*>)(<\/)/, '$1North United$2').replace(/(class="[^"]*\bcombinedBName\b[^"]*"[^>]*>)(<\/)/, '$1South City$2');
        await page.setContent(html.replace(/<script[\s\S]*?<\/script>/gi, ''));
        await page.evaluate(() => document.getAnimations().forEach(animation => animation.cancel()));
        const boxes = await page.evaluate(`(${showEachConditional})(${paintedUnion})`);
        for (const [shown, box] of boxes) {
          if (!box) continue;
          const at = `${entry.output} ${label} with ${shown} shown: [${box.map(Math.round)}]`;
          assert.ok(box[0] >= TOP_LEFT_PADDING - 1 && box[1] >= TOP_LEFT_PADDING - 1, `starts inside the padding: ${at}`);
          assert.ok(box[0] <= TOP_LEFT_BAND + 1 && box[1] <= TOP_LEFT_BAND + 1, `starts at the top-left: ${at}`);
          assert.ok(box[2] <= viewport.width + 1 && box[3] <= viewport.height + 1, `stays inside the frame: ${at}`);
        }
      }
      await context.close();
    }
  } finally { await browser.close(); }
});
