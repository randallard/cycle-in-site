import { describe, expect, it } from "vitest";
import { parsePost } from "./post.ts";

const header = (lines: string, body = "Notes."): string => `---\n${lines}\n---\n${body}`;
const good = [
  'title: "Cello scales: two octaves"',
  "date: 2026-12-13T14:20:00-08:00",
  "item: cello-scales",
  "category: music",
  "format: 1",
].join("\n");
const errorsOf = (dir: string, src: string): readonly string[] => {
  const r = parsePost(dir, src);
  return r.ok ? [] : r.errors;
};

describe("parsePost (ADR-0012)", () => {
  it("reads a minimal post, with defaults for the optional fields", () => {
    const r = parsePost("2026-12-13-cello-scales", header(good));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value).toMatchObject({
      title: "Cello scales: two octaves",
      item: "cello-scales",
      itemName: "cello scales",
      category: "music",
      categorySlug: "music",
      tags: [],
      video: null,
      images: [],
      body: "Notes.",
    });
  });

  it("reads the optional fields, and merges tags that share a slug", () => {
    const r = parsePost(
      "2026-12-13-cello-scales",
      header(`${good}\nitem_name: Cello scales\ntags: [Cello, cello, technique, 2026]\nvideo: https://youtu.be/dQw4w9WgXcQ\nimages:\n  - file: a.jpg\n    alt: A hand`),
    );
    expect(r.ok && r.value.tags.map((t) => t.slug)).toEqual(["cello", "technique", "2026"]);
    expect(r.ok && r.value.images).toEqual([{ file: "a.jpg", alt: "A hand" }]);
    expect(r.ok && r.value.itemName).toBe("Cello scales");
  });

  it("reads format 2's author (ADR-0016), and format 1 has none", () => {
    const two = parsePost("2026-12-13-cello-scales", header(`${good.replace("format: 1", "format: 2")}\nauthor: Sam Partner`));
    expect(two.ok && two.value.author).toBe("Sam Partner");
    const one = parsePost("2026-12-13-cello-scales", header(good));
    expect(one.ok && one.value.author).toBeNull();
    const twoWithout = parsePost("2026-12-13-cello-scales", header(good.replace("format: 1", "format: 2")));
    expect(twoWithout.ok && twoWithout.value.author).toBeNull();
  });

  it.each([
    ["title", /`title` is missing/],
    ["date", /`date` is missing/],
    ["item", /`item` is missing/],
    ["category", /`category` is missing/],
    ["format", /`format` is missing/],
  ])("names a missing %s, with the file", (field, message) => {
    const lines = good.split("\n").filter((l) => !l.startsWith(`${field}:`)).join("\n");
    const errors = errorsOf("2026-12-13-x", header(lines));
    expect(errors.some((e) => e.startsWith("2026-12-13-x/index.md: ") && message.test(e))).toBe(true);
  });

  it.each([
    ["an unknown field", `${good}\ncolour: blue`, /unknown field `colour`/],
    ["a date with no offset", good.replace("-08:00", ""), /`date` must be/],
    ["a format it doesn't know", good.replace("format: 1", "format: 3"), /`format: 3` isn't one/],
    ["an author in format 1", `${good}\nauthor: Sam`, /`author` needs `format: 2`/],
    ["an empty author", `${good.replace("format: 1", "format: 2")}\nauthor: ""`, /`author` is empty/],
    ["an item that isn't a slug", good.replace("item: cello-scales", "item: Cello Scales"), /`item` must be a slug/],
    ["a video that isn't a web link", `${good}\nvideo: javascript:alert(1)`, /`video` must be a web link/],
    ["an image without alt text", `${good}\nimages:\n  - file: a.jpg`, /needs `alt` text/],
    ["an image outside the folder", `${good}\nimages:\n  - file: ../a.jpg\n    alt: x`, /must be a picture file in the post's own folder/],
    ["tags that aren't a list", `${good}\ntags: cello`, /`tags` must be a list/],
  ])("refuses %s", (_name, src, message) => {
    expect(errorsOf("2026-12-13-x", header(src)).some((e) => message.test(e))).toBe(true);
  });

  it("refuses a file with no header, and a badly named folder", () => {
    expect(errorsOf("2026-12-13-x", "Just notes.").some((e) => /no header block/.test(e))).toBe(true);
    expect(errorsOf("Cello Scales", header(good)).some((e) => /folder name/.test(e))).toBe(true);
  });
});
