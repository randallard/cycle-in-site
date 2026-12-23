import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { dayOfMonth, displayDate, esc, monthHeading, slugify, SLUG } from "./text.ts";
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

describe("monthHeading and dayOfMonth", () => {
  it("read the author's own date, whatever the offset", () => {
    expect(monthHeading("2026-12-31T23:30:00-08:00")).toBe("December 2026");
    expect(dayOfMonth("2026-12-31T23:30:00-08:00")).toBe("31");
    expect(monthHeading("2027-01-05T08:00:00Z")).toBe("January 2027");
    expect(dayOfMonth("2027-01-05T08:00:00Z")).toBe("5");
  });
  it("agree with displayDate for every valid date", () => {
    fc.assert(
      fc.property(fc.date({ min: new Date("1970-01-01"), max: new Date("2999-12-31"), noInvalidDate: true }), (d) => {
        const iso = d.toISOString();
        const [day, mon, year] = displayDate(iso).split(" ");
        expect(dayOfMonth(iso)).toBe(day);
        expect(monthHeading(iso).startsWith(mon ?? "?")).toBe(true);
        expect(monthHeading(iso).endsWith(` ${year ?? "?"}`)).toBe(true);
      }),
    );
  });
});
