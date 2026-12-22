import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  MATCH_THRESHOLD,
  dateCloseness,
  jaccard,
  keywords,
  matchScore,
  rankMatches,
  type MatchableItem,
} from "../../src/lib/matching";

const day = (d: string) => new Date(`${d}T10:00:00Z`);

const lostEarphones: MatchableItem = {
  kind: "lost",
  category: "Electronics",
  title: "Black boAt earphones",
  description: "Lost my black boAt Airdopes in a white case near the reading area.",
  location: "Library, 2nd floor",
  date: day("2026-12-20"),
};

const foundEarphones: MatchableItem = {
  kind: "found",
  category: "Electronics",
  title: "Found earphones (boAt)",
  description: "White case with black earbuds, left on a table.",
  location: "Library",
  date: day("2026-12-21"),
};

describe("keywords", () => {
  it("lower-cases, drops stop-words and punctuation", () => {
    assert.deepEqual([...keywords("The Black, boAt earphones!")].sort(), ["black", "boat", "earphone"]);
  });

  it("keeps short but useful words like ID", () => {
    assert.ok(keywords("Lost my ID card").has("id"));
  });

  it("stems simple plurals", () => {
    assert.ok(keywords("keys").has("key"));
    assert.ok(keywords("bottles").has("bottle"));
  });
});

describe("jaccard", () => {
  it("is 1 for identical sets and 0 for disjoint ones", () => {
    assert.equal(jaccard(new Set(["a", "b"]), new Set(["a", "b"])), 1);
    assert.equal(jaccard(new Set(["a"]), new Set(["b"])), 0);
  });

  it("handles empty sets", () => {
    assert.equal(jaccard(new Set(), new Set(["a"])), 0);
  });
});

describe("dateCloseness", () => {
  it("is 1 on the same day and 0 after two weeks", () => {
    assert.equal(dateCloseness(day("2026-12-20"), day("2026-12-20")), 1);
    assert.equal(dateCloseness(day("2026-12-01"), day("2026-12-20")), 0);
  });

  it("does not care which date comes first", () => {
    assert.equal(dateCloseness(day("2026-12-20"), day("2026-12-27")), dateCloseness(day("2026-12-27"), day("2026-12-20")));
  });
});

describe("matchScore", () => {
  it("scores the same object highly", () => {
    assert.ok(matchScore(lostEarphones, foundEarphones) >= 0.45);
  });

  it("is symmetric", () => {
    assert.equal(matchScore(lostEarphones, foundEarphones), matchScore(foundEarphones, lostEarphones));
  });

  it("never matches two lost (or two found) posts", () => {
    assert.equal(matchScore(lostEarphones, { ...foundEarphones, kind: "lost" }), 0);
  });

  it("never matches across categories", () => {
    assert.equal(matchScore(lostEarphones, { ...foundEarphones, category: "Bags" }), 0);
  });

  it("needs at least one shared word, not just the same place and day", () => {
    const charger = { ...foundEarphones, title: "Phone charger", description: "Type-C charger.", location: "Library 2nd floor" };
    assert.equal(matchScore(lostEarphones, charger), 0);
  });

  it("gives a lower score when the dates are far apart", () => {
    const old = { ...foundEarphones, date: day("2026-10-01") };
    assert.ok(matchScore(lostEarphones, old) < matchScore(lostEarphones, foundEarphones));
  });
});

describe("rankMatches", () => {
  it("drops weak matches and sorts the best first", () => {
    const weak = { ...foundEarphones, title: "Black cable", description: "A cable.", location: "Canteen", date: day("2026-11-01") };
    const unrelated = { ...foundEarphones, title: "Casio calculator", description: "Scientific calculator.", location: "Room 503" };
    const ranked = rankMatches(lostEarphones, [weak, unrelated, foundEarphones]);
    assert.equal(ranked[0].item, foundEarphones);
    assert.ok(ranked.every((m) => m.score >= MATCH_THRESHOLD));
    assert.ok(!ranked.some((m) => m.item === unrelated));
  });

  it("respects the limit", () => {
    const many = Array.from({ length: 10 }, () => foundEarphones);
    assert.equal(rankMatches(lostEarphones, many, 3).length, 3);
  });
});
