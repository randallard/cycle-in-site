// ADR-0012: notes are Markdown only. `html: false` makes markdown-it show raw HTML as text, and
// its link check refuses javascript:, vbscript:, file: and most data: links.
import MarkdownIt from "markdown-it";

const md = new MarkdownIt({ html: false, linkify: false, typographer: false });

export function renderMarkdown(source: string): string {
  return md.render(source);
}
