// Story W5 (ADR-0019, after ADR-0013): the site's only script, loaded on post pages as a module. It
// adds three things plain links can't do: copying the post's link, asking which Mastodon server, and
// copying the Instagram caption. Nothing else on the page depends on it. The build strips the types and points the import at share-core.js.
import { mastodonServer, mastodonUrl } from "../core/share.ts";

const KEY = "cycle-in-site.mastodon-server";

const form = document.querySelector<HTMLFormElement>("form.share-mastodon");
if (form !== null) {
  const input = form.querySelector<HTMLInputElement>("input[name=server]");
  const error = form.querySelector<HTMLElement>(".share-error");
  try {
    const saved = localStorage.getItem(KEY);
    if (input !== null && saved !== null) input.value = saved;
  } catch {
    // No storage (private mode): ask every time.
  }
  form.hidden = false;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const server = mastodonServer(input?.value ?? "");
    if (server === null) {
      if (error !== null) error.textContent = "That isn't a server name. It looks like mastodon.social.";
      input?.focus();
      return;
    }
    if (error !== null) error.textContent = "";
    try {
      localStorage.setItem(KEY, server);
    } catch {
      // Not remembered; it still shares.
    }
    window.open(mastodonUrl(server, form.dataset["text"] ?? ""), "_blank", "noopener");
  });
}

const link = document.querySelector<HTMLButtonElement>("button.share-copylink");
if (link !== null) {
  link.hidden = false;
  link.addEventListener("click", () => {
    navigator.clipboard.writeText(link.dataset["url"] ?? location.href).then(
      () => {
        link.textContent = "Link copied";
      },
      () => {
        link.textContent = "Copy it from the address bar";
      },
    );
  });
}

const copy = document.querySelector<HTMLButtonElement>("button.share-copy");
const caption = document.querySelector<HTMLTextAreaElement>(".share-instagram textarea");
if (copy !== null && caption !== null) {
  copy.hidden = false;
  copy.addEventListener("click", () => {
    navigator.clipboard.writeText(caption.value).then(
      () => {
        copy.textContent = "Copied";
      },
      () => {
        caption.select();
        copy.textContent = "Select and copy it above";
      },
    );
  });
}
