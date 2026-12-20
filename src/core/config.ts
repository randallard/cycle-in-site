// The site's own settings, from `site.yaml`. Missing optional fields take the defaults below, so
// a fresh copy of the template builds with nothing filled in. Title, author and description fall
// back first to what the repo says about itself (its name, owner and About text), then to these.
import { parse as parseYaml } from "yaml";
import { DEFAULT_EMAIL_LINK, emailLinkProblem } from "./email.ts";
import type { Parsed } from "./post.ts";

export interface SiteConfig {
  readonly title: string;
  readonly author: string;
  readonly description: string;
  readonly lang: string;
  /** The site's full address, for a custom domain. Otherwise derived (ADR-0004). */
  readonly url: string | null;
  /** The path the site is served under. Otherwise derived (ADR-0004). */
  readonly base: string | null;
  readonly theme: string;
  /** The "Made with cycle-in" footer line (story W9). On unless `credit: false`. */
  readonly credit: boolean;
  readonly creditUrl: string;
  /** Story W6: a feed-to-email link with `{feed}` in it, or null when `email_link: false`. */
  readonly emailLink: string | null;
}

/** What the repo says about itself, from the push that started the build: its name, its About
 * text, its owner. Each one is what the site uses when `site.yaml` leaves that field out. */
export interface RepoFacts {
  readonly name?: string | undefined;
  readonly description?: string | undefined;
  readonly owner?: string | undefined;
}

/** A repo name as a title: `my-cycle-in` reads as "my cycle in". */
export const titleFromRepo = (name: string): string => name.replace(/[-_.]+/g, " ").trim();

const given = (v: string | undefined): string | undefined => (v === undefined || v.trim() === "" ? undefined : v.trim());

// Until story W9's splash page exists, the credit points at cycle-in's repo.
export const DEFAULT_CREDIT_URL = "https://github.com/rk-cycle-in/cycle-in";

const KNOWN = new Set(["title", "author", "description", "lang", "url", "base", "theme", "credit", "credit_url", "email_link"]);

export function parseConfig(source: string, themes: readonly string[], repo: RepoFacts = {}): Parsed<SiteConfig> {
  const errors: string[] = [];
  const fail = (m: string): void => {
    errors.push(`site.yaml: ${m}`);
  };
  let data: unknown;
  try {
    data = source.trim() === "" ? {} : parseYaml(source);
  } catch (e) {
    fail(`isn't readable: ${e instanceof Error ? e.message.split("\n")[0] ?? "" : "unknown error"}`);
    return { ok: false, errors };
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    fail("must be a list of `field: value` lines");
    return { ok: false, errors };
  }
  const d = data as Record<string, unknown>;
  for (const k of Object.keys(d)) if (!KNOWN.has(k)) fail(`unknown field \`${k}\``);

  const str = (k: string, fallback: string): string => {
    const v = d[k];
    if (v === undefined || v === null) return fallback;
    if (typeof v !== "string" || v.trim() === "") {
      fail(`\`${k}\` must be text`);
      return fallback;
    }
    return v.trim();
  };
  const optional = (k: string): string | null => {
    const v = d[k];
    return v === undefined || v === null ? null : str(k, "");
  };

  const url = optional("url");
  if (url !== null) {
    try {
      const u = new URL(url);
      if (u.protocol !== "https:" && u.protocol !== "http:") fail("`url` must start with https://");
    } catch {
      fail("`url` must be a full web address, like https://example.com/");
    }
  }
  const base = optional("base");
  if (base !== null && !/^\/(?:[A-Za-z0-9._~-]+\/)*$/.test(base)) fail("`base` must start and end with /, like /my-site/");

  const theme = str("theme", "plain");
  if (!themes.includes(theme)) fail(`\`theme: ${theme}\` isn't one of this build's themes (${themes.join(", ")})`);

  const creditRaw = d["credit"];
  if (creditRaw !== undefined && typeof creditRaw !== "boolean") fail("`credit` must be true or false");

  const emailRaw = d["email_link"];
  let emailLink: string | null = DEFAULT_EMAIL_LINK;
  if (emailRaw === false) emailLink = null;
  else if (emailRaw !== undefined && emailRaw !== null) {
    if (typeof emailRaw !== "string") fail("`email_link` must be false or a web address with {feed} in it");
    else {
      const problem = emailLinkProblem(emailRaw.trim());
      if (problem === null) emailLink = emailRaw.trim();
      else fail(`\`email_link\` ${problem}`);
    }
  }

  const config: SiteConfig = {
    title: str("title", given(titleFromRepo(repo.name ?? "")) ?? "My cycle-in site"),
    author: str("author", given(repo.owner) ?? "Anonymous"),
    description: str("description", given(repo.description) ?? "Posts published from cycle-in."),
    lang: str("lang", "en"),
    url,
    base,
    theme,
    credit: creditRaw !== false,
    creditUrl: str("credit_url", DEFAULT_CREDIT_URL),
    emailLink,
  };
  return errors.length > 0 ? { ok: false, errors } : { ok: true, value: config };
}
