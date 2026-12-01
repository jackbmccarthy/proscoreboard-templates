import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import manifest from '../templates/html-replications/manifest.json' with { type: 'json' };

// Jack (2026-12-01), replacing the 2026-11-18 bottom-third rule: "All lower third scoreboards need to be at the top left hand
// corner of the web page, so that the browser window within the app can be dragged and dropped to the bottom lower thirds
// portion ... there needs to be some padding for where the scoreboard starts." The streamer positions the browser source in
// OBS, so a lower third is laid out 24px from the top and left of the transparent page and is never anchored to the bottom,
// right or centre of the viewport: zooming or enlarging the source then grows the board from the top-left instead of pushing
// it off the page. The server's stream-output gate (scripts/qa/template-transparency.mjs placementFailure) measures the
// rendered box; this static check keeps the authored anchors honest without a browser.
export const LOWER_THIRD_PADDING = '24px';

const lowerThirds = manifest.filter(entry => !entry.retired && entry.placement === 'lower-third');
const styleOf = html => [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(match => match[1]).join('\n');
const rules = css => [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .map(([, selector, body]) => ({ selector: selector.trim(), body: body.replace(/\s+/g, ' ').trim() }));
const declares = (body, property) => new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`).exec(body)?.[1].trim();

test('there are active lower thirds to check', () => {
  assert.ok(lowerThirds.length >= 16, `found ${lowerThirds.length}`);
});

for (const entry of lowerThirds) {
  test(`${entry.output}: laid out at the top-left of the page with the shared padding`, () => {
    const css = styleOf(readFileSync(new URL(`../templates/${entry.output}`, import.meta.url), 'utf8'));
    const all = rules(css);
    // the page anchor: a fixed stage/board at top/left 24px, or body padding that starts 24px from the top and left
    const fixedAnchor = all.find(rule => declares(rule.body, 'position') === 'fixed'
      && ((declares(rule.body, 'top') === LOWER_THIRD_PADDING && declares(rule.body, 'left') === LOWER_THIRD_PADDING)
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
    // a transient that sits above the board would start off the page: point labels and tabs drop below or overlay it
    for (const rule of all) if (/\.(pslot|ev)\b/.test(rule.selector)) assert.notEqual(declares(rule.body, 'bottom'), '100%', `${rule.selector} sits above the board`);
  });
}
