# ADR-0017: The plain theme is cycle-in's look, in one stylesheet of our own
- Status: Accepted
- Date: 2026-12-23
- Deciders: Ryan (design pass, 2026-12-23: *"Like cycle-in"* from a menu of three looks); drafted by Claude; accepted by Ryan 2026-12-23

## Context
The plain theme (ADR-0011) was water.css, a classless stylesheet, with about 30 lines of our own on
top. In the design pass on 2026-12-23 the site looked like any water.css page:
- blue underlined links everywhere;
- the site's name twice at the top of the home page;
- dates as a run of text and middle dots;
- nothing tying it to cycle-in, where its posts come from.

Several of our own lines existed only to undo water.css: link underlines for axe's
`link-in-text-block`, `<time>` shown as a code chip, and the grey inside `<details>`.

No one else uses the template, and Ryan is deleting his running sites, so nothing needs migrating.

## Decision
**The plain theme is one stylesheet of ours, `themes/plain/plain.css`, in cycle-in's look, and
water.css leaves the dependencies.**

**The look:**
- It uses cycle-in's colour tokens (ground, panel, line, the three inks and the six category hues),
  in light and dark, following the reader's device.
- It uses the system font, and panels with cycle-in's radius.
- Links are the ink colour and underlined, as in cycle-in.
- A category shows as its coloured dot. Colours go to categories in alphabetical order, as cycle-in
  gives them.

**The layout:**
- Lists of posts are a log: grouped under their month, with each post's day in the margin.
- The home page's heading is the site's name, so the header there shows only the navigation.

**Overriding:** the variables at the top of the stylesheet are the documented way for a site's
`custom.css` to change colours and fonts.

**What stays:** the theme's slots, its interface and the microformats are as ADR-0011 has them. The
`Frame` gains one field, `atHome`.

## Alternatives considered
- **A journal look of its own** (a serif body and a narrow editorial column): a fine blog, but a
  reader who came from cycle-in wouldn't see one thing.
- **Keep water.css and fix only the structure:** less CSS of ours. But the look stays generic, and
  some of our lines keep fighting the framework.
- **Another classless framework:** the same trade as water.css, with a different look.

## Consequences
- One fewer dependency. The site ships one stylesheet (`theme/plain.css`) instead of two.
- Everything a page looks like is in code we review. axe still runs on every kind of page
  (ADR-0006), in light and dark.
- Markdown in a post (tables, code, quotes) is styled by our stylesheet, so it has to cover them.
  It does, plainly.
- A category's colour on the site can differ from cycle-in's when the site has fewer categories
  than the app, because the colours go in alphabetical order over the site's own categories.
