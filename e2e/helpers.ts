import { test as base, expect, type Page } from "@playwright/test";

const ALLOWED_LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

/**
 * Explicitly named resource URLs that are known to return 404 or be aborted:
 * - Blocked Google Maps iframe on /contact-us (external host aborted offline)
 * - /this-page-does-not-exist (intentional 404 route check)
 * - /signin (pre-existing broken footer link on main in footer.tsx:47,
 *   prefetched by Next.js <Link>)
 * - /assets/drone-d3.png and /assets/drone-card.jpg (pre-existing missing
 *   public assets referenced on /promotions on main in promotions-banner.tsx:53
 *   and promotions-grid.tsx:11-47)
 */
const ALLOWED_404_URL_PATTERNS: RegExp[] = [
  /\/this-page-does-not-exist(\?|$)/,
  /\/signin(\?|$)/,
  /drone-d3\.png/,
  /drone-card\.jpg/,
];

function isAllowedConsoleError(text: string, url: string): boolean {
  // Blocked third-party Google Maps iframe on /contact-us
  if (
    /Failed to load resource: net::ERR_FAILED/.test(text) &&
    (!url || !ALLOWED_LOCAL_HOSTS.has(new URL(url).hostname))
  ) {
    return true;
  }

  // Only allow 404 resource logs for the exact named URLs documented above
  if (
    /Failed to load resource: the server responded with a status of 404/.test(
      text,
    ) &&
    ALLOWED_404_URL_PATTERNS.some((pattern) => pattern.test(url))
  ) {
    return true;
  }

  return false;
}

export const test = base.extend<{ strictPage: Page }>({
  strictPage: async ({ page }, provide) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    // Never contact external hosts from the browser.
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (
        url.protocol === "data:" ||
        url.protocol === "blob:" ||
        ALLOWED_LOCAL_HOSTS.has(url.hostname)
      ) {
        await route.continue();
        return;
      }
      await route.abort();
    });

    page.on("pageerror", (error) => {
      pageErrors.push(error.message || String(error));
    });

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const text = msg.text();
        const url = msg.location().url || "";
        if (!isAllowedConsoleError(text, url)) {
          consoleErrors.push(url ? `${text} (${url})` : text);
        }
      }
    });

    await provide(page);

    expect(
      pageErrors,
      `Uncaught page errors:\n${pageErrors.join("\n")}`,
    ).toEqual([]);
    expect(
      consoleErrors,
      `Console errors:\n${consoleErrors.join("\n")}`,
    ).toEqual([]);
  },
});

export { expect };
