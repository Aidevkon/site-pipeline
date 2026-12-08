/**
 * Derive a full, contrast-checked token palette from a measured four-colour seed.
 *
 * The venue gives us ink / cream / accent / signature, measured from its own
 * photographs. Everything else the stylesheet needs (stone, amber, brass,
 * graphite, sand, muted text, strong accent) has to be *computed* from those
 * seeds -- hard-coding them means a new venue inherits the previous venue's
 * greys and fails contrast against its own background.
 *
 * Every derived text/accent colour is nudged until it clears its WCAG target.
 * The numbers here are the same ones audit.mjs enforces, so scaffold and audit
 * cannot drift apart.
 */

const TARGET = { text: 4.5, ui: 3.0 };

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

export function hexToRgb(hex) {
  const h = hex.replace('#', '').trim();
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  if (!/^[0-9a-f]{6}$/i.test(full)) throw new Error(`bad hex: ${hex}`);
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

export function rgbToHex({ r, g, b }) {
  const p = (v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
  return `#${p(r)}${p(g)}${p(b)}`;
}

/** WCAG 2.x relative luminance. */
export function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const ch = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
}

export function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

/** Mix two hex colours; t=0 gives a, t=1 gives b. */
export function mix(a, b, t) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return rgbToHex({
    r: A.r + (B.r - A.r) * t,
    g: A.g + (B.g - A.g) * t,
    b: A.b + (B.b - A.b) * t,
  });
}

/** Push a colour toward black (dark) or white (light) until it clears target. */
export function ensureContrast(fg, bg, target, toward = null) {
  if (contrast(fg, bg) >= target) return fg;
  // Decide direction from the requested hint, else from luminance.
  const dark = toward ? toward === 'dark' : luminance(bg) > 0.4;
  for (let t = 0.04; t <= 1; t += 0.04) {
    const candidate = dark ? mix(fg, '#000000', t) : mix(fg, '#FFFFFF', t);
    if (contrast(candidate, bg) >= target) return candidate;
  }
  return dark ? '#000000' : '#FFFFFF';
}

/**
 * Push a colour until it clears `target` against EVERY background in the list.
 * Used for muted text and accents, which appear on both the page and a raised
 * card surface inside the same era.
 */
export function ensureContrastAll(fg, backgrounds, target, toward = null) {
  const worst = (c) => Math.min(...backgrounds.map((bg) => contrast(c, bg)));
  if (worst(fg) >= target) return fg;
  const dark = toward ? toward === 'dark' : luminance(backgrounds[0]) > 0.4;
  for (let t = 0.04; t <= 1; t += 0.04) {
    const candidate = dark ? mix(fg, '#000000', t) : mix(fg, '#FFFFFF', t);
    if (worst(candidate) >= target) return candidate;
  }
  return dark ? '#000000' : '#FFFFFF';
}

/**
 * @param {{ink:string, cream:string, accent:string, signature:string}} seed
 * @param {{provenance?:string}} [meta]
 */
export function derivePalette(seed, meta = {}) {
  const ink = seed.ink;
  const cream = seed.cream;
  const accent = seed.accent;
  const sign = seed.signature;

  // Ink is the winter page background and cream the summer one; the audit
  // checks both, so derive every text colour against the harder of the two.
  const darkBg = ink;
  const lightBg = cream;

  const stone = mix(ink, cream, 0.45);
  const stoneDark = mix(ink, cream, 0.28);
  const graphite = mix(ink, cream, 0.18);
  const sand = mix(cream, ink, 0.16);
  const wood = mix(ink, accent, 0.45);
  const oxblood = mix(ink, sign, 0.6);
  const amber = accent;

  // Page background and the raised surface cards sit on top of it. A muted tone
  // can pass on the page and still fail on the surface, so each candidate is
  // checked against BOTH and pushed until the harder one clears 4.5:1.
  const surfaceWinter = mix(ink, '#000000', 0.12);
  const surfaceSummer = sand;
  const surfaceSandSummer = mix(sand, ink, 0.08);

  const mutedWinter = ensureContrastAll(stone, [darkBg, surfaceWinter], TARGET.text, 'light');
  const mutedSummer = ensureContrastAll(stoneDark, [lightBg, surfaceSummer, surfaceSandSummer], TARGET.text, 'dark');

  // UI accents (focus ring, strong accent) also sit as text on buttons, so
  // they get the text target on the surface they actually land on.
  const brass = ensureContrastAll(amber, [darkBg, surfaceWinter], TARGET.text, 'light');
  const amberStrong = ensureContrastAll(amber, [lightBg, surfaceSummer, surfaceSandSummer], TARGET.text, 'dark');

  return {
    ink,
    cream,
    stone,
    stoneDark,
    graphite,
    sand,
    wood,
    oxblood,
    amber,
    brassLight: brass,
    sign,
    signDeep: mix(sign, ink, 0.4),
    signSoft: mix(sign, cream, 0.25),
    textMutedWinter: mutedWinter,
    textMutedSummer: mutedSummer,
    // raised in the audit report so a reader can see the numbers were checked
    contrast: {
      'text-muted/winter-bg': Number(contrast(mutedWinter, darkBg).toFixed(2)),
      'text-muted/summer-bg': Number(contrast(mutedSummer, lightBg).toFixed(2)),
      'accent/winter-bg': Number(contrast(brass, darkBg).toFixed(2)),
      'accent/summer-bg': Number(contrast(amberStrong, lightBg).toFixed(2)),
    },
    accentStrongWinter: brass,
    accentStrongSummer: amberStrong,
    focusRingWinter: brass,
    focusRingSummer: amberStrong,
    provenance: meta.provenance ?? 'derived from the measured seed palette',
  };
}

/** Render the two CSS blocks the stylesheet expects. */
export function renderTokenBlocks(p, venueName) {
  return {
    palette: [
      `/* palette (${p.provenance}) */`,
      `  --c-ink:${p.ink}; --c-wood:${p.wood}; --c-oxblood:${p.oxblood}; --c-amber:${p.amber};`,
      `  --c-brass-light:${p.brassLight}; --c-stone:${p.stone}; --c-stone-dark:${p.stoneDark};`,
      `  --c-graphite:${p.graphite}; --c-sand:${p.sand}; --c-cream:${p.cream};`,
      `  /* parent brand — Nastaz Guide network surface & CTA (ADR-003, non-negotiable) */`,
      `  --c-alabaster:#F7F5F0; --c-brand-ink:#3B0A45;`,
      `  /* signature */`,
      `  --c-sign:${p.sign}; --c-sign-deep:${p.signDeep}; --c-sign-soft:${p.signSoft};`,
    ].join('\n  '),
    winter: [
      `  --bg-page:var(--c-alabaster); --bg-surface:#EFECE6; --bg-sand:#EFECE6; --c-surface-2:#EFECE6; --c-surface-3:#CDC7B8;`,
      `  --text-primary:var(--c-ink); --text-muted:${p.textMutedSummer};`,
      `  --brand:var(--c-sign); --accent:var(--c-oxblood); --accent-strong:${p.accentStrongSummer};`,
      `  --border:var(--c-stone); --focus-ring:${p.focusRingSummer};`,
      `  --rule:rgba(0,0,0,.14); --glow:none;`,
    ].join('\n  '),
    summer: [
      `  --bg-page:var(--c-alabaster); --bg-surface:#EFECE6; --bg-sand:#EFECE6; --c-surface-2:#EFECE6; --c-surface-3:#CDC7B8;`,
      `  --text-primary:var(--c-ink); --text-muted:${p.textMutedSummer};`,
      `  --brand:var(--c-oxblood); --accent:var(--c-oxblood); --accent-strong:${p.accentStrongSummer};`,
      `  --border:var(--c-stone); --focus-ring:${p.focusRingSummer};`,
      `  --rule:rgba(0,0,0,.14); --glow:none;`,
    ].join('\n  '),
    header: `/* ${venueName} — design tokens (measured). Generated by site-pipeline. */`,
  };
}
