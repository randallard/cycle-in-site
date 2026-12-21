// ADR-0012: a post is `posts/<YYYY-MM-DD>-<slug>/index.md`, a header between `---` lines, then
// Markdown notes. This module reads one, checks every field, and names what's wrong.
import { parse as parseYaml } from "yaml";
import { ISO_DATE, SLUG, slugify } from "./text.ts";

export interface PostImage {
  readonly file: string;
  readonly alt: string;
}

export interface Post {
  /** The post's folder name, which is also its URL path under `posts/`. */
  readonly dir: string;
  readonly title: string;
  /** As written, ISO 8601 with offset. */
  readonly date: string;
  /** Milliseconds since the epoch, for sorting. */
  readonly time: number;
  readonly item: string;
  readonly itemName: string;
  readonly category: string;
  readonly categorySlug: string;
  readonly tags: readonly { readonly name: string; readonly slug: string }[];
  readonly video: string | null;
  readonly images: readonly PostImage[];
  /** Who wrote it (format 2, ADR-0016); null signs it with the site's author. */
  readonly author: string | null;
  /** The Markdown notes, not yet rendered. */
  readonly body: string;
}

export type Parsed<T> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly errors: readonly string[] };

export const FORMATS = [1, 2] as const;
export const POST_DIR = /^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const IMAGE_FILE = /^[A-Za-z0-9][A-Za-z0-9._-]*\.(?:jpe?g|png|webp|gif|avif)$/i;
const KNOWN = new Set(["title", "date", "item", "item_name", "category", "tags", "video", "images", "author", "format"]);

/** Split `---\n<header>\n---\n<body>`. Null when there's no header block. */
export function splitHeader(text: string): { header: string; body: string } | null {
  const m = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)([\s\S]*)$/u.exec(text);
  if (m === null) return null;
  return { header: m[1] ?? "", body: m[2] ?? "" };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function text(v: unknown): string | null {
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
}

function isHttpUrl(s: string): boolean {
  try {
    const u = new URL(s);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

/** Read one post. `dir` is the folder name; errors are prefixed with `<dir>/index.md`. */
export function parsePost(dir: string, source: string): Parsed<Post> {
  const where = `${dir}/index.md`;
  const errors: string[] = [];
  const fail = (msg: string): void => {
    errors.push(`${where}: ${msg}`);
  };

  if (!POST_DIR.test(dir)) fail(`the folder name must be YYYY-MM-DD-slug (lower case letters, digits, hyphens)`);

  const split = splitHeader(source);
  if (split === null) {
    fail("no header block: the file must start with a line of three hyphens (---)");
    return { ok: false, errors };
  }

  let data: unknown;
  try {
    data = parseYaml(split.header);
  } catch (e) {
    fail(`the header isn't readable: ${e instanceof Error ? e.message.split("\n")[0] ?? "" : "unknown error"}`);
    return { ok: false, errors };
  }
  if (!isRecord(data)) {
    fail("the header must be a list of `field: value` lines");
    return { ok: false, errors };
  }

  for (const key of Object.keys(data)) if (!KNOWN.has(key)) fail(`unknown field \`${key}\``);

  const format = data["format"];
  if (format === undefined) fail("`format` is missing (`format: 1`, or `format: 2` for a post with an `author`)");
  else if (!(FORMATS as readonly unknown[]).includes(format))
    fail(`\`format: ${JSON.stringify(format)}\` isn't one this build reads (it reads ${FORMATS.join(", ")})`);

  const title = text(data["title"]);
  if (title === null) fail("`title` is missing or empty");

  // ADR-0016: format 2 is format 1 plus an optional author.
  const authorRaw = data["author"];
  const author = text(authorRaw);
  if (authorRaw !== undefined) {
    if (author === null) fail("`author` is empty");
    else if (format === 1) fail("`author` needs `format: 2`");
  }

  const date = typeof data["date"] === "string" ? data["date"].trim() : null;
  let time = NaN;
  if (date === null) fail("`date` is missing (for example `date: 2026-12-13T14:20:00-08:00`)");
  else {
    time = Date.parse(date);
    if (!ISO_DATE.test(date) || Number.isNaN(time))
      fail("`date` must be a date and time with its offset, like 2026-12-13T14:20:00-08:00");
  }

  const item = text(data["item"]);
  if (item === null) fail("`item` is missing");
  else if (!SLUG.test(item)) fail("`item` must be a slug: lower case letters, digits and hyphens");

  const itemNameRaw = data["item_name"];
  const itemName = text(itemNameRaw);
  if (itemNameRaw !== undefined && itemName === null) fail("`item_name` is empty");

  const category = text(data["category"]);
  if (category === null) fail("`category` is missing or empty");

  const tags: { name: string; slug: string }[] = [];
  const tagsRaw = data["tags"];
  if (tagsRaw !== undefined) {
    if (!Array.isArray(tagsRaw)) fail("`tags` must be a list, like `tags: [cello, technique]`");
    else
      for (const t of tagsRaw as unknown[]) {
        const name = typeof t === "number" ? String(t) : text(t);
        if (name === null) fail("`tags` holds an empty or non-text entry");
        else if (!tags.some((x) => x.slug === slugify(name))) tags.push({ name, slug: slugify(name) });
      }
  }

  let video: string | null = null;
  const videoRaw = data["video"];
  if (videoRaw !== undefined) {
    const v = text(videoRaw);
    if (v === null || !isHttpUrl(v)) fail("`video` must be a web link (https://…)");
    else video = v;
  }

  const images: PostImage[] = [];
  const imagesRaw = data["images"];
  if (imagesRaw !== undefined) {
    if (!Array.isArray(imagesRaw)) fail("`images` must be a list of `file` and `alt` pairs");
    else
      (imagesRaw as unknown[]).forEach((img, i) => {
        const n = String(i + 1);
        if (!isRecord(img)) {
          fail(`image ${n} must have \`file\` and \`alt\``);
          return;
        }
        const file = text(img["file"]);
        const alt = text(img["alt"]);
        if (file === null) fail(`image ${n} has no \`file\``);
        else if (!IMAGE_FILE.test(file))
          fail(`image ${n}: \`${file}\` must be a picture file in the post's own folder (.jpg, .png, .webp, .gif, .avif)`);
        if (alt === null) fail(`image ${n} needs \`alt\` text, describing it for people who can't see it`);
        for (const key of Object.keys(img)) if (key !== "file" && key !== "alt") fail(`image ${n}: unknown field \`${key}\``);
        if (file !== null && alt !== null) images.push({ file, alt });
      });
  }

  if (errors.length > 0 || title === null || date === null || item === null || category === null) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: {
      dir,
      title,
      date,
      time,
      item,
      itemName: itemName ?? item.replace(/-/g, " "),
      category,
      categorySlug: slugify(category),
      tags,
      video,
      images,
      author,
      body: split.body,
    },
  };
}
