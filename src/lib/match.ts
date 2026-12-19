import { lev } from './srs';

const CONTR: [RegExp, string][] = [
  [/\bi'm\b/g, 'i am'], [/\byou're\b/g, 'you are'], [/\bwe're\b/g, 'we are'], [/\bthey're\b/g, 'they are'],
  [/\bit's\b/g, 'it is'], [/\bthat's\b/g, 'that is'], [/\bwhat's\b/g, 'what is'], [/\bwhere's\b/g, 'where is'],
  [/\bthere's\b/g, 'there is'], [/\bhow's\b/g, 'how is'], [/\blet's\b/g, 'let us'],
  [/\bi'd\b/g, 'i would'], [/\bi'll\b/g, 'i will'], [/\bwe'll\b/g, 'we will'], [/\bi've\b/g, 'i have'],
  [/\bcan't\b/g, 'can not'], [/\bcannot\b/g, 'can not'], [/\bwon't\b/g, 'will not'], [/\b(\w+)n't\b/g, '$1 not'],
  [/\bim\b/g, 'i am'], [/\bdont\b/g, 'do not'], [/\bdoesnt\b/g, 'does not'], [/\bcant\b/g, 'can not'],
  [/\bwhats\b/g, 'what is'], [/\bwheres\b/g, 'where is'], [/\blets\b/g, 'let us'], [/\bive\b/g, 'i have'], [/\bid\b/g, 'i would'], [/\bthats\b/g, 'that is'], [/\byoure\b/g, 'you are'],
  [/\bfavorite\b/g, 'favourite'], [/\bcolor\b/g, 'colour'], [/\bok\b/g, 'okay'],
];

/** Zamienia zdanie na listę słów: małe litery, bez interpunkcji, rozwinięte skróty. */
export function words(s: string): string[] {
  let t = s.toLowerCase().replace(/[’`]/g, "'");
  for (const [r, v] of CONTR) t = t.replace(r, v);
  return t.replace(/[^a-z0-9' ]+/g, ' ').replace(/'/g, '').split(/\s+/).filter(Boolean);
}

/** Odległość edycyjna na słowach, z tolerancją drobnych literówek w słowie. */
function wordDist(a: string[], b: string[]) {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const x = a[i - 1], y = b[j - 1];
      const same = x === y ? 0 : y.length > 4 && lev(x, y) <= 1 ? 0.25 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + same);
    }
  return d[a.length][b.length];
}

export type Match = {
  score: 0 | 1 | 2; // 0 źle, 1 prawie, 2 dobrze
  target: string; // najbliższa poprawna wersja
  missing: string[]; // słowa wzorca, których zabrakło
  extra: string[]; // słowa, których we wzorcu nie ma
};

export function matchAnswer(said: string, answers: string[]): Match {
  const s = words(said);
  let best: Match = { score: 0, target: answers[0], missing: [], extra: [] };
  let bestRatio = Infinity;
  for (const a of answers) {
    const t = words(a);
    const ratio = wordDist(s, t) / Math.max(1, t.length);
    if (ratio < bestRatio) {
      bestRatio = ratio;
      const sSet = new Set(s), tSet = new Set(t);
      best = {
        score: ratio < 0.13 ? 2 : ratio <= 0.34 ? 1 : 0,
        target: a,
        missing: t.filter(w => !sSet.has(w)),
        extra: s.filter(w => !tSet.has(w)),
      };
    }
  }
  return best;
}
