/**
 * Shared by eval/checks.mjs and eval/transcript.mjs.
 * Characters typed as icons are detected by code point. The ranges are written as numbers, so this file
 * contains none of the characters it looks for.
 */
// ------------------------------------------------------------------------------------------------
// Characters typed as icons. Ranges are numbers, so this file contains none of them.
// ------------------------------------------------------------------------------------------------
export const ICON_RANGES = [[0x2190, 0x21FF], [0x2300, 0x23FF], [0x25A0, 0x25FF], [0x2600, 0x26FF], [0x2700, 0x27BF], [0x2B00, 0x2BFF], [0x1F000, 0x1FAFF]];
const ICON_SINGLES = new Set([0x2039, 0x203A, 0xFE0F, 0x200D, 0x2605, 0x2606]);
const ALLOWED = new Set([0xA9, 0xAE, 0x2122]);      // copyright, registered, trade mark: legal marks, not icons
export const isIcon = (cp) => !ALLOWED.has(cp) && (ICON_SINGLES.has(cp) || ICON_RANGES.some(([a, b]) => cp >= a && cp <= b) || /\p{Extended_Pictographic}/u.test(String.fromCodePoint(cp)));
const NAMED = { rarr: 0x2192, larr: 0x2190, uarr: 0x2191, darr: 0x2193, harr: 0x2194, rArr: 0x21D2, lArr: 0x21D0, check: 0x2713, cross: 0x2717, starf: 0x2605, star: 0x2606, hearts: 0x2665, spades: 0x2660, clubs: 0x2663, diams: 0x2666, phone: 0x260E };
export function iconsIn(text) {
  const found = [];
  for (const ch of text) { const cp = ch.codePointAt(0); if (isIcon(cp)) found.push(`U+${cp.toString(16).toUpperCase()}`); }
  for (const m of text.matchAll(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));/gi)) {
    const cp = m[1] ? parseInt(m[1], 16) : m[2] ? +m[2] : NAMED[m[3]];
    if (cp && isIcon(cp)) found.push(`${m[0]} (U+${cp.toString(16).toUpperCase()})`);
  }
  return [...new Set(found)];
}

