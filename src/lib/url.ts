/**
 * Lightweight URL-state helpers built on the History API + URLSearchParams.
 *
 * The app routes with in-memory React state (no router), but tab and filter
 * state still needs to be URL-encoded so cross-screen deep links are
 * shareable. These helpers keep `window.location.search` as the single source
 * of truth for that state without pulling in a router dependency.
 */

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.history !== 'undefined';
}

/** Read a single query param, or `null` when absent / not in a browser. */
export function getParam(key: string): string | null {
  if (!isBrowser()) return null;
  return new URLSearchParams(window.location.search).get(key);
}

/** Read the full set of query params as a plain object. */
export function getParams(): Record<string, string> {
  if (!isBrowser()) return {};
  const out: Record<string, string> = {};
  new URLSearchParams(window.location.search).forEach((v, k) => {
    out[k] = v;
  });
  return out;
}

/**
 * Merge `patch` into the current query string. A `null` / `undefined` / `''`
 * value removes that key. By default the change is written with
 * `replaceState` (no new history entry); pass `{ push: true }` for
 * navigations that should be independently back-navigable.
 */
export function writeParams(
  patch: Record<string, string | null | undefined>,
  opts: { push?: boolean } = {},
): void {
  if (!isBrowser()) return;
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(patch)) {
    if (value == null || value === '') params.delete(key);
    else params.set(key, value);
  }
  const qs = params.toString();
  const url = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
  if (opts.push) window.history.pushState(null, '', url);
  else window.history.replaceState(null, '', url);
}
