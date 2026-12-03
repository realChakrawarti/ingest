export type OklchColor = {
  l: number;
  c: number;
  h: number;
};

export const DEFAULT_OKLCH_COLOR = "oklch(0.586 0.222 18)";
export const THEME_ACCENT_STORAGE_KEY = "ingest:theme-accent";
export const RECENT_THEME_COLORS_STORAGE_KEY = "ingest:recent-theme-colors";

const OKLCH_PATTERN =
  /^oklch\(\s*(-?\d*\.?\d+)\s+(-?\d*\.?\d+)\s+(-?\d*\.?\d+)\s*\)$/i;

const MINIMUM_TEXT_CONTRAST = 4.5;
const LIGHT_ACCENT_FOREGROUND = "oklch(0.985 0 0)";
const DARK_ACCENT_FOREGROUND = "oklch(0.16 0 0)";
const WHITE_FOREGROUND = "oklch(1 0 0)";
const BLACK_FOREGROUND = "oklch(0 0 0)";

const clamp = (value: number, minimum: number, maximum: number) =>
  Math.min(Math.max(value, minimum), maximum);

const round = (value: number, precision: number) => {
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
};

export const normalizeHue = (hue: number) => ((hue % 360) + 360) % 360;

export function parseOklch(value: string): OklchColor | null {
  const match = value.trim().match(OKLCH_PATTERN);

  if (!match) {
    return null;
  }

  const lightness = Number(match[1]);
  const chroma = Number(match[2]);
  const hue = Number(match[3]);

  if (
    !Number.isFinite(lightness) ||
    !Number.isFinite(chroma) ||
    !Number.isFinite(hue)
  ) {
    return null;
  }

  return {
    l: clamp(lightness, 0, 1),
    c: clamp(chroma, 0, 0.4),
    h: normalizeHue(hue),
  };
}

export function formatOklch(color: OklchColor) {
  const hue = normalizeHue(round(color.h, 1));

  return `oklch(${round(clamp(color.l, 0, 1), 3)} ${round(
    clamp(color.c, 0, 0.4),
    3
  )} ${hue})`;
}

export function getAccentForeground(color: OklchColor) {
  const backgroundLuminance = getRelativeLuminance(color);
  const lightContrast = getContrastRatio(
    backgroundLuminance,
    getRelativeLuminance({ l: 0.985, c: 0, h: 0 })
  );
  const darkContrast = getContrastRatio(
    backgroundLuminance,
    getRelativeLuminance({ l: 0.16, c: 0, h: 0 })
  );

  if (Math.max(lightContrast, darkContrast) >= MINIMUM_TEXT_CONTRAST) {
    return lightContrast >= darkContrast
      ? LIGHT_ACCENT_FOREGROUND
      : DARK_ACCENT_FOREGROUND;
  }

  const whiteContrast = getContrastRatio(backgroundLuminance, 1);
  const blackContrast = getContrastRatio(backgroundLuminance, 0);

  return whiteContrast >= blackContrast ? WHITE_FOREGROUND : BLACK_FOREGROUND;
}

function oklchToLinearSrgb(color: OklchColor) {
  const hue = (color.h * Math.PI) / 180;
  const a = color.c * Math.cos(hue);
  const b = color.c * Math.sin(hue);

  const lPrime = color.l + 0.3963377774 * a + 0.2158037573 * b;
  const mPrime = color.l - 0.1055613458 * a - 0.0638541728 * b;
  const sPrime = color.l - 0.0894841775 * a - 1.291485548 * b;

  const l = lPrime ** 3;
  const m = mPrime ** 3;
  const s = sPrime ** 3;

  return {
    r: 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    g: -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    b: -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  };
}

function getRelativeLuminance(color: OklchColor) {
  const { r, g, b } = oklchToLinearSrgb(color);

  return (
    0.2126 * clamp(r, 0, 1) + 0.7152 * clamp(g, 0, 1) + 0.0722 * clamp(b, 0, 1)
  );
}

function getContrastRatio(firstLuminance: number, secondLuminance: number) {
  const lighter = Math.max(firstLuminance, secondLuminance);
  const darker = Math.min(firstLuminance, secondLuminance);

  return (lighter + 0.05) / (darker + 0.05);
}

function isInSrgbGamut(color: OklchColor) {
  const { r, g, b } = oklchToLinearSrgb(color);
  const epsilon = 0.0001;

  return (
    r >= -epsilon &&
    r <= 1 + epsilon &&
    g >= -epsilon &&
    g <= 1 + epsilon &&
    b >= -epsilon &&
    b <= 1 + epsilon
  );
}

export function getMaxChroma(lightness: number, hue: number) {
  if (lightness <= 0 || lightness >= 1) {
    return 0;
  }

  let minimum = 0;
  let maximum = 0.4;

  for (let iteration = 0; iteration < 14; iteration += 1) {
    const chroma = (minimum + maximum) / 2;
    const candidate = { l: lightness, c: chroma, h: normalizeHue(hue) };

    if (isInSrgbGamut(candidate)) {
      minimum = chroma;
    } else {
      maximum = chroma;
    }
  }

  return minimum;
}