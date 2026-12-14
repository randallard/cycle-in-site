// ADR-0004: the base path is never hard-coded. `url` or `base` in the config wins; otherwise it
// comes from the repo's name, as GitHub Actions gives it in GITHUB_REPOSITORY ("owner/repo").
import type { SiteConfig } from "./config.ts";

export interface SitePaths {
  /** The path every page and asset sits under: "/" or "/repo/". */
  readonly base: string;
  /** The site's full address, ending in `base`. Feeds use it for absolute links. */
  readonly origin: string;
}

const withSlash = (s: string): string => (s.endsWith("/") ? s : `${s}/`);

export function sitePaths(config: Pick<SiteConfig, "url" | "base">, githubRepository: string | undefined): SitePaths {
  if (config.url !== null) {
    const u = new URL(config.url);
    const base = withSlash(config.base ?? u.pathname);
    return { base, origin: `${u.protocol}//${u.host}${base}` };
  }
  const repo = githubRepository !== undefined && /^[^/\s]+\/[^/\s]+$/.test(githubRepository) ? githubRepository : null;
  if (repo === null) {
    const base = config.base ?? "/";
    return { base, origin: `http://localhost${base}` };
  }
  const [owner = "", name = ""] = repo.split("/");
  const host = `${owner.toLowerCase()}.github.io`;
  const derived = name.toLowerCase() === host ? "/" : `/${name}/`;
  const base = config.base ?? derived;
  return { base, origin: `https://${host}${base}` };
}
