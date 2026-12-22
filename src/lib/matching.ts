// Smart matching between lost and found posts.
// Pure functions only (no database), so they are easy to unit-test.

export type MatchableItem = {
  kind: "lost" | "found";
  category: string;
  title: string;
  description: string;
  location: string;
  date: Date;
};

const STOPWORDS = new Set(
  (
    "the and for with from that this was were has have had are not but you your our its into " +
    "near left lost found item please someone anyone any some got very also there here when where " +
    "which who what about after before during today yesterday around inside outside one two " +
    "in on at of to is it an my me we he she as by or if so up no do be am"
  ).split(" "),
);

// Very small stemmer: "keys" -> "key", "bottles" -> "bottle", "charging" -> "charg".
function stem(word: string) {
  if (word.length > 5 && word.endsWith("ing")) return word.slice(0, -3);
  if (word.length > 4 && word.endsWith("es") && /(ch|sh|x|ss)es$/.test(word)) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

/** Turns text into a set of useful keywords. */
export function keywords(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w)) // 2 letters keeps words like "id"
    .map(stem);
  return new Set(words);
}

/** Share of keywords two sets have in common, from 0 (none) to 1 (identical). */
export function jaccard(a: Set<string>, b: Set<string>) {
  if (a.size === 0 || b.size === 0) return 0;
  let common = 0;
  for (const w of a) if (b.has(w)) common++;
  return common / (a.size + b.size - common);
}

const DAY = 86_400_000;
export const MAX_DAYS_APART = 14;

/** 1 when the dates are the same day, falling to 0 at MAX_DAYS_APART days apart. */
export function dateCloseness(a: Date, b: Date) {
  const days = Math.abs(a.getTime() - b.getTime()) / DAY;
  return Math.max(0, 1 - days / MAX_DAYS_APART);
}

function itemText(item: MatchableItem) {
  return `${item.title} ${item.title} ${item.description}`; // title counts twice: it matters more
}

/**
 * How likely `b` is the same object as `a`, from 0 to 1.
 * Only a lost item and a found item in the same category can match at all.
 */
export function matchScore(a: MatchableItem, b: MatchableItem) {
  if (a.kind === b.kind || a.category !== b.category) return 0;
  const text = jaccard(keywords(itemText(a)), keywords(itemText(b)));
  const place = jaccard(keywords(a.location), keywords(b.location));
  const time = dateCloseness(a.date, b.date);
  if (text === 0) return 0; // same place or day alone is not enough: the objects must sound alike
  return Math.round((0.6 * text + 0.15 * place + 0.25 * time) * 100) / 100;
}

export const MATCH_THRESHOLD = 0.2;

/** Best matches for `item` among `candidates`, highest score first. */
export function rankMatches<T extends MatchableItem>(item: MatchableItem, candidates: T[], limit = 5) {
  return candidates
    .map((c) => ({ item: c, score: matchScore(item, c) }))
    .filter((m) => m.score >= MATCH_THRESHOLD)
    .sort((x, y) => y.score - x.score)
    .slice(0, limit);
}
