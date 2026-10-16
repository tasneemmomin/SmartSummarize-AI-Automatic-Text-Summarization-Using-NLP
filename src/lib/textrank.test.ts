import { describe, it, expect } from "vitest";
import { textRankSummarize, targetSentenceCount, similarity, normalize } from "./textrank";
import { computeStats, splitSentences } from "./text-stats";

const TEXT =
  "Solar panels convert sunlight into electricity. The weather was cloudy yesterday. Solar electricity is clean and renewable energy. Many homes now install solar panels to produce electricity. My cat likes to sleep. Renewable energy from solar panels reduces electricity bills.";

describe("TextRank", () => {
  it("splits sentences", () => {
    expect(splitSentences(TEXT)).toHaveLength(6);
  });
  it("selects central sentences, not just the first ones, in original order", () => {
    const r = textRankSummarize(TEXT, "medium");
    expect(r.selected).toHaveLength(2);
    expect(r.selected).not.toContain(1);
    expect(r.selected).not.toContain(4);
    expect([...r.selected].sort((a, b) => a - b)).toEqual(r.selected);
  });
  it("length option changes sentence count", () => {
    expect(targetSentenceCount(20, "short")).toBe(3);
    expect(targetSentenceCount(20, "medium")).toBe(6);
    expect(targetSentenceCount(20, "detailed")).toBe(10);
  });
  it("similarity of unrelated sentences is zero", () => {
    expect(similarity(normalize("My cat sleeps."), normalize("Solar panels work."))).toBe(0);
  });
  it("computes compression", () => {
    expect(computeStats("one two three four five six seven eight nine ten", "one two").compression).toBe(80);
  });
});
