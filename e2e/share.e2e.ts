// Story W5 (ADR-0019, after ADR-0013): one row of share links on every post, the rest under More….
// Links work without script; the share module adds Copy link, the Mastodon server box and Copy
// caption. No test reaches the network.
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const POST = "posts/2026-12-12-cello-scales-again/";
const ORIGIN = "http://127.0.0.1:4319/site/";

const share = (page: Page) => page.locator("section.share");
const more = async (page: Page): Promise<void> => {
  await share(page).getByText("More…", { exact: true }).click();
};

test("a post's share links open each platform's post box with its title and address", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(POST);
  const links = share(page).locator(".share-links a");
  // Three in the row; Threads and Pinterest under More….
  await expect(share(page).locator(".share-row > .share-links a")).toHaveText(["Bluesky", "Facebook", "X"]);
  await expect(links).toHaveText(["Bluesky", "Facebook", "X", "Threads", "Pinterest"]);
  await more(page);
  const url = `${ORIGIN}${POST}`;
  const href = async (name: string): Promise<URL> => new URL((await share(page).getByRole("link", { name, exact: true }).getAttribute("href")) ?? "");
  expect((await href("Facebook")).searchParams.get("u")).toBe(url);
  const x = await href("X");
  expect(`${x.origin}${x.pathname}`).toBe("https://x.com/intent/post");
  expect([x.searchParams.get("text"), x.searchParams.get("url")]).toEqual(["Cleaner shifts", url]);
  expect((await href("Bluesky")).searchParams.get("text")).toBe(`Cleaner shifts ${url}`);
  expect((await href("Threads")).searchParams.get("url")).toBe(url);
  expect((await href("Pinterest")).searchParams.get("media")).toBe(`${url}shift.png`);
  for (const a of await links.all()) {
    await expect(a).toHaveAttribute("target", "_blank");
    await expect(a).toHaveAttribute("rel", "noopener noreferrer");
  }
  // The module loaded: the Mastodon box is shown.
  await expect(share(page).locator("form.share-mastodon")).toBeVisible();
  expect(errors).toEqual([]);
});

test("a post without images has no Pinterest link", async ({ page }) => {
  await page.goto("posts/2026-12-10-cello-scales/");
  await expect(share(page).locator(".share-links a")).toHaveText(["Bluesky", "Facebook", "X", "Threads"]);
});

test("Mastodon asks which server, refuses a bad one, shares there, and remembers it", async ({ page, context }) => {
  await context.route("https://mastodon.example/**", (route) => route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Share</title>" }));
  await page.goto(POST);
  await more(page);
  const box = share(page).locator("form.share-mastodon");
  await box.getByLabel("Mastodon server").fill("not a server");
  await box.getByRole("button", { name: "Share on Mastodon" }).click();
  await expect(box.getByRole("alert")).toHaveText("That isn't a server name. It looks like mastodon.social.");
  await box.getByLabel("Mastodon server").fill("@me@Mastodon.Example");
  const [popup] = await Promise.all([page.waitForEvent("popup"), box.getByRole("button", { name: "Share on Mastodon" }).click()]);
  const u = new URL(popup.url());
  expect(`${u.origin}${u.pathname}`).toBe("https://mastodon.example/share");
  expect(u.searchParams.get("text")).toBe(`Cleaner shifts ${ORIGIN}${POST}`);
  await expect(box.getByRole("alert")).toHaveText("");
  await page.goto("posts/2026-12-10-cello-scales/");
  await more(page);
  await expect(share(page).getByLabel("Mastodon server")).toHaveValue("mastodon.example");
});

test("Instagram: the image to save and the caption to copy", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(POST);
  await more(page);
  await expect(share(page).getByRole("link", { name: "Save the image" })).toHaveAttribute("href", `/site/${POST}shift.png`);
  const caption = share(page).getByLabel("Caption");
  await expect(caption).toHaveValue(`Cleaner shifts\n\n#cello\n\n${ORIGIN}${POST}`);
  const result = await new AxeBuilder({ page }).analyze();
  expect(result.violations.map((v) => v.id)).toEqual([]);
  await share(page).getByRole("button", { name: "Copy caption" }).click();
  await expect(share(page).getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await caption.inputValue());
});

test("Copy link copies the post's address", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(POST);
  await share(page).getByRole("button", { name: "Copy link" }).click();
  await expect(share(page).getByRole("button", { name: "Link copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`${ORIGIN}${POST}`);
});

test.describe("without script", () => {
  test.use({ javaScriptEnabled: false });
  test("the links and the caption are all there; the extras stay hidden", async ({ page }) => {
    await page.goto(POST);
    await expect(share(page).locator(".share-links a")).toHaveCount(5);
    await expect(share(page).locator("button.share-copylink")).toBeHidden();
    await more(page);
    await expect(share(page).locator("form.share-mastodon")).toBeHidden();
    await expect(share(page).getByLabel("Caption")).toBeVisible();
    await expect(share(page).locator("button.share-copy")).toBeHidden();
  });
});
