import { esc } from "./text.ts";

const YT_ID = /^[A-Za-z0-9_-]{11}$/;

/** The YouTube video id in a watch, short, embed or youtu.be link, or null. */
export function youtubeId(link: string): string | null {
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www\.|m\.)/, "");
  let id: string | null = null;
  if (host === "youtu.be") id = url.pathname.slice(1).split("/")[0] ?? null;
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") id = url.searchParams.get("v");
    else {
      const m = /^\/(?:shorts|embed|live)\/([^/]+)/.exec(url.pathname);
      id = m?.[1] ?? null;
    }
  }
  return id !== null && YT_ID.test(id) ? id : null;
}

/** HTML for a post's video: an embedded player for YouTube, a plain link otherwise. */
export function videoHtml(link: string, title: string): string {
  const id = youtubeId(link);
  if (id !== null) {
    return (
      `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${id}" ` +
      `title="${esc(`Video: ${title}`)}" loading="lazy" ` +
      `allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" ` +
      `referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`
    );
  }
  return `<p class="video-link"><a href="${esc(link)}">Watch the video</a></p>`;
}
