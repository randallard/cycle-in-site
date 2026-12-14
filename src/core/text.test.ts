import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { displayDate, esc, slugify, SLUG } from "./text.ts";
import { youtubeId } from "./video.ts";

describe("esc", () => {
  it("leaves no markup characters and no characters XML forbids", () => {
    fc.assert(
      fc.property(fc.string({ unit: "binary" }), (s) => {
        // eslint-disable-next-line no-control-regex
        expect(esc(s)).not.toMatch(/[<>"']|&(?!amp;|lt;|gt;|quot;|#39;)|[\u0000-\u0008\u000B\u000C\u000E-\u001F]/);
      }),
    );
  });
});

describe("slugify", () => {
  it("always gives a slug", () => {
    fc.assert(fc.property(fc.string(), (s) => SLUG.test(slugify(s))));
  });
  it("folds accents and case", () => {
    expect(slugify("Café Practice!")).toBe("cafe-practice");
  });
});

describe("displayDate", () => {
  it("shows the author's own date, whatever the build machine's zone", () => {
    expect(displayDate("2026-12-13T23:30:00-08:00")).toBe("13 Dec 2026");
  });
});

describe("youtubeId", () => {
  it.each([
    ["https://youtu.be/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10", "dQw4w9WgXcQ"],
    ["https://youtube.com/shorts/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://vimeo.com/1234", null],
    ["https://youtu.be/not-an-id", null],
  ])("%s → %s", (url, id) => {
    expect(youtubeId(url)).toBe(id);
  });
});
