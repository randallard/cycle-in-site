import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { parseConfig } from "./config.ts";
import { DEFAULT_EMAIL_LINK, emailLink, emailLinkProblem } from "./email.ts";

describe("emailLink (story W6, ADR-0014)", () => {
  it("puts any feed address into the link whole: the service reads back exactly that address", () => {
    fc.assert(
      fc.property(fc.webUrl({ withQueryParameters: true, withFragments: true }), (feed) => {
        const u = new URL(emailLink(DEFAULT_EMAIL_LINK, feed));
        expect(u.origin + u.pathname).toBe("https://feedrabbit.com/subscriptions/new");
        expect([...u.searchParams.keys()]).toEqual(["url"]);
        expect(u.searchParams.get("url")).toBe(feed);
        expect(u.hash).toBe("");
      }),
    );
  });

  it("works for another service's template too", () => {
    expect(emailLink("https://mail.example/add?feed={feed}&daily=1", "https://s.example/a b/feed.xml")).toBe(
      "https://mail.example/add?feed=https%3A%2F%2Fs.example%2Fa%20b%2Ffeed.xml&daily=1",
    );
  });

  it("accepts the default and refuses a template without exactly one {feed}, or not on https", () => {
    expect(emailLinkProblem(DEFAULT_EMAIL_LINK)).toBeNull();
    expect(emailLinkProblem("https://feedrabbit.com/")).toMatch(/exactly once/);
    expect(emailLinkProblem("https://x.example/?a={feed}&b={feed}")).toMatch(/exactly once/);
    expect(emailLinkProblem("http://x.example/?a={feed}")).toMatch(/https/);
    expect(emailLinkProblem("javascript:alert(1)//{feed}")).toMatch(/https/);
    expect(emailLinkProblem("not a link {feed}")).toMatch(/full web address/);
  });
});

describe("site.yaml's email_link", () => {
  const read = (yaml: string) => parseConfig(yaml, ["plain"]);

  it("defaults to the Feedrabbit link, turns off with false, and takes another https template", () => {
    const d = read("");
    expect(d.ok && d.value.emailLink).toBe(DEFAULT_EMAIL_LINK);
    const off = read("email_link: false");
    expect(off.ok && off.value.emailLink).toBeNull();
    const other = read('email_link: "https://mail.example/add?feed={feed}"');
    expect(other.ok && other.value.emailLink).toBe("https://mail.example/add?feed={feed}");
  });

  it("refuses anything else, saying why", () => {
    for (const bad of ["email_link: true", "email_link: 3", 'email_link: "https://mail.example/"', 'email_link: "http://m.example/?f={feed}"']) {
      const r = read(bad);
      expect(r.ok, bad).toBe(false);
      if (!r.ok) expect(r.errors.join(" "), bad).toMatch(/email_link/);
    }
  });
});
