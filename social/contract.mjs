// Public, browser-safe subset of the application's social graphics model.
// Import-free: the lists below mirror the application's shared/playerLists/nameFormat.ts and
// shared/socialGraphics/components.ts so this file runs unchanged in the browser, the studio and Node.
const PLAYER_NAME_CASES = Object.freeze(['asEntered', 'upper', 'capitalized']);
const SOCIAL_NAME_FIELDS = Object.freeze(['competitorA', 'competitorB', 'winnerName', 'loserName', 'championName']);
const SOCIAL_NAME_SUBJECTS = Object.freeze(['side', 'player', 'partner']);
const SOCIAL_NAME_FORMATS = Object.freeze(['full', 'lastFirst', 'lastCommaFirst', 'firstName', 'lastName', 'firstInitialLastName',
  'firstNameLastInitial', 'lastNameFirstInitial', 'lastCommaFirstInitial', 'initials']);
const range = (count) => Array.from({ length: count }, (_, index) => index + 1);
const SOCIAL_COMPONENT_GROUPS = Object.freeze([
  ['text', ['AScore', 'BScore', 'currentAMatchScore', 'currentBMatchScore', 'currentAGameScore', 'currentBGameScore',
    'setsWonA', 'setsWonB', 'totalAScore', 'totalBScore', 'periodHistoryA', 'periodHistoryB', 'shootoutAScore', 'shootoutBScore']],
  ['text', range(9).flatMap((game) => [`game${game}AScore`, `game${game}BScore`])],
  ['indicator', ['isComplete', 'isAWinner', 'isBWinner', 'isDecidedOnPenalties', ...range(9).flatMap((game) => [`isGame${game}AWon`, `isGame${game}BWon`])]],
  ['indicator', ['isACurrentlyServing', 'isBCurrentlyServing']],
  ['text', ['timeoutsUsedA', 'timeoutsUsedB', 'timeoutsRemainingA', 'timeoutsRemainingB', 'timeoutAllowance']],
  ['indicator', ['isATimeOutUsed', 'isBTimeOutUsed', 'isASingleTimeoutUsed', 'isBSingleTimeoutUsed', 'hasTimeoutAllowance',
    ...range(5).map((slot) => `isTimeoutSlot${slot}`), ...range(5).flatMap((slot) => [`isATimeoutSlot${slot}Used`, `isBTimeoutSlot${slot}Used`])]],
  ['text', ['teamAName', 'teamBName']],
  ['image', ['countryA', 'countryB']],
  ['text', ['ratingA', 'ratingA2', 'ratingB', 'ratingB2', 'rankingA', 'rankingA2', 'rankingB', 'rankingB2',
    'playerANumber', 'playerA2Number', 'playerBNumber', 'playerB2Number']],
  ['text', ['courtName', 'matchFormatLabel', 'currentGame', 'periodLabel']],
  ['text', ['teamFoulsA', 'teamFoulsB', 'yellowCardsA', 'yellowCardsB', 'redCardsA', 'redCardsB', 'hitsA', 'hitsB', 'errorsA', 'errorsB']],
  ['indicator', ['isAYellowCarded', 'isBYellowCarded', 'isARedCarded', 'isBRedCarded']],
  // 2026-12-21 (event templates): the tournament's logo fills an image layer, drawn whole (contained, never cropped);
  // without a logo the layer draws nothing.
  ['image', ['tournamentLogo']]
]);
const componentKeys = (kind) => Object.freeze(SOCIAL_COMPONENT_GROUPS.filter(([groupKind]) => groupKind === kind).flatMap(([, keys]) => keys));
const SOCIAL_TEXT_COMPONENTS = componentKeys('text');
const SOCIAL_INDICATOR_COMPONENTS = componentKeys('indicator');
export const SOCIAL_IMAGE_COMPONENTS = componentKeys('image');
/** Image components that are logos: drawn contained inside the layer rather than cover-cropped. */
export const SOCIAL_LOGO_COMPONENTS = Object.freeze(['tournamentLogo']);
export const SOCIAL_TEMPLATE_SCHEMA_VERSION = 1;
export const SOCIAL_PRESETS = Object.freeze(Object.fromEntries([
  ['instagramSquare', 1080, 1080, '1:1', 'Square post', 'Instagram'],
  ['instagramPortrait', 1080, 1350, '4:5', 'Portrait post', 'Instagram'],
  ['instagramStory', 1080, 1920, '9:16', 'Story / Reel', 'Instagram'],
  ['tiktokVertical', 1080, 1920, '9:16', 'Vertical post', 'TikTok'],
  ['facebookLandscape', 1200, 630, '1.91:1', 'Feed post', 'Facebook'],
  ['facebookCover', 1640, 630, '2.63:1', 'Page cover', 'Facebook'],
  ['xLandscape', 1600, 900, '16:9', 'Landscape post', 'X'],
  ['linkedinLandscape', 1200, 627, '1.91:1', 'Landscape post', 'LinkedIn'],
  ['youtubeThumbnail', 1280, 720, '16:9', 'Thumbnail', 'YouTube'],
  ['pinterestPin', 1000, 1500, '2:3', 'Standard Pin', 'Pinterest'],
  ['square', 1080, 1080, '1:1', 'Square', 'Universal'],
  ['portrait', 1080, 1350, '4:5', 'Portrait', 'Universal'],
  ['story', 1080, 1920, '9:16', 'Vertical', 'Universal'],
  ['landscape', 1200, 628, '1.91:1', 'Landscape', 'Universal']
].map(([key, width, height, aspectRatio, label, platform]) => [key, Object.freeze({ aspectRatio, height, label, platform, width })])));

export const SOCIAL_FIELDS = Object.freeze([
  ['Champion', 'championName'], ['Winner', 'winnerName'], ['Loser', 'loserName'],
  ['Competitor A', 'competitorA'], ['Competitor B', 'competitorB'],
  ['Score A', 'scoreA'], ['Score B', 'scoreB'], ['Event', 'eventName'],
  ['Round', 'roundLabel'], ['Date', 'dateLabel'], ['Status', 'statusLabel'],
  ['Competition', 'competitionName'], ['Tournament', 'tournamentName'], ['Group', 'groupName'], ['Stage', 'stageLabel'],
  ['Runner-up', 'runnerUpName'], ['Event status', 'eventStatus']
].map(([label, value]) => Object.freeze({ label, value })));

export const SOCIAL_FONTS = Object.freeze([
  'Arial, sans-serif', 'Georgia, serif', 'Impact, sans-serif',
  'Trebuchet MS, sans-serif', 'Verdana, sans-serif'
]);
export const MAX_IMAGE_DATA_URL_LENGTH = 2_000_064;
// What a template is about. Match templates (the default when absent) bind one match; competition and tournament
// templates may hold live group-table and bracket placeholders, drawn from the competition the graphic is made for.
export const SOCIAL_TEMPLATE_SCOPES = Object.freeze(['match', 'competition', 'tournament']);
export const SOCIAL_PLACEHOLDER_TYPES = Object.freeze(['groupTable', 'bracket']);
export const SOCIAL_STYLE_SOURCES = Object.freeze(['competition', 'default']);
export const MAX_BRACKET_ROUNDS = 6;
export const MAX_GROUP_POSITION = 64;
export const MAX_PLACEHOLDER_LAYERS = 4;
const fields = new Set(SOCIAL_FIELDS.map(({ value }) => value));
const templateKeys = ['backgroundColor', 'backgroundImage', 'createdOn', 'height', 'id', 'layers', 'name', 'preset', 'scope', 'updatedOn', 'width'];
// 2026-12-10 (scoreboard components in social): component, visibleWhen and the name options of bound name layers.
const layerKeys = ['align', 'bracketRounds', 'color', 'component', 'field', 'fill', 'fontFamily', 'fontSize', 'fontWeight', 'groupSelection', 'height', 'id', 'letterSpacing', 'nameFirstCase', 'nameFormat', 'nameLastCase', 'nameSubject', 'opacity', 'rotation', 'src', 'styleSource', 'text', 'type', 'visibleWhen', 'width', 'x', 'y'];
const nameKeys = ['nameSubject', 'nameFormat', 'nameFirstCase', 'nameLastCase'];
const isText = (value, max) => typeof value === 'string' && value.length > 0 && value.length <= max && value.trim() === value && !/[\u0000-\u001f\u007f]/.test(value);
const safeID = (value) => isText(value, 160) && !/[.#$[\]/\\]/.test(value) && !['__proto__', 'constructor', 'prototype'].includes(value);
const isColor = (value) => typeof value === 'string' && /^#[0-9a-f]{6}$/.test(value);
const isTimestamp = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;

function record(value, keys, label, errors) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || ![Object.prototype, null].includes(Object.getPrototypeOf(value))) {
    errors.push(`${label} must be a plain object.`);
    return false;
  }
  for (const key of Reflect.ownKeys(value)) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (typeof key !== 'string' || !keys.includes(key) || !descriptor.enumerable || !Object.hasOwn(descriptor, 'value')) {
      errors.push(`${label} has an unsupported key or property: ${String(key)}.`);
      return false;
    }
  }
  return true;
}

function imageSource(value) {
  if (value === '') return true;
  if (typeof value !== 'string' || value.length > MAX_IMAGE_DATA_URL_LENGTH) return false;
  const match = /^data:image\/(png|jpeg|webp);base64,((?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?)$/.exec(value);
  if (!match || !match[2]) return false;
  try {
    const bytes = atob(match[2]);
    if (btoa(bytes) !== match[2]) return false;
    if (match[1] === 'png') return bytes.startsWith('\x89PNG\r\n\x1a\n');
    if (match[1] === 'jpeg') return bytes.startsWith('\xff\xd8\xff');
    return bytes.startsWith('RIFF') && bytes.slice(8, 12) === 'WEBP';
  } catch { return false; }
}

export function inspectSocialTemplate(value) {
  const errors = [], warnings = [], usedFields = new Set();
  const result = () => ({ errors, warnings, fields: [...usedFields] });
  if (!record(value, templateKeys, 'Template', errors)) return result();
  const check = (condition, message) => { if (!condition) errors.push(message); };
  check(safeID(value.id), 'Template id must be a safe ID of at most 160 characters.');
  check(isText(value.name, 100), 'Template name must be trimmed text of 1-100 characters.');
  check(isColor(value.backgroundColor), 'backgroundColor must be a lowercase six-digit hex color.');
  check(isTimestamp(value.createdOn), 'createdOn must be an ISO UTC timestamp.');
  check(isTimestamp(value.updatedOn), 'updatedOn must be an ISO UTC timestamp.');
  if (Object.hasOwn(value, 'scope')) check(SOCIAL_TEMPLATE_SCOPES.includes(value.scope), 'scope must be match, competition or tournament.');
  const placeholdersAllowed = value.scope === 'competition' || value.scope === 'tournament';
  if (Object.hasOwn(value, 'backgroundImage')) check(imageSource(value.backgroundImage), 'backgroundImage must be empty or a bounded PNG/JPEG/WebP base64 image.');
  const preset = typeof value.preset === 'string' && Object.hasOwn(SOCIAL_PRESETS, value.preset) ? SOCIAL_PRESETS[value.preset] : null;
  check(Boolean(preset), 'Unknown preset.');
  check(Boolean(preset) && value.width === preset.width && value.height === preset.height, 'Canvas dimensions must exactly match the preset.');
  if (!Array.isArray(value.layers) || value.layers.length > 40) {
    errors.push('layers must be an array with at most 40 layers.');
    return result();
  }
  if (Object.keys(value.layers).length !== value.layers.length || Reflect.ownKeys(value.layers).length !== value.layers.length + 1
    || Array.from({ length: value.layers.length }, (_, index) => Object.getOwnPropertyDescriptor(value.layers, String(index)))
      .some((descriptor) => !descriptor || !Object.hasOwn(descriptor, 'value') || !descriptor.enumerable)) {
    errors.push('layers must be a dense array of ordinary JSON values.');
    return result();
  }
  if (!value.layers.length) warnings.push('Template has no layers.');
  const ids = new Set();
  let placeholders = 0;
  value.layers.forEach((layer, index) => {
    const label = `Layer ${index + 1}`;
    if (!record(layer, layerKeys, label, errors)) return;
    const test = (condition, message) => check(condition, `${label}: ${message}`);
    const number = (key, min, max, integer = true) => test(typeof layer[key] === 'number' && Number.isFinite(layer[key]) && (!integer || Number.isInteger(layer[key])) && layer[key] >= min && layer[key] <= max, `${key} must be ${integer ? 'an integer' : 'a number'} between ${min} and ${max}.`);
    test(safeID(layer.id), 'invalid id.');
    test(!ids.has(layer.id), 'duplicate id.');
    ids.add(layer.id);
    test(['boundText', 'image', 'shape', 'text', ...SOCIAL_PLACEHOLDER_TYPES].includes(layer.type), 'invalid type.');
    test(['left', 'center', 'right'].includes(layer.align), 'invalid alignment.');
    test(['400', '600', '700', '800', '900'].includes(layer.fontWeight), 'invalid fontWeight.');
    test(SOCIAL_FONTS.includes(layer.fontFamily), 'unsupported fontFamily.');
    test(isColor(layer.color) && isColor(layer.fill), 'color and fill must be lowercase six-digit hex colors.');
    number('width', 16, preset?.width ?? 0);
    number('height', 16, preset?.height ?? 0);
    number('x', 0, (preset?.width ?? 0) - layer.width);
    number('y', 0, (preset?.height ?? 0) - layer.height);
    number('fontSize', 12, 240);
    number('letterSpacing', 0, 24);
    number('rotation', -180, 180);
    number('opacity', 0.05, 1, false);
    if (layer.type === 'boundText' && Object.hasOwn(layer, 'component')) {
      test(!Object.hasOwn(layer, 'field'), 'a boundText layer binds a field or a component, not both.');
      test(SOCIAL_TEXT_COMPONENTS.includes(layer.component), 'component must be a supported scoreboard text component.');
      if (SOCIAL_TEXT_COMPONENTS.includes(layer.component)) usedFields.add(layer.component);
    } else if (layer.type === 'boundText') {
      test(fields.has(layer.field), 'boundText requires a supported field.');
      if (fields.has(layer.field)) usedFields.add(layer.field);
    } else test(!Object.hasOwn(layer, 'field'), 'field is only allowed on boundText.');
    if (layer.type === 'image' && Object.hasOwn(layer, 'component')) {
      test(SOCIAL_IMAGE_COMPONENTS.includes(layer.component), 'component must be a supported image component (a country flag or the tournament logo).');
      if (SOCIAL_IMAGE_COMPONENTS.includes(layer.component)) usedFields.add(layer.component);
    } else if (layer.type !== 'boundText') test(!Object.hasOwn(layer, 'component'), 'component is only allowed on boundText and image layers.');
    if (nameKeys.some(key => Object.hasOwn(layer, key))) {
      test(layer.type === 'boundText' && SOCIAL_NAME_FIELDS.includes(layer.field), 'name options are only allowed on boundText layers bound to a name field.');
      test(SOCIAL_NAME_FORMATS.includes(layer.nameFormat), 'nameFormat must be one of the Player name formats.');
      if (Object.hasOwn(layer, 'nameSubject')) test(SOCIAL_NAME_SUBJECTS.includes(layer.nameSubject), 'nameSubject must be side, player or partner.');
      for (const key of ['nameFirstCase', 'nameLastCase']) if (Object.hasOwn(layer, key)) test(PLAYER_NAME_CASES.includes(layer[key]), `${key} must be asEntered, upper or capitalized.`);
    }
    if (Object.hasOwn(layer, 'visibleWhen')) {
      test(!SOCIAL_PLACEHOLDER_TYPES.includes(layer.type), 'visibleWhen is not allowed on group table and bracket layers.');
      test(SOCIAL_INDICATOR_COMPONENTS.includes(layer.visibleWhen), 'visibleWhen must be a supported scoreboard indicator.');
      if (SOCIAL_INDICATOR_COMPONENTS.includes(layer.visibleWhen)) usedFields.add(layer.visibleWhen);
    }
    if (layer.type === 'text') test(isText(layer.text, 500), 'text must be trimmed text of 1-500 characters.');
    else test(!Object.hasOwn(layer, 'text'), 'text is only allowed on text layers; use a field for live values.');
    if (layer.type === 'image') {
      test(imageSource(layer.src), 'src must be empty or a bounded PNG/JPEG/WebP base64 image.');
      if (layer.src === '' && !Object.hasOwn(layer, 'component')) warnings.push(`${label}: empty image placeholder.`);
    } else test(!Object.hasOwn(layer, 'src'), 'src is only allowed on image layers.');
    if (SOCIAL_PLACEHOLDER_TYPES.includes(layer.type)) {
      placeholders++;
      test(placeholdersAllowed, 'group table and bracket placeholders need a competition or tournament scope.');
      test(SOCIAL_STYLE_SOURCES.includes(layer.styleSource), 'styleSource must be competition or default.');
    } else test(!Object.hasOwn(layer, 'styleSource'), 'styleSource is only allowed on group table and bracket layers.');
    if (layer.type === 'groupTable') test(layer.groupSelection === 'all' || layer.groupSelection === 'featured'
      || Number.isInteger(layer.groupSelection) && layer.groupSelection >= 1 && layer.groupSelection <= MAX_GROUP_POSITION,
    `groupSelection must be all, featured or a group position from 1 to ${MAX_GROUP_POSITION}.`);
    else test(!Object.hasOwn(layer, 'groupSelection'), 'groupSelection is only allowed on group table layers.');
    if (layer.type === 'bracket') test(layer.bracketRounds === 'all' || layer.bracketRounds === 'current'
      || Number.isInteger(layer.bracketRounds) && layer.bracketRounds >= 1 && layer.bracketRounds <= MAX_BRACKET_ROUNDS,
    `bracketRounds must be all, current or the last 1 to ${MAX_BRACKET_ROUNDS} rounds.`);
    else test(!Object.hasOwn(layer, 'bracketRounds'), 'bracketRounds is only allowed on bracket layers.');
  });
  if (placeholders > MAX_PLACEHOLDER_LAYERS) errors.push(`A template may hold at most ${MAX_PLACEHOLDER_LAYERS} group table and bracket placeholders.`);
  if (!usedFields.size && !placeholders) warnings.push('Template has no live field bindings.');
  if (!errors.length && JSON.stringify(value).length > 4_000_000) errors.push('Template exceeds the 4,000,000-character save limit.');
  return result();
}

export function validateSocialTemplate(value) {
  const { errors } = inspectSocialTemplate(value);
  if (errors.length) throw new Error(`Invalid social template: ${errors.join(' ')}`);
  return value;
}
