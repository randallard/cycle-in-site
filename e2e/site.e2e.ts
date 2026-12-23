import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const PAGES = [
  "",
  "posts/2026-12-10-cello-scales/",
  "posts/2026-12-12-cello-scales-again/",
  "items/cello-scales/",
  "categories/music/",
  "tags/cello/",
  "follow/",
  "not-a-page/",
];

// The tests never reach the network: a YouTube embed gets a stand-in page, so axe checks our
// markup (the iframe's title) and not the player YouTube serves, which we can't change.
test.beforeEach(async ({ page }) => {
  await page.route("https://www.youtube-nocookie.com/**", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<!doctype html><html lang="en"><title>Video</title><p>Video stand-in</p></html>',
    }),
  );
});

async function axe(page: Page): Promise<void> {
  const result = await new AxeBuilder({ page }).analyze();
  expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

test("every kind of page passes axe", async ({ page }) => {
  for (const path of PAGES) {
    await page.goto(path);
    await axe(page);
  }
});

test("home lists the posts newest first, with categories and tags", async ({ page }) => {
  await page.goto("");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Fixture site");
  const posts = page.locator(".posts .p-name");
  await expect(posts).toHaveText(["Licence renewed", "Cleaner shifts", "Cello scales: two octaves"]);
  // "music" and "Music" are one category, named as the newest post spells it.
  const categories = page.locator("section", { has: page.getByRole("heading", { name: "Categories" }) });
  await expect(categories.locator(".groups > li > a:first-child")).toHaveText(["home", "Music"]);
  await expect(page.locator("footer")).toContainText("Made with cycle-in");
});

test("a post shows its video, its notes as text, and links to its item", async ({ page }) => {
  await page.goto("posts/2026-12-10-cello-scales/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cello scales: two octaves");
  await expect(page.locator("iframe[title='Video: Cello scales: two octaves']")).toHaveAttribute(
    "src",
    "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
  );
  await expect(page.locator(".e-content")).toContainText("<script>alert(1)</script> stays text.");
  await expect(page.locator('a[href^="javascript:"]')).toHaveCount(0);
  await page.getByRole("link", { name: "Cello scales" }).last().click();
  await expect(page).toHaveURL(/items\/cello-scales\/$/);
  await expect(page.locator(".posts .p-name")).toHaveText(["Cleaner shifts", "Cello scales: two octaves"]);
});

test("a post is signed by its own author, or the site's (ADR-0016)", async ({ page, request }) => {
  await page.goto("posts/2026-12-13-renew-licence/");
  await expect(page.locator(".meta .p-author")).toHaveText("Sam Partner");
  await page.goto("posts/2026-12-10-cello-scales/");
  await expect(page.locator(".meta .p-author")).toHaveText("Test Author");
  const feed = await (await request.get("feed.xml")).text();
  const entry = feed.split("<entry>").find((e) => e.includes("Licence renewed")) ?? "";
  expect(entry).toContain("<author><name>Sam Partner</name></author>");
});

test("a post's image is served with its alt text", async ({ page }) => {
  await page.goto("posts/2026-12-12-cello-scales-again/");
  const img = page.getByRole("img", { name: "Left hand at the fourth-position shift" });
  await expect(img).toBeVisible();
  expect(await img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
});

test("every feed parses as XML and has the right entries", async ({ page, request }) => {
  const feeds: Record<string, number> = {
    "feed.xml": 3,
    "categories/music/feed.xml": 2,
    "categories/home/feed.xml": 1,
    "tags/cello/feed.xml": 2,
    "tags/technique/feed.xml": 1,
  };
  await page.goto("");
  for (const [path, entries] of Object.entries(feeds)) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    const xml = await res.text();
    const parsed = await page.evaluate((text) => {
      const doc = new DOMParser().parseFromString(text, "application/xml");
      return { error: doc.querySelector("parsererror") !== null, entries: doc.getElementsByTagName("entry").length };
    }, xml);
    expect(parsed, path).toEqual({ error: false, entries });
  }
});

test("an unknown address shows the not-found page", async ({ page }) => {
  const res = await page.goto("nothing/here/");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Not found");
});
