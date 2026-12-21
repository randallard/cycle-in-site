// The shell (ADR-0008): read `site.yaml` and `posts/`, hand them to the pure core, write `dist/`.
// Run as `node src/build.ts`. SITE_CONFIG, POSTS_DIR and OUT_DIR change where it reads and writes
// (the tests build a fixture site this way). The site's files are read from where it runs; the
// builder's own (themes, the share script) from beside this file, so a site's workflow can run it
// from this repo's action (ADR-0015).
import { stripTypeScriptTypes } from "node:module";
import { access, copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { type RepoFacts, parseConfig } from "./core/config.ts";
import { sitePaths } from "./core/paths.ts";
import { type Post, parsePost } from "./core/post.ts";
import { renderSite } from "./core/render.ts";
import { buildModel } from "./core/site.ts";
import { THEMES } from "./themes.ts";

const configPath = process.env["SITE_CONFIG"] ?? "site.yaml";
const postsDir = process.env["POSTS_DIR"] ?? "posts";
const outDir = process.env["OUT_DIR"] ?? "dist";
/** This repo's root: where its themes, dependencies and browser script are. */
const builder = (path: string): string => join(fileURLToPath(new URL("..", import.meta.url)), path);

const exists = async (p: string): Promise<boolean> =>
  access(p).then(
    () => true,
    () => false,
  );

async function main(): Promise<number> {
  const errors: string[] = [];
  const configText = (await exists(configPath)) ? await readFile(configPath, "utf8") : "";
  const config = parseConfig(configText, [...THEMES.keys()], await repoFacts());
  if (!config.ok) errors.push(...config.errors);

  const posts: Post[] = [];
  const entries = (await exists(postsDir)) ? await readdir(postsDir, { withFileTypes: true }) : [];
  for (const e of entries) {
    if (e.name.startsWith(".")) continue;
    if (!e.isDirectory()) {
      errors.push(`${e.name}: posts are folders, each with an index.md (ADR-0012)`);
      continue;
    }
    const index = join(postsDir, e.name, "index.md");
    if (!(await exists(index))) {
      errors.push(`${e.name}: no index.md in this folder`);
      continue;
    }
    const parsed = parsePost(e.name, await readFile(index, "utf8"));
    if (!parsed.ok) {
      errors.push(...parsed.errors);
      continue;
    }
    for (const img of parsed.value.images) {
      if (!(await exists(join(postsDir, e.name, img.file)))) errors.push(`${e.name}/index.md: image \`${img.file}\` isn't in the post's folder`);
    }
    posts.push(parsed.value);
  }

  if (!config.ok || errors.length > 0) {
    console.error(`The site wasn't built. Fix ${errors.length === 1 ? "this" : "these"} first:`);
    for (const m of errors) console.error(`  - ${m}`);
    return 1;
  }

  const theme = THEMES.get(config.value.theme);
  if (theme === undefined) return 1; // parseConfig already checked the name
  const model = buildModel(config.value, sitePaths(config.value, process.env["GITHUB_REPOSITORY"]), posts);
  const customCss = await exists("custom.css");
  const files = renderSite(model, theme, customCss);

  await rm(outDir, { recursive: true, force: true });
  for (const [path, text] of files) {
    const target = join(outDir, path);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, text);
  }
  for (const p of posts)
    for (const img of p.images) await copyFile(join(postsDir, p.dir, img.file), join(outDir, "posts", p.dir, img.file));
  await mkdir(join(outDir, "theme"), { recursive: true });
  for (const s of theme.stylesheets) await copyFile(builder(s.from), join(outDir, "theme", s.as));
  if (customCss) await copyFile("custom.css", join(outDir, "theme", "custom.css"));
  // ADR-0013: the share script and the core it imports, as plain modules.
  for (const [from, as] of [["src/browser/share.ts", "share.js"], ["src/core/share.ts", "share-core.js"]] as const)
    await writeFile(join(outDir, "theme", as), browserModule(await readFile(builder(from), "utf8")));

  console.log(`Built ${String(posts.length)} posts into ${outDir}/ (base ${model.paths.base}).`);
  return 0;
}

process.exitCode = await main();

/** In GitHub Actions, the repo's name, About text and owner, from the event that started the run
 * (GITHUB_EVENT_PATH): no API call and no token. Elsewhere, or if it can't be read, nothing. */
async function repoFacts(): Promise<RepoFacts> {
  const path = process.env["GITHUB_EVENT_PATH"];
  if (path === undefined || !(await exists(path))) return {};
  try {
    const event: unknown = JSON.parse(await readFile(path, "utf8"));
    const repo = field(event, "repository");
    const text = (v: unknown): string | undefined => (typeof v === "string" ? v : undefined);
    return { name: text(field(repo, "name")), description: text(field(repo, "description")), owner: text(field(field(repo, "owner"), "login")) };
  } catch {
    return {};
  }
}

/** A TypeScript file as a browser module: types stripped, and the core's import pointed at the
 * copy served beside it. Fails the build if the import isn't where it's expected. */
function browserModule(source: string): string {
  const js = stripTypeScriptTypes(source);
  const fixed = js.replace(/from "\.\.\/core\/share\.ts"/g, 'from "./share-core.js"');
  if (/\.ts"/.test(fixed)) throw new Error("A browser module imports a .ts file the build doesn't serve.");
  return fixed;
}

/** A field of a parsed JSON object, or undefined. */
function field(v: unknown, key: string): unknown {
  return typeof v === "object" && v !== null && key in v ? (v as Record<string, unknown>)[key] : undefined;
}
