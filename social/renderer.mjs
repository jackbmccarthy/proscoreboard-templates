// Browser-only counterpart of features/socialGraphics/socialGraphicExport.ts.
// Cover cropping, center-origin rotation, line height and alignment mirror the app.
// tournamentLogo has no sample value: previews show the layout without a logo, the way a tournament without one looks.
export const SAMPLE_VALUES = Object.freeze({ championName: 'Champion Name', winnerName: 'Winner Name', loserName: 'Runner-up', competitorA: 'Competitor A', competitorB: 'Competitor B', scoreA: '0', scoreB: '0', eventName: 'Event name', roundLabel: 'Final', dateLabel: 'Event date', statusLabel: 'Final', competitionName: 'Competition name', tournamentName: 'Tournament name', groupName: 'Group A', stageLabel: 'Group stage', runnerUpName: 'Runner-up Name', eventStatus: 'In progress' });
export const PLACEHOLDER_LABELS = Object.freeze({ groupTable: 'Live group table', bracket: 'Live bracket' });

/**
 * Where a group table or bracket of the given aspect (width / height) sits inside its layer, in layer coordinates:
 * as large as fits with its proportions kept (at most `maxScale` times its natural size when that is given), centred
 * vertically, and placed left, centre or right by the layer's align.
 */
export function fitPlaceholderRect(layer, aspect, natural, maxScale = 3) {
  const ratio = Number.isFinite(aspect) && aspect > 0 ? aspect : layer.width / layer.height;
  let width = Math.min(layer.width, layer.height * ratio), height = Math.min(layer.height, layer.width / ratio);
  if (natural && natural.width > 0 && width > natural.width * maxScale) { width = natural.width * maxScale; height = width / ratio; }
  const x = layer.align === 'left' ? 0 : layer.align === 'right' ? layer.width - width : (layer.width - width) / 2;
  return { x, y: (layer.height - height) / 2, width, height };
}
/** The small tag that marks sample content: drawn in layer coordinates (origin at the layer centre). */
export function drawPlaceholderTag(context, layer, label) {
  const fontSize = Math.max(12, Math.min(28, Math.round(Math.min(layer.width, layer.height) / 14)));
  context.save();
  context.font = `800 ${fontSize}px Arial, sans-serif`; context.textAlign = 'left'; context.textBaseline = 'middle';
  const padding = Math.round(fontSize * 0.6), width = Math.min(layer.width, context.measureText(label).width + padding * 2), height = Math.round(fontSize * 1.8);
  const x = -layer.width / 2, y = -layer.height / 2;
  context.globalAlpha *= 0.92; context.fillStyle = '#111827'; context.fillRect(x, y, width, height);
  context.fillStyle = '#facc15'; context.fillRect(x, y, Math.max(3, Math.round(fontSize / 5)), height);
  context.fillStyle = '#ffffff'; context.fillText(label, x + padding, y + height / 2, width - padding * 1.5);
  context.restore();
}
/** A neutral sketch for hosts without the graphics engine: a dashed frame with table rows or bracket lines. */
function drawPlaceholderSketch(context, layer) {
  const left = -layer.width / 2, top = -layer.height / 2;
  context.save();
  context.fillStyle = 'rgba(148,163,184,0.18)'; context.fillRect(left, top, layer.width, layer.height);
  context.strokeStyle = 'rgba(148,163,184,0.9)'; context.lineWidth = 2; context.setLineDash([10, 6]);
  context.strokeRect(left + 1, top + 1, layer.width - 2, layer.height - 2); context.setLineDash([]);
  context.fillStyle = 'rgba(148,163,184,0.55)';
  if (layer.type === 'groupTable') {
    const rows = 4, rowHeight = layer.height / (rows + 2);
    for (let row = 0; row < rows; row++) context.fillRect(left + layer.width * 0.1, top + rowHeight * (row + 1.25), layer.width * 0.8, rowHeight * 0.6);
  } else {
    const columns = 3, width = layer.width / (columns * 2);
    for (let column = 0; column < columns; column++) {
      const count = 2 ** (columns - column - 1), step = layer.height / count;
      for (let index = 0; index < count; index++) context.fillRect(left + width * (column * 2 + 0.5), top + step * (index + 0.35), width, step * 0.3);
    }
  }
  context.restore();
}

export function safeImageSource(source) {
  if (typeof source !== 'string' || source.length > 2_000_064) return false;
  const match = /^data:image\/(png|jpeg|webp);base64,((?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?)$/.exec(source);
  if (!match || !match[2]) return false;
  try {
    const bytes = atob(match[2]);
    if (btoa(bytes) !== match[2]) return false;
    if (match[1] === 'png') return bytes.startsWith('\x89PNG\r\n\x1a\n');
    if (match[1] === 'jpeg') return bytes.startsWith('\xff\xd8\xff');
    return bytes.startsWith('RIFF') && bytes.slice(8, 12) === 'WEBP';
  } catch { return false; }
}
async function loadImage(source) {
  if (!safeImageSource(source)) throw new Error('Only embedded PNG, JPEG or WebP images can be rendered.');
  const image = new Image();
  await new Promise((resolve, reject) => {
    image.onload = resolve; image.onerror = () => reject(new Error('An imported image could not be rendered.')); image.src = source;
  });
  if (image.naturalWidth * image.naturalHeight > 32_000_000) throw new Error('Imported image exceeds 32 megapixels.');
  return image;
}
/**
 * A logo drawn whole inside its layer at its own pixel size (Jack, 2026-12-22: "if a logo is present, use the original
 * pixel height width"): never upscaled, scaled down only to fit (contained, aspect kept), centred vertically and placed
 * left, centre or right by the layer's align.
 */
function drawContainImage(context, image, layer) {
  if (!(image?.naturalWidth > 0 && image?.naturalHeight > 0 && layer?.width > 0 && layer?.height > 0)) return;
  const scale = Math.min(1, layer.width / image.naturalWidth, layer.height / image.naturalHeight);
  const width = image.naturalWidth * scale, height = image.naturalHeight * scale;
  const x = layer.align === 'left' ? -layer.width / 2 : layer.align === 'right' ? layer.width / 2 - width : -width / 2;
  context.drawImage(image, x, -height / 2, width, height);
}
/** Logo image components (the tournament logo) are contained, never cropped. */
export const LOGO_COMPONENTS = Object.freeze(['tournamentLogo']);
/**
 * The picture an image layer shows: its own embedded image, or for an image component (a flag, the tournament logo)
 * the embedded image passed in `values` under the component's key. Missing or unsafe values give '' and the layer
 * draws nothing, so a template without a tournament logo stays clean.
 */
export function imageLayerSource(layer, values = {}) {
  if (layer.src) return layer.src;
  const value = layer.component ? values[layer.component] : '';
  return typeof value === 'string' && safeImageSource(value) ? value : '';
}
function drawCoverImage(context, image, x, y, width, height) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const sw = width / scale; const sh = height / scale;
  context.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) / 2, sw, sh, x, y, width, height);
}
export function getWrappedLines(context, value, maxWidth) {
  const lines = [];
  for (const paragraph of String(value).split('\n')) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (!words.length) { lines.push(''); continue; }
    let current = words[0];
    for (const word of words.slice(1)) {
      const candidate = `${current} ${word}`;
      if (context.measureText(candidate).width <= maxWidth) current = candidate;
      else { lines.push(current); current = word; }
    }
    lines.push(current);
  }
  return lines;
}
/** Text fitting bounds, shared with the application's server raster (server/socialPublishing/render.ts). */
export const TEXT_SHRINK_FLOOR = 0.6;
export const TEXT_MIN_SQUEEZE = 0.75;
/**
 * The lines and font size a text layer is drawn with (2026-12-22, matching the server raster). Words and explicit
 * newlines wrap to the layer's width; many lines shrink to the layer's height; a line still wider than the layer (a long
 * hyphenated surname) shrinks the font down to a floor (60% of the design size, never under 12), is then squeezed when
 * drawn (to 75% at most), and only past that is cut with an ellipsis. A box holding too few lines shrinks to the floor
 * before dropping a line; past that, the last line shown ends with an ellipsis. `measure(value, fontSize)` gives a
 * line's drawn width, letter spacing included.
 */
export function fitTextLines(layer, text, measure) {
  let fontSize = layer.fontSize;
  const wrap = () => {
    const lines = [];
    for (const paragraph of String(text).split('\n')) {
      const words = paragraph.split(/\s+/).filter(Boolean);
      if (!words.length) { lines.push(''); continue; }
      let current = words[0];
      for (const word of words.slice(1)) { const candidate = `${current} ${word}`; if (measure(candidate, fontSize) <= layer.width) current = candidate; else { lines.push(current); current = word; } }
      lines.push(current);
    }
    return lines;
  };
  let lines = wrap();
  if (lines.length > 1 && layer.height >= layer.fontSize * 1.5) { fontSize = Math.min(layer.fontSize, layer.height / (lines.length * 1.08)); lines = wrap(); }
  const floor = Math.max(12, Math.round(layer.fontSize * TEXT_SHRINK_FLOOR));
  for (let attempt = 0; attempt < 4; attempt++) {
    const widest = Math.max(0, ...lines.map((line) => measure(line, fontSize)));
    if (widest <= layer.width || fontSize <= floor) break;
    fontSize = Math.max(floor, Math.floor(fontSize * layer.width / widest));
    lines = wrap();
  }
  for (let attempt = 0; attempt < 4 && lines.length > Math.max(1, Math.floor(layer.height / (fontSize * 1.08))) && fontSize > floor; attempt++) {
    fontSize = Math.max(floor, Math.floor(layer.height / (lines.length * 1.08)));
    lines = wrap();
  }
  const visible = Math.max(1, Math.floor(layer.height / (fontSize * 1.08)));
  if (lines.length > visible) lines = [...lines.slice(0, visible - 1), `${lines.slice(visible - 1).join(' ')}\u0000`];
  const limit = layer.width / TEXT_MIN_SQUEEZE;
  lines = lines.map((raw) => {
    const overflowing = raw.endsWith('\u0000'), line = overflowing ? raw.slice(0, -1) : raw;
    if (!overflowing && measure(line, fontSize) <= limit) return line;
    if (overflowing && measure(`${line}…`, fontSize) <= limit) return `${line}…`;
    if (measure(line, fontSize) <= limit) return line;
    const characters = [...line];
    let kept = characters.length;
    while (kept > 1 && measure(`${characters.slice(0, kept).join('').trimEnd()}…`, fontSize) > limit) kept--;
    return `${characters.slice(0, kept).join('').trimEnd()}…`;
  });
  return { fontSize, lines };
}
function drawTextLayer(context, layer, value) {
  context.beginPath(); context.rect(-layer.width / 2, -layer.height / 2, layer.width, layer.height); context.clip();
  context.fillStyle = layer.color;
  context.textAlign = layer.align; context.textBaseline = 'top';
  const font = (size) => `${layer.fontWeight} ${size}px ${layer.fontFamily}`;
  const measure = (line, size) => {
    context.font = font(size);
    const characters = [...line];
    if (layer.letterSpacing <= 0) return context.measureText(line).width;
    return characters.reduce((sum, c) => sum + context.measureText(c).width, 0) + layer.letterSpacing * Math.max(0, characters.length - 1);
  };
  const { fontSize, lines } = fitTextLines(layer, value, measure);
  context.font = font(fontSize);
  const x = layer.align === 'center' ? 0 : layer.align === 'right' ? layer.width / 2 : -layer.width / 2;
  const lineHeight = fontSize * 1.08;
  lines.forEach((line, index) => {
    const y = -layer.height / 2 + index * lineHeight;
    // What is still wider than the layer (at most 1 / TEXT_MIN_SQUEEZE) is squeezed to fit.
    if (layer.letterSpacing <= 0) { context.fillText(line, x, y, layer.width); return; }
    const characters = [...line]; const widths = characters.map((c) => context.measureText(c).width);
    const lineWidth = widths.reduce((sum, width) => sum + width, 0) + layer.letterSpacing * Math.max(0, characters.length - 1);
    // Retain tracking while fitting unbreakable names inside the authored rectangle.
    const scale = Math.min(1, layer.width / Math.max(1, lineWidth));
    context.save(); context.scale(scale, 1); context.textAlign = 'left';
    let cx = layer.align === 'center' ? -lineWidth / 2 : layer.align === 'right' ? layer.width / (2 * scale) - lineWidth : -layer.width / (2 * scale);
    characters.forEach((c, i) => { context.fillText(c, cx, y); cx += widths[i] + layer.letterSpacing; });
    context.restore();
  });
}
export function hitTestLayer(layer, x, y) {
  const radians = -layer.rotation * Math.PI / 180;
  const dx = x - layer.x - layer.width / 2; const dy = y - layer.y - layer.height / 2;
  return Math.abs(dx * Math.cos(radians) - dy * Math.sin(radians)) <= layer.width / 2 && Math.abs(dx * Math.sin(radians) + dy * Math.cos(radians)) <= layer.height / 2;
}
/**
 * Renders a template to a canvas. Group table and bracket layers are drawn by `options.drawPlaceholder(context, layer)`
 * when given (the app draws them with its graphics engine): it returns 'live' for real data, 'sample' for sample data,
 * or false to fall back to a neutral sketch. Anything but 'live' carries the placeholder tag.
 */
export async function renderSocialGraphic(template, values = {}, options = {}) {
  if (!Number.isFinite(template.width) || !Number.isFinite(template.height) || template.width <= 0 || template.height <= 0 || template.width * template.height > 32_000_000) throw new Error('Invalid canvas dimensions.');
  const canvas = document.createElement('canvas'); canvas.width = template.width; canvas.height = template.height;
  const context = canvas.getContext('2d'); if (!context) throw new Error('Canvas rendering is unavailable.');
  context.fillStyle = template.backgroundColor; context.fillRect(0, 0, canvas.width, canvas.height);
  if (template.backgroundImage) drawCoverImage(context, await loadImage(template.backgroundImage), 0, 0, canvas.width, canvas.height);
  for (const layer of template.layers) {
    const source = layer.type === 'image' ? imageLayerSource(layer, values) : '';
    if (layer.type === 'image' && !source) continue;
    context.save(); context.globalAlpha = layer.opacity;
    context.translate(layer.x + layer.width / 2, layer.y + layer.height / 2); context.rotate(layer.rotation * Math.PI / 180);
    try {
      if (layer.type === 'shape') { context.fillStyle = layer.fill; context.fillRect(-layer.width / 2, -layer.height / 2, layer.width, layer.height); }
      else if (layer.type === 'image' && LOGO_COMPONENTS.includes(layer.component)) drawContainImage(context, await loadImage(source), layer);
      else if (layer.type === 'image') drawCoverImage(context, await loadImage(source), -layer.width / 2, -layer.height / 2, layer.width, layer.height);
      else if (layer.type === 'groupTable' || layer.type === 'bracket') {
        const drawn = options.drawPlaceholder ? await options.drawPlaceholder(context, layer) : false;
        if (!drawn) drawPlaceholderSketch(context, layer);
        if (drawn !== 'live') drawPlaceholderTag(context, layer, options.placeholderLabels?.[layer.type] || PLACEHOLDER_LABELS[layer.type]);
      }
      else drawTextLayer(context, layer, layer.type === 'boundText' ? String(values[layer.field] ?? '') : layer.text || '');
    } finally { context.restore(); }
  }
  return canvas;
}
