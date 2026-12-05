// "Did you mean" suggestions (Damerau-ish Levenshtein, small candidate lists).
export function distance(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j), cur = new Array(n + 1);
  for (let i = 1; i <= m; i++) {
    cur[0] = i;
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    [prev, cur] = [cur, prev];
  }
  return prev[n];
}
export function didYouMean(word, list) {
  word = String(word).toLowerCase(); let best = null, bd = Infinity;
  for (const c of list) {
    const l = c.toLowerCase(); let d = distance(word, l);
    if (l.startsWith(word) || word.startsWith(l)) d = Math.min(d, 1);
    if (d < bd) { bd = d; best = c; }
  }
  const limit = Math.max(2, Math.floor(word.length / 3));
  return best && bd <= limit ? best : null;
}
