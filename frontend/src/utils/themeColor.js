export const DEFAULT_PRIMARY_COLOR = '#0369A1';
export const PRIMARY_COLOR_STORAGE_KEY = 'jb_primary_color';

export const DEFAULT_BACKGROUND_COLOR = '#F8FAFC';
export const BACKGROUND_COLOR_STORAGE_KEY = 'jb_background_color';
export const SEASON_THEME_STORAGE_KEY = 'jb_season_theme';
export const AUTO_SEASON_STORAGE_KEY = 'jb_auto_season';
export const SEASONAL_EFFECTS_STORAGE_KEY = 'jb_seasonal_effects';

export const MIN_BG_LUMINANCE = 0.72;
export const MAX_BG_SATURATION = 0.35;
export const MIN_PRIMARY_CONTRAST = 4.5;

const DEFAULT_HERO_CREAM = '#FCF0E0';
const DEFAULT_CHEER_BG = '#EEF4FC';
const VALID_SEASON_IDS = ['default', 'spring', 'summer', 'autumn', 'winter'];

export const PRESET_PRIMARY_COLORS = [
  { id: 'sky', hex: '#0369A1' },
  { id: 'blue', hex: '#1D4ED8' },
  { id: 'indigo', hex: '#4338CA' },
  { id: 'violet', hex: '#6D28D9' },
  { id: 'teal', hex: '#0F766E' },
  { id: 'emerald', hex: '#15803D' },
  { id: 'crimson', hex: '#B91C1C' },
  { id: 'slate', hex: '#334155' },
];

export const PRESET_BACKGROUND_COLORS = [
  { id: 'slate', hex: '#F8FAFC' },
  { id: 'paper', hex: '#FAF8F4' },
  { id: 'ice', hex: '#F2F7FB' },
  { id: 'mint', hex: '#F3F9F7' },
  { id: 'lavender', hex: '#F6F5FB' },
  { id: 'stone', hex: '#F6F5F3' },
];

export const THEME_PAIR_PRESETS = [
  { id: 'skySlate', primary: '#0369A1', background: '#F8FAFC' },
  { id: 'tealPaper', primary: '#0F766E', background: '#FAF8F4' },
  { id: 'blueIce', primary: '#1D4ED8', background: '#F2F7FB' },
  { id: 'emeraldMint', primary: '#15803D', background: '#F3F9F7' },
  { id: 'indigoLavender', primary: '#4338CA', background: '#F6F5FB' },
  { id: 'crimsonStone', primary: '#B91C1C', background: '#F6F5F3' },
];

const HEX_COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/;

const THEME_CSS_KEYS = [
  '--color-sky-50',
  '--color-sky-100',
  '--color-sky-200',
  '--color-sky-300',
  '--color-sky-400',
  '--color-sky-500',
  '--color-sky-600',
  '--color-sky-700',
  '--color-sky-800',
  '--color-sky-900',
  '--color-sky-950',
  '--color-primary',
  '--color-primary-hover',
  '--color-primary-active',
  '--color-primary-soft',
  '--color-primary-subtle',
  '--color-primary-border',
  '--color-primary-contrast',
  '--color-primary-fg',
];

const NEUTRAL_CSS_KEYS = [
  '--color-slate-50',
  '--color-slate-100',
  '--color-slate-200',
  '--color-slate-300',
  '--color-slate-400',
  '--color-slate-500',
  '--color-slate-600',
  '--color-slate-700',
  '--color-slate-800',
  '--color-slate-900',
  '--color-slate-950',
];

export function normalizeHexColor(value) {
  const cleaned = String(value || '').trim().toUpperCase();
  return HEX_COLOR_PATTERN.test(cleaned) ? cleaned : '';
}

export function isValidHexColor(value) {
  return Boolean(normalizeHexColor(value));
}

function hexToRgb(hex) {
  const normalized = normalizeHexColor(hex) || DEFAULT_PRIMARY_COLOR;
  const intVal = parseInt(normalized.slice(1), 16);
  return {
    r: (intVal >> 16) & 255,
    g: (intVal >> 8) & 255,
    b: intVal & 255,
  };
}

function rgbToHex({ r, g, b }) {
  const toHex = (n) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function rgbToHsl({ r, g, b }) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  const l = (max + min) / 2;

  if (delta === 0) {
    return { h: 0, s: 0, l };
  }

  const s = delta / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (max === rn) {
    h = ((gn - bn) / delta) % 6;
  } else if (max === gn) {
    h = (bn - rn) / delta + 2;
  } else {
    h = (rn - gn) / delta + 4;
  }
  h *= 60;
  if (h < 0) h += 360;

  return { h, s, l };
}

function hslToRgb({ h, s, l }) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let rn = 0;
  let gn = 0;
  let bn = 0;

  if (h < 60) {
    rn = c; gn = x;
  } else if (h < 120) {
    rn = x; gn = c;
  } else if (h < 180) {
    gn = c; bn = x;
  } else if (h < 240) {
    gn = x; bn = c;
  } else if (h < 300) {
    rn = x; bn = c;
  } else {
    rn = c; bn = x;
  }

  return {
    r: (rn + m) * 255,
    g: (gn + m) * 255,
    b: (bn + m) * 255,
  };
}

function hslToHex(hsl) {
  return rgbToHex(hslToRgb(hsl));
}

function mixRgb(c1, c2, weight2) {
  const w2 = Math.max(0, Math.min(1, weight2));
  const w1 = 1 - w2;
  return {
    r: c1.r * w1 + c2.r * w2,
    g: c1.g * w1 + c2.g * w2,
    b: c1.b * w1 + c2.b * w2,
  };
}

function relativeLuminance({ r, g, b }) {
  const linearize = (channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

/**
 * Returns WCAG 2.1 relative luminance (0–1) for a hex color.
 */
export function getRelativeLuminance(hex) {
  const normalized = normalizeHexColor(hex) || DEFAULT_BACKGROUND_COLOR;
  return Number(relativeLuminance(hexToRgb(normalized)).toFixed(4));
}

/**
 * Returns HSL saturation (0–1) for a hex color.
 */
export function hslSaturation(hex) {
  const normalized = normalizeHexColor(hex) || DEFAULT_BACKGROUND_COLOR;
  return Number(rgbToHsl(hexToRgb(normalized)).s.toFixed(4));
}

/**
 * Returns HSV saturation (0–1) for a hex color: `(max - min) / max`.
 * Avoids the near-white blow-up of HSL saturation (e.g. `#F8FAFC` is 0.016 vs 0.40).
 */
export function hsvSaturation(hex) {
  const normalized = normalizeHexColor(hex) || DEFAULT_BACKGROUND_COLOR;
  const { r, g, b } = hexToRgb(normalized);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max === 0 ? 0 : Number(((max - min) / max).toFixed(4));
}

/**
 * Calculates WCAG 2.1 contrast ratio between two hex colors: (L1 + 0.05) / (L2 + 0.05).
 */
export function getContrastRatio(hex1, hex2) {
  const norm1 = normalizeHexColor(hex1) || DEFAULT_PRIMARY_COLOR;
  const norm2 = normalizeHexColor(hex2) || '#FFFFFF';
  const lum1 = relativeLuminance(hexToRgb(norm1));
  const lum2 = relativeLuminance(hexToRgb(norm2));
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

/**
 * WCAG contrast ratio between the selected primary background color and white `#FFFFFF`.
 */
export function getContrastRatioOnWhite(hex) {
  return getContrastRatio(hex, '#FFFFFF');
}

/**
 * Ensures optimal WCAG text contrast for any given background color.
 * Returns either dark text (#0F172A) or light text (#FFFFFF) depending on which provides
 * compliant contrast (preferring WCAG AA >= 4.5:1, or the higher ratio).
 */
export function ensureAccessibleTextColor(
  backgroundHex,
  { darkText = '#0F172A', lightText = '#FFFFFF' } = {}
) {
  const normBg = normalizeHexColor(backgroundHex) || DEFAULT_PRIMARY_COLOR;
  const contrastLight = getContrastRatio(normBg, lightText);
  const contrastDark = getContrastRatio(normBg, darkText);

  if (contrastLight >= 4.5) {
    return lightText;
  }
  if (contrastDark >= contrastLight) {
    return darkText;
  }
  return lightText;
}

export function getContrastTextColor(backgroundHex) {
  return ensureAccessibleTextColor(backgroundHex);
}

/**
 * Returns comprehensive text contrast info for the given background color.
 */
export function getTextContrastInfo(backgroundHex) {
  const normBg = normalizeHexColor(backgroundHex) || DEFAULT_PRIMARY_COLOR;
  const textColor = ensureAccessibleTextColor(normBg);
  const ratio = getContrastRatio(normBg, textColor);
  const isDarkText = textColor !== '#FFFFFF';
  const meetsAA = ratio >= 4.5;
  const meetsAALarge = ratio >= 3.0;

  return {
    textColor,
    ratio,
    isDarkText,
    meetsAA,
    meetsAALarge,
  };
}

/**
 * Derive a balanced 50–950 Tailwind-style shade ramp anchored on `700 === hex`.
 */
export function derivePrimaryPalette(hex) {
  const normalized = normalizeHexColor(hex) || DEFAULT_PRIMARY_COLOR;
  const base = hexToRgb(normalized);
  const white = { r: 255, g: 255, b: 255 };
  const darkAnchor = { r: 10, g: 15, b: 28 };

  return {
    50: rgbToHex(mixRgb(base, white, 0.93)),
    100: rgbToHex(mixRgb(base, white, 0.84)),
    200: rgbToHex(mixRgb(base, white, 0.7)),
    300: rgbToHex(mixRgb(base, white, 0.52)),
    400: rgbToHex(mixRgb(base, white, 0.34)),
    500: rgbToHex(mixRgb(base, white, 0.18)),
    600: rgbToHex(mixRgb(base, white, 0.09)),
    700: normalized,
    800: rgbToHex(mixRgb(base, darkAnchor, 0.2)),
    900: rgbToHex(mixRgb(base, darkAnchor, 0.35)),
    950: rgbToHex(mixRgb(base, darkAnchor, 0.52)),
  };
}

function darkenUntilContrast(h, s, startL, bgHex, minRatio) {
  let l = startL;
  let hex = hslToHex({ h, s, l });
  while (
    l > 0.02 &&
    (getContrastRatio(hex, bgHex) < minRatio ||
      getContrastRatio(hex, '#FFFFFF') < minRatio)
  ) {
    l = Math.max(0.02, l - 0.015);
    hex = hslToHex({ h, s, l });
  }
  return hex;
}

/**
 * Derive a tint-matched 50–950 neutral ramp anchored on `50 === bgHex`.
 * Guarantees slate-600 >= 4.5:1 and slate-900 >= 10:1 against both `bgHex` and `#FFFFFF`.
 */
export function deriveNeutralPalette(bgHex) {
  const normalized = normalizeHexColor(bgHex) || DEFAULT_BACKGROUND_COLOR;
  const { h, s, l: bgL } = rgbToHsl(hexToRgb(normalized));
  const surfaceSat = Math.min(s, 0.26);
  const inkSat = Math.min(s * 0.65, 0.18);

  const shade100L = Math.max(0.86, bgL - 0.04);
  const shade200L = Math.max(0.78, bgL - 0.095);
  const shade300L = Math.max(0.68, bgL - 0.165);

  const shade600 = darkenUntilContrast(h, inkSat, 0.36, normalized, 4.5);
  const shade900 = darkenUntilContrast(h, Math.min(inkSat + 0.06, 0.28), 0.12, normalized, 10);

  return {
    50: normalized,
    100: hslToHex({ h, s: surfaceSat, l: shade100L }),
    200: hslToHex({ h, s: Math.min(surfaceSat, 0.22), l: shade200L }),
    300: hslToHex({ h, s: Math.min(surfaceSat, 0.2), l: shade300L }),
    400: hslToHex({ h, s: inkSat, l: 0.62 }),
    500: hslToHex({ h, s: inkSat, l: 0.45 }),
    600: shade600,
    700: hslToHex({ h, s: inkSat, l: 0.26 }),
    800: hslToHex({ h, s: Math.min(inkSat + 0.04, 0.24), l: 0.18 }),
    900: shade900,
    950: hslToHex({ h, s: Math.min(inkSat + 0.08, 0.3), l: 0.07 }),
  };
}

/**
 * Validate a primary + background color pair against eye-comfort and WCAG AA rules.
 */
export function validateThemePair(primaryHex, bgHex) {
  const normPrimary = normalizeHexColor(primaryHex);
  const normBg = normalizeHexColor(bgHex);
  const reasons = [];

  if (!normPrimary) reasons.push('invalid_primary');
  if (!normBg) reasons.push('invalid_bg');

  let bgLuminance = 0;
  let bgSaturation = 0;
  if (normBg) {
    bgLuminance = getRelativeLuminance(normBg);
    bgSaturation = hsvSaturation(normBg);
    if (bgLuminance < MIN_BG_LUMINANCE) reasons.push('bg_too_dark');
    if (bgSaturation > MAX_BG_SATURATION) reasons.push('bg_too_saturated');
  }

  let primaryOnBgRatio = 0;
  let primaryOnCardRatio = 0;
  if (normPrimary && normBg) {
    primaryOnBgRatio = getContrastRatio(normPrimary, normBg);
    primaryOnCardRatio = getContrastRatio(normPrimary, '#FFFFFF');
    if (primaryOnBgRatio < MIN_PRIMARY_CONTRAST) reasons.push('low_contrast_bg');
    if (primaryOnCardRatio < MIN_PRIMARY_CONTRAST) reasons.push('low_contrast_card');
  }

  const contrastText = normPrimary
    ? ensureAccessibleTextColor(normPrimary)
    : '#FFFFFF';
  const primaryTextRatio = normPrimary
    ? getContrastRatio(normPrimary, contrastText)
    : 0;

  return {
    valid: reasons.length === 0,
    reasons,
    bgLuminance,
    bgSaturation,
    primaryOnBgRatio,
    primaryOnCardRatio,
    contrastText,
    primaryTextRatio,
  };
}

/**
 * Darkens a primary color while keeping its hue/saturation until it reaches WCAG AA >= 4.5:1
 * against both `bgHex` and `#FFFFFF`. Falls back to `#0F172A`.
 */
export function suggestAccessiblePrimary(primaryHex, bgHex) {
  const normPrimary = normalizeHexColor(primaryHex) || DEFAULT_PRIMARY_COLOR;
  const normBg = normalizeHexColor(bgHex) || DEFAULT_BACKGROUND_COLOR;

  if (
    getContrastRatio(normPrimary, normBg) >= MIN_PRIMARY_CONTRAST &&
    getContrastRatio(normPrimary, '#FFFFFF') >= MIN_PRIMARY_CONTRAST
  ) {
    return normPrimary;
  }

  const { h, s, l: startL } = rgbToHsl(hexToRgb(normPrimary));
  for (let l = startL; l >= 0; l -= 0.01) {
    const candidate = hslToHex({ h, s, l: Math.max(0, l) });
    if (
      getContrastRatio(candidate, normBg) >= MIN_PRIMARY_CONTRAST &&
      getContrastRatio(candidate, '#FFFFFF') >= MIN_PRIMARY_CONTRAST
    ) {
      return candidate;
    }
  }

  return '#0F172A';
}

/**
 * Softens a background color while keeping its hue, capping HSV saturation <= 0.32
 * and lifting lightness until relative luminance >= 0.76.
 */
export function suggestAccessibleBackground(bgHex) {
  const normBg = normalizeHexColor(bgHex) || DEFAULT_BACKGROUND_COLOR;
  const curHsvSat = hsvSaturation(normBg);
  const curLum = relativeLuminance(hexToRgb(normBg));
  if (curHsvSat <= 0.32 && curLum >= 0.76) {
    return normBg;
  }

  const { h, l: startL } = rgbToHsl(hexToRgb(normBg));
  let { s } = rgbToHsl(hexToRgb(normBg));
  const white = { r: 255, g: 255, b: 255 };

  // Start by lifting lightness toward 0.76 luminance if too dark
  let candidate = normBg;
  if (curLum < 0.76) {
    for (let l = startL; l <= 1; l += 0.005) {
      candidate = hslToHex({ h, s, l: Math.min(1, l) });
      if (relativeLuminance(hexToRgb(candidate)) >= 0.76) break;
    }
  }

  // Mix softly toward white until both HSV saturation <= 0.32 and luminance >= 0.76
  if (hsvSaturation(candidate) > 0.32 || relativeLuminance(hexToRgb(candidate)) < 0.76) {
    const baseRgb = hexToRgb(candidate);
    for (let w = 0.02; w <= 1; w += 0.02) {
      const mixed = rgbToHex(mixRgb(baseRgb, white, w));
      if (hsvSaturation(mixed) <= 0.32 && relativeLuminance(hexToRgb(mixed)) >= 0.76) {
        return mixed;
      }
    }
  }

  return candidate;
}

export function buildFaviconSvg(primaryHex, contrastHex) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="6" y="6" width="88" height="88" rx="24" fill="${primaryHex}" transform="rotate(-7 50 50)"/><g transform="translate(50, 50) rotate(-3) translate(-50, -50)"><text x="21" y="69" font-family="system-ui, -apple-system, BlinkMacSystemFont, sans-serif" font-size="53" font-weight="900" font-style="italic" fill="${contrastHex}">J</text><text x="47" y="69" font-family="system-ui, -apple-system, BlinkMacSystemFont, sans-serif" font-size="53" font-weight="900" font-style="italic" fill="${contrastHex}">B</text></g></svg>`;
}

function toBase64(str) {
  if (typeof window !== 'undefined' && typeof window.btoa === 'function') {
    return window.btoa(str);
  }
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(str).toString('base64');
  }
  return '';
}

export function buildFaviconDataUri(primaryHex) {
  const normalized = normalizeHexColor(primaryHex) || DEFAULT_PRIMARY_COLOR;
  const contrastHex = ensureAccessibleTextColor(normalized);
  const svg = buildFaviconSvg(normalized, contrastHex);
  const base64 = toBase64(svg);
  if (base64) {
    return `data:image/svg+xml;base64,${base64}`;
  }
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function updateFaviconColor(primaryHex) {
  if (typeof document === 'undefined') return;
  const link = document.querySelector('link[rel="icon"]');
  if (!link) return;
  link.setAttribute('href', buildFaviconDataUri(primaryHex));
}

function writeStorageKey(key, value, defaultValue) {
  if (typeof window === 'undefined') return;
  try {
    if (value === defaultValue) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, String(value));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function getCachedPrimaryColor() {
  if (typeof window === 'undefined') return DEFAULT_PRIMARY_COLOR;
  try {
    const stored = window.localStorage.getItem(PRIMARY_COLOR_STORAGE_KEY);
    return normalizeHexColor(stored) || DEFAULT_PRIMARY_COLOR;
  } catch {
    return DEFAULT_PRIMARY_COLOR;
  }
}

export function getCachedAppearance() {
  if (typeof window === 'undefined') {
    return {
      primaryColor: DEFAULT_PRIMARY_COLOR,
      backgroundColor: DEFAULT_BACKGROUND_COLOR,
      seasonTheme: 'default',
      autoSeasonEnabled: false,
      seasonalEffectsEnabled: true,
    };
  }
  try {
    const rawPrimary = window.localStorage.getItem(PRIMARY_COLOR_STORAGE_KEY);
    const rawBg = window.localStorage.getItem(BACKGROUND_COLOR_STORAGE_KEY);
    const rawSeason = window.localStorage.getItem(SEASON_THEME_STORAGE_KEY);
    const rawAuto = window.localStorage.getItem(AUTO_SEASON_STORAGE_KEY);
    const rawEffects = window.localStorage.getItem(SEASONAL_EFFECTS_STORAGE_KEY);

    return {
      primaryColor: normalizeHexColor(rawPrimary) || DEFAULT_PRIMARY_COLOR,
      backgroundColor: normalizeHexColor(rawBg) || DEFAULT_BACKGROUND_COLOR,
      seasonTheme: VALID_SEASON_IDS.includes(rawSeason) ? rawSeason : 'default',
      autoSeasonEnabled: rawAuto === 'true' || rawAuto === '1',
      seasonalEffectsEnabled: rawEffects !== 'false' && rawEffects !== '0',
    };
  } catch {
    return {
      primaryColor: DEFAULT_PRIMARY_COLOR,
      backgroundColor: DEFAULT_BACKGROUND_COLOR,
      seasonTheme: 'default',
      autoSeasonEnabled: false,
      seasonalEffectsEnabled: true,
    };
  }
}

function applyPrimaryPaletteToDom(normalized) {
  if (typeof document === 'undefined') return;
  const rootStyle = document.documentElement.style;
  if (normalized === DEFAULT_PRIMARY_COLOR) {
    THEME_CSS_KEYS.forEach((key) => rootStyle.removeProperty(key));
    updateFaviconColor(DEFAULT_PRIMARY_COLOR);
    return;
  }

  const palette = derivePrimaryPalette(normalized);
  const contrastColor = ensureAccessibleTextColor(palette[700]);

  rootStyle.setProperty('--color-sky-50', palette[50]);
  rootStyle.setProperty('--color-sky-100', palette[100]);
  rootStyle.setProperty('--color-sky-200', palette[200]);
  rootStyle.setProperty('--color-sky-300', palette[300]);
  rootStyle.setProperty('--color-sky-400', palette[400]);
  rootStyle.setProperty('--color-sky-500', palette[500]);
  rootStyle.setProperty('--color-sky-600', palette[600]);
  rootStyle.setProperty('--color-sky-700', palette[700]);
  rootStyle.setProperty('--color-sky-800', palette[800]);
  rootStyle.setProperty('--color-sky-900', palette[900]);
  rootStyle.setProperty('--color-sky-950', palette[950]);

  rootStyle.setProperty('--color-primary', palette[700]);
  rootStyle.setProperty('--color-primary-hover', palette[800]);
  rootStyle.setProperty('--color-primary-active', palette[900]);
  rootStyle.setProperty('--color-primary-soft', palette[50]);
  rootStyle.setProperty('--color-primary-subtle', palette[100]);
  rootStyle.setProperty('--color-primary-border', palette[200]);
  rootStyle.setProperty('--color-primary-contrast', contrastColor);
  rootStyle.setProperty('--color-primary-fg', contrastColor);
  updateFaviconColor(palette[700]);
}

function applyNeutralPaletteToDom(normalizedBg) {
  if (typeof document === 'undefined') return;
  const rootStyle = document.documentElement.style;
  if (normalizedBg === DEFAULT_BACKGROUND_COLOR) {
    NEUTRAL_CSS_KEYS.forEach((key) => rootStyle.removeProperty(key));
    return;
  }

  const ramp = deriveNeutralPalette(normalizedBg);
  rootStyle.setProperty('--color-slate-50', ramp[50]);
  rootStyle.setProperty('--color-slate-100', ramp[100]);
  rootStyle.setProperty('--color-slate-200', ramp[200]);
  rootStyle.setProperty('--color-slate-300', ramp[300]);
  rootStyle.setProperty('--color-slate-400', ramp[400]);
  rootStyle.setProperty('--color-slate-500', ramp[500]);
  rootStyle.setProperty('--color-slate-600', ramp[600]);
  rootStyle.setProperty('--color-slate-700', ramp[700]);
  rootStyle.setProperty('--color-slate-800', ramp[800]);
  rootStyle.setProperty('--color-slate-900', ramp[900]);
  rootStyle.setProperty('--color-slate-950', ramp[950]);
}

function applyOptionalSurfaceToken(cssVar, rawHex, defaultHex) {
  if (typeof document === 'undefined') return;
  const rootStyle = document.documentElement.style;
  const normalized = normalizeHexColor(rawHex);
  if (!normalized || normalized === defaultHex) {
    rootStyle.removeProperty(cssVar);
  } else {
    rootStyle.setProperty(cssVar, normalized);
  }
}

export function applyAppTheme(
  { primaryColor, backgroundColor, heroCream, cheerBg } = {},
  { persistCache = true } = {}
) {
  const normalizedPrimary = normalizeHexColor(primaryColor) || DEFAULT_PRIMARY_COLOR;
  const normalizedBg = normalizeHexColor(backgroundColor) || DEFAULT_BACKGROUND_COLOR;

  applyPrimaryPaletteToDom(normalizedPrimary);
  applyNeutralPaletteToDom(normalizedBg);
  applyOptionalSurfaceToken('--color-hero-cream', heroCream, DEFAULT_HERO_CREAM);
  applyOptionalSurfaceToken('--color-cheer-bg', cheerBg, DEFAULT_CHEER_BG);

  if (persistCache) {
    writeStorageKey(PRIMARY_COLOR_STORAGE_KEY, normalizedPrimary, DEFAULT_PRIMARY_COLOR);
    writeStorageKey(BACKGROUND_COLOR_STORAGE_KEY, normalizedBg, DEFAULT_BACKGROUND_COLOR);
  }

  return { primaryColor: normalizedPrimary, backgroundColor: normalizedBg };
}

export function applyPrimaryColorTheme(rawHex, { persistCache = true } = {}) {
  const normalized = normalizeHexColor(rawHex) || DEFAULT_PRIMARY_COLOR;
  applyPrimaryPaletteToDom(normalized);
  if (persistCache) {
    writeStorageKey(PRIMARY_COLOR_STORAGE_KEY, normalized, DEFAULT_PRIMARY_COLOR);
  }
  return normalized;
}

export function restoreCachedTheme() {
  const { primaryColor, backgroundColor } = getCachedAppearance();
  return applyAppTheme(
    { primaryColor, backgroundColor },
    { persistCache: false }
  );
}

export function restoreCachedPrimaryColor() {
  return applyPrimaryColorTheme(getCachedPrimaryColor(), { persistCache: false });
}
