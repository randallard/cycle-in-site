// ADR-0011: a theme decides where things sit and how they look. The build owns what goes in the
// slots and the post markup (microformats), so a theme can't drop either.

/** Filled by the build from config. A theme must place every one (tested for each theme). */
export interface Slots {
  /** Banners and ads above the content (story W8). */
  readonly bannerTop: string;
  /** Banners and ads after a post (story W8). Post pages only. */
  readonly bannerAfterPost: string;
  /** Banners, ads and links beside the content (story W8). */
  readonly sidebar: string;
  /** Subscribe links and the "Made with cycle-in" credit (stories W4, W9). */
  readonly footer: string;
}

/** Every field is already escaped: a theme writes them out as they are. */
export interface Frame {
  readonly lang: string;
  /** The <title>. */
  readonly title: string;
  /** The site's name, linked home in the header. */
  readonly siteTitle: string;
  /** This is the home page, whose heading is already the site's name. */
  readonly atHome: boolean;
  readonly description: string;
  readonly home: string;
  readonly canonical: string;
  readonly stylesheets: readonly string[];
  /** Atom feeds for <link rel="alternate">, with absolute hrefs. */
  readonly feeds: readonly { readonly title: string; readonly href: string }[];
  /** HTML links for the site's navigation. */
  readonly nav: readonly string[];
  /** Module scripts to load (ADR-0013: post pages only, for sharing). A theme must place them. */
  readonly scripts: readonly string[];
}

export interface Theme {
  readonly name: string;
  /** Files the theme needs, copied to `theme/<as>` and linked in order. `from` is repo-relative. */
  readonly stylesheets: readonly { readonly from: string; readonly as: string }[];
  /** The whole document. Must place `bannerTop`, `sidebar` and `footer`. */
  page(frame: Frame, main: string, slots: Slots): string;
  /** A post page's main content. Must place `bannerAfterPost` after the article. */
  post(article: string, more: string, slots: Slots): string;
  /** A list page (home, item, category, tag): a heading, a line under it, and the list. */
  list(heading: string, intro: string, body: string): string;
}
