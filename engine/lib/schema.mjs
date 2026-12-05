// The vocabulary. One place, used by validation, did-you-mean, the cheat sheet test and the compiler.
export const BRAND = ['name', 'ink', 'paper', 'accent', 'a2', 'a3', 'display', 'text', 'mono', 'radius', 'unit', 'seed', 'canvas', 'tone'];
export const LAYOUT = ['area', 'at', 'rot', 'z', 'w', 'h', 'pad', 'gap', 'flow', 'align', 'radius'];
export const PAINT = ['bg', 'fg', 'tint', 'tone', 'art', 'src', 'seed', 'live', 'glass', 'ribs'];
export const TREAT = ['halftone', 'dither', 'inks', 'pixel', 'ascii', 'glyphs', 'strips', 'posterize', 'crest', 'motion', 'spin', 'fringe', 'grain', 'neg', 'angle', 'zoom', 'light', 'pan'];
export const TEXT = ['size', 'weight', 'track', 'lead', 'caps', 'fit', 'invert'];
export const GLOBAL = new Set(['id', 'class', 'style', 'title', 'hidden', 'lang', 'role', 'tabindex', ...LAYOUT, ...PAINT, ...TREAT, ...TEXT]);

export const SUBJECTS = ['drape', 'petals', 'dunes', 'clouds', 'hills', 'sea', 'orb', 'arch', 'bust', 'city', 'stone', 'ribbons', 'aurora'];
export const FIELDS = ['mesh', 'blur', 'liquid', 'radial', 'bands', 'banding', 'volume'];
export const ARTS = [...SUBJECTS, ...FIELDS, 'image'];
export const FRAME_KINDS = ['desktop', 'phone', 'poster', 'icon', 'card', 'sign'];
export const BUTTON_KINDS = ['solid', 'accent', 'ghost', 'outline', 'glass'];
export const LOGO_SHOW = ['full', 'mark', 'word', 'grid', 'space', 'min', 'mono', 'on', 'lockup'];
export const DITHERS = ['bayer2', 'bayer4', 'bayer8', 'noise'];
export const TOKENS = ['ink', 'paper', 'accent', 'a2', 'a3', 'dim', 'line'];

// Nori tags -> own attributes (global ones are implied). void = never has children.
export const TAGS = {
  nori: { own: BRAND },
  variant: { own: BRAND },
  mark: { own: ['module'] },
  page: { own: [] }, board: { own: ['areas', 'cols', 'rows'] }, panel: { own: [] }, row: { own: [] }, col: { own: [] },
  frame: { own: ['kind', 'chrome', 'url'] },
  scatter: { own: [] }, w: { own: [] },
  pic: { own: [], void: true }, art: { own: [] },
  nav: { own: ['pill'] }, logo: { own: ['show'] },
  button: { own: ['kind', 'icon', 'end'] },
  icon: { own: ['name'], void: true }, avatar: { own: ['name'], void: true },
  field: { own: ['label', 'value', 'icon', 'placeholder'], void: true },
  item: { own: ['icon', 'title', 'sub', 'meta', 'active'], void: true },
  rail: { own: [] }, sidebar: { own: [] }, tabs: { own: [] }, tab: { own: ['active'] },
  chart: { own: ['kind', 'data'], void: true }, metric: { own: ['label', 'value', 'delta'], void: true },
  statusbar: { own: ['time'], void: true }, swatches: { own: [], void: true }, specimen: { own: [], void: true },
};
export const VOID_NORI = new Set(Object.entries(TAGS).filter(([, v]) => v.void).map(([k]) => k));

export const HTML_TAGS = new Set(`a abbr address article aside audio b bdi bdo blockquote body br button canvas caption cite code col colgroup data dd del details dfn dialog div dl dt em fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hgroup hr i iframe img input ins kbd label legend li main map mark menu meter nav ol optgroup option output p picture pre progress q rp rt ruby s samp section select small source span strong style sub summary sup svg table tbody td template textarea tfoot th thead time title tr u ul var video wbr`.split(' '));
export const HTML_ATTRS = new Set(`href src alt width height type name value placeholder target rel colspan rowspan for loading decoding srcset sizes media poster controls autoplay loop muted playsinline start reversed open datetime cite checked disabled selected required readonly maxlength min max step dir translate draggable`.split(' '));
export const SVG_NS_ROOT = 'svg';
// Nori-only tag names that shadow HTML ones: <nav>, <button>, <label>?, <mark> are Nori vocabulary here.

export const TEXT_SIZES = { xs: 12, sm: 14, base: 16, md: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 30, '4xl': 36, '5xl': 48, '6xl': 60, '7xl': 72, '8xl': 96, '9xl': 128 };
export const SPACE = { none: 0, xs: 0.5, sm: 1, md: 2, lg: 3, xl: 4, '2xl': 6, '3xl': 8 };
export const RADII = { none: 0, sm: 0.4, md: 0.7, lg: 1, xl: 1.5, '2xl': 2 };
export const WEIGHTS = { thin: 100, extralight: 200, light: 300, normal: 400, regular: 400, medium: 500, semibold: 600, bold: 700, extrabold: 800, black: 900 };
export const TRACKS = { tighter: '-0.05em', tight: '-0.025em', normal: '0', wide: '0.025em', wider: '0.05em', widest: '0.1em' };
export const LEADS = { none: 1, tight: 1.25, snug: 1.375, normal: 1.5, relaxed: 1.625, loose: 2 };
export const ALIGN_WORDS = ['top', 'bottom', 'left', 'right', 'center', 'between', 'stretch'];
export const AT_WORDS = ['top', 'bottom', 'left', 'right', 'center'];
export const ALL_TAGS = [...Object.keys(TAGS), ...HTML_TAGS];
