// Story W6, first step (ADR-0014): each category offers its feed by email through a link to a
// reader-side feed-to-email service. No test reaches the network.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ORIGIN = "http://127.0.0.1:4319/site/";

test("a category page links to email for exactly that category's feed", async ({ page }) => {
  await page.goto("categories/music/");
  const link = page.getByRole("link", { name: "get it by email" });
  await expect(link).toHaveCount(1);
  const u = new URL((await link.getAttribute("href")) ?? "");
  expect(`${u.origin}${u.pathname}`).toBe("https://feedrabbit.com/subscriptions/new");
  expect(u.searchParams.get("url")).toBe(`${ORIGIN}categories/music/feed.xml`);
  // The feed it names is real.
  const feed = await page.request.get(`categories/music/feed.xml`);
  expect(feed.ok()).toBe(true);
  expect(await feed.text()).toContain("<feed");
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations).toEqual([]);
});

test("a tag page has no email link, and every page's footer offers the whole site by email", async ({ page }) => {
  await page.goto("tags/cello/");
  await expect(page.getByRole("link", { name: "get it by email" })).toHaveCount(0);
  const whole = page.locator(".follow").getByRole("link", { name: "by email" });
  const u = new URL((await whole.getAttribute("href")) ?? "");
  expect(u.searchParams.get("url")).toBe(`${ORIGIN}feed.xml`);
});
