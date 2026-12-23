// Story W6 (ADR-0018, after ADR-0014): the Follow page offers the whole site and each category by
// email, through links to a reader-side feed-to-email service. No test reaches the network.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ORIGIN = "http://127.0.0.1:4319/site/";

test("a category page has one Follow link, to its own row on the Follow page", async ({ page }) => {
  await page.goto("categories/music/");
  await page.getByRole("link", { name: "Follow Music" }).click();
  await expect(page).toHaveURL(/follow\/#cat-music$/);
  const row = page.locator("#cat-music");
  await expect(row).toContainText("Music");
  const u = new URL((await row.getByRole("link", { name: "Music by email" }).getAttribute("href")) ?? "");
  expect(`${u.origin}${u.pathname}`).toBe("https://feedrabbit.com/subscriptions/new");
  expect(u.searchParams.get("url")).toBe(`${ORIGIN}categories/music/feed.xml`);
  // The feed it names is real, and so is the row's own feed link.
  const feed = await page.request.get("categories/music/feed.xml");
  expect(await feed.text()).toContain("<feed");
  await expect(row.getByRole("link", { name: "Music in a feed reader" })).toHaveAttribute("href", "/site/categories/music/feed.xml");
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations).toEqual([]);
});

test("the Follow page offers the whole site by email and by feed, and every footer links to it", async ({ page }) => {
  await page.goto("tags/cello/");
  await expect(page.getByRole("link", { name: /by email/ })).toHaveCount(0);
  await page.locator(".follow").getByRole("link", { name: "Follow this site" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Follow Fixture site");
  const u = new URL((await page.getByRole("link", { name: "Get every post by email" }).getAttribute("href")) ?? "");
  expect(u.searchParams.get("url")).toBe(`${ORIGIN}feed.xml`);
  await expect(page.locator(".feed-url")).toHaveText(`${ORIGIN}feed.xml`);
});
