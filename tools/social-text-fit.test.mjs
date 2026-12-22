import assert from 'node:assert/strict';
import test from 'node:test';
import { TEXT_MIN_SQUEEZE, TEXT_SHRINK_FLOOR, fitTextLines, renderSocialGraphic } from '../social/renderer.mjs';

// A fixed-width measure: 0.6 em a character (the server's fitting test uses the same one).
const measure = (value, size) => [...value].length * size * 0.6;

test('text fitting shrinks to a floor, squeezes at most to 75%, and only then cuts with an ellipsis', () => {
  assert.equal(TEXT_SHRINK_FLOOR, 0.6);
  assert.equal(TEXT_MIN_SQUEEZE, 0.75);
  const layer = { fontSize: 100, width: 900, height: 260 };
  const fit = fitTextLines(layer, 'Alexandra Konstantinopoulou-Smythe', measure);
  assert.deepEqual(fit.lines, ['Alexandra', 'Konstantinopoulou-Smythe'], 'nothing is cut');
  assert.ok(fit.fontSize < 100 && fit.fontSize >= 60, `the font shrank, not below the floor (${fit.fontSize})`);
  assert.ok(measure(fit.lines[1], fit.fontSize) <= layer.width / TEXT_MIN_SQUEEZE);
  const narrow = fitTextLines({ fontSize: 100, width: 300, height: 260 }, 'Konstantinopoulou-Smythe', measure);
  assert.equal(narrow.fontSize, Math.round(100 * TEXT_SHRINK_FLOOR), 'at the floor');
  assert.match(narrow.lines[0], /^Konstantin.*…$/, 'past the squeeze it is cut, with an ellipsis');
  assert.ok(measure(narrow.lines[0], narrow.fontSize) <= 300 / TEXT_MIN_SQUEEZE);
  assert.deepEqual(fitTextLines({ fontSize: 48, width: 900, height: 100 }, 'Lee Chen', measure), { fontSize: 48, lines: ['Lee Chen'] }, 'text that fits is untouched');
  // A one-line box whose name wrapped shrinks until it is one line again, instead of dropping a line.
  const oneLine = fitTextLines({ fontSize: 60, width: 1000, height: 70 }, 'Alexandra Konstantinopoulou-Smythe', measure);
  assert.deepEqual(oneLine.lines, ['Alexandra Konstantinopoulou-Smythe']);
  assert.ok(oneLine.fontSize >= 36 && oneLine.fontSize < 60);
  // Past the floor the last line that shows ends in an ellipsis for what is left out.
  const tooMany = fitTextLines({ fontSize: 60, width: 400, height: 70 }, 'One two three four five six seven eight', measure);
  assert.equal(tooMany.lines.length, 1);
  assert.match(tooMany.lines[0], /^One two .*…$/);
  // The floor is never under 12.
  assert.equal(fitTextLines({ fontSize: 14, width: 40, height: 20 }, 'Konstantinopoulou', measure).fontSize, 12);
  // Explicit newlines still break lines.
  assert.deepEqual(fitTextLines({ fontSize: 20, width: 400, height: 100 }, 'A\nB', measure).lines, ['A', 'B']);
});

test('the renderer draws fitted lines at the fitted size', async () => {
  const drawn = [];
  const context = {
    font: '', fillStyle: '', textAlign: 'left', textBaseline: 'top', globalAlpha: 1,
    measureText(value) { return { width: measure(value, Number(/(\d+(?:\.\d+)?)px/.exec(this.font)[1])) }; },
    fillText(value, x, y) { drawn.push({ value, font: this.font, y }); },
    fillRect() {}, save() {}, restore() {}, translate() {}, rotate() {}, scale() {}, beginPath() {}, rect() {}, clip() {}
  };
  const previous = globalThis.document;
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => context }) };
  try {
    const layer = { id: 'name', type: 'text', text: 'Alexandra Konstantinopoulou-Smythe', align: 'left', color: '#ffffff', fill: '#ffffff', fontFamily: 'Arial, sans-serif',
      fontSize: 60, fontWeight: '900', letterSpacing: 0, opacity: 1, rotation: 0, x: 0, y: 0, width: 1000, height: 70 };
    await renderSocialGraphic({ width: 1080, height: 1080, backgroundColor: '#000000', layers: [layer] });
    assert.equal(drawn.length, 1, 'one line, not two with the second dropped');
    assert.equal(drawn[0].value, 'Alexandra Konstantinopoulou-Smythe');
    assert.ok(Number(/(\d+)px/.exec(drawn[0].font)[1]) < 60);
  } finally { globalThis.document = previous; }
});

test('a tournament logo draws at its own pixel size, contained when larger, never upscaled', async () => {
  const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aC1sAAAAASUVORK5CYII=';
  const draws = [];
  const context = { font: '', fillStyle: '', globalAlpha: 1, fillRect() {}, save() {}, restore() {}, translate() {}, rotate() {}, scale() {},
    drawImage(image, ...args) { if (args.length === 4) draws.push(args); } };
  const previous = { document: globalThis.document, Image: globalThis.Image };
  let natural = [0, 0];
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => context }) };
  globalThis.Image = class { constructor() { [this.naturalWidth, this.naturalHeight] = natural; } set src(value) { queueMicrotask(() => this.onload()); } };
  const draw = async (size, align = 'center') => {
    natural = size; draws.length = 0;
    const layer = { id: 'logo', type: 'image', component: 'tournamentLogo', src: '', align, color: '#ffffff', fill: '#ffffff', fontFamily: 'Arial, sans-serif',
      fontSize: 48, fontWeight: '800', letterSpacing: 0, opacity: 1, rotation: 0, x: 0, y: 0, width: 220, height: 220 };
    await renderSocialGraphic({ width: 1080, height: 1080, backgroundColor: '#000000', layers: [layer] }, { tournamentLogo: png });
    return draws[0];
  };
  try {
    assert.deepEqual(await draw([64, 64]), [-32, -32, 64, 64], 'a small logo keeps its 64 x 64 pixels, centred');
    assert.deepEqual(await draw([880, 440]), [-110, -55, 220, 110], 'a large wide logo is contained with its 2:1 aspect');
    assert.deepEqual(await draw([400, 1000]), [-44, -110, 88, 220], 'a tall logo is contained to the box height');
    assert.deepEqual(await draw([100, 40], 'left'), [-110, -20, 100, 40], 'left aligned at its own size');
    assert.deepEqual(await draw([100, 40], 'right'), [10, -20, 100, 40], 'right aligned at its own size');
    assert.equal(await draw([0, 0]), undefined, 'a zero-size image draws nothing and does not throw');
    assert.equal(await draw([0, 50]), undefined, 'a zero-width image draws nothing');
    assert.equal(await draw([undefined, null]), undefined, 'an image with no reported size draws nothing and does not throw');
  } finally { Object.assign(globalThis, previous); }
});
