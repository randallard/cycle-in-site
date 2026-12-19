import { describe, expect, it } from "vitest";
import { parseConfig, titleFromRepo } from "./config.ts";

const read = (yaml: string, repo = {}) => {
  const r = parseConfig(yaml, ["plain"], repo);
  if (!r.ok) throw new Error(r.errors.join("; "));
  return r.value;
};

describe("title, author and description", () => {
  const repo = { name: "RKhetlyr-Quests", description: "Stuff I'm doing to stay limber", owner: "randallard" };

  it("come from the repo when site.yaml leaves them out", () => {
    const c = read("theme: plain", repo);
    expect([c.title, c.author, c.description]).toEqual(["RKhetlyr Quests", "randallard", "Stuff I'm doing to stay limber"]);
  });
  it("come from site.yaml when it gives them", () => {
    const c = read("title: Quests\nauthor: Ryan\ndescription: Limber.", repo);
    expect([c.title, c.author, c.description]).toEqual(["Quests", "Ryan", "Limber."]);
  });
  it("fall back to the template's own when the repo says nothing (no About, or a local build)", () => {
    for (const r of [{}, { name: "", description: "  ", owner: "" }, { name: "x", description: undefined }]) {
      const c = read("", r);
      expect(c.author).toBe("Anonymous");
      expect(c.description).toBe("Posts published from cycle-in.");
    }
    expect(read("").title).toBe("My cycle-in site");
  });
  it("read a repo name as words", () => {
    expect(titleFromRepo("my-cycle-in")).toBe("my cycle in");
    expect(titleFromRepo("RKhetlyr-Quests")).toBe("RKhetlyr Quests");
    expect(titleFromRepo("me.github.io")).toBe("me github io");
    expect(read("", { name: "---" }).title).toBe("My cycle-in site");
  });
});
