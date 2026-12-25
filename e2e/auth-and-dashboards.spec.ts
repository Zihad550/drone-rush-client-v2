import type { Response } from "@playwright/test";
import { expect, test } from "./helpers";

/** Attributes of each Set-Cookie header, without the value and the Expires date. */
async function readAuthCookies(response: Response) {
  const headers = await response.headersArray();
  return Object.fromEntries(
    headers
      .filter(({ name }) => name.toLowerCase() === "set-cookie")
      .flatMap(({ value }) => value.split("\n"))
      .map((cookie) => {
        const [pair, ...attributes] = cookie.split("; ");
        return [
          pair.split("=")[0],
          attributes.filter((item) => !item.startsWith("Expires=")).sort(),
        ];
      }),
  );
}

test.describe("Protected routes, role redirects, menus, and admin charts", () => {
  test("redirects unauthenticated visitors away from user, admin, and tokenless reset routes", async ({
    strictPage: page,
  }) => {
    for (const protectedPath of [
      "/dashboard/user",
      "/dashboard/user/orders",
      "/dashboard/admin",
      "/dashboard/admin/analytics",
      "/reset-password",
    ]) {
      await page.goto(protectedPath);
      await expect(page).toHaveURL(/\/login$/);
      await expect(
        page.getByRole("button", { name: "Login", exact: true }),
      ).toBeVisible();
    }
  });

  test("logs in as a customer, exercises user menu & dashboard, blocks admin routes, and logs out", async ({
    strictPage: page,
  }) => {
    // The dashboard header and sidebar repeat page titles and user names.
    const main = page.getByRole("main");
    await page.goto("/login");

    // Invalid password surfaces error toast from mock API
    await page.getByLabel("Your Email").fill("pilot@example.com");
    await page.getByLabel("Your Password").fill("wrongpassword");
    await page.getByRole("button", { name: "Login", exact: true }).click();
    await expect(
      page.getByText("Invalid email or password").first(),
    ).toBeVisible();

    // Valid customer login exercises cookie@2 parseCookie in auth.service.ts
    // React 19 resets uncontrolled form fields after action submission.
    await page.getByLabel("Your Email").fill("pilot@example.com");
    await page.getByLabel("Your Password").fill("password123");
    const loginResponse = page.waitForResponse(
      (response) => response.request().method() === "POST",
    );
    await page.getByRole("button", { name: "Login", exact: true }).click();
    // The API sends no Max-Age, so the app applies its own defaults.
    expect(await readAuthCookies(await loginResponse)).toEqual({
      accessToken: [
        "HttpOnly",
        "Max-Age=3600000",
        "Path=/",
        "SameSite=None",
        "Secure",
      ],
      refreshToken: [
        "HttpOnly",
        "Max-Age=7776000000",
        "Path=/",
        "SameSite=None",
        "Secure",
      ],
    });
    await expect(page).toHaveURL(/\/$/);

    // Authenticated Radix UserMenu dropdown
    const userMenuButton = page.getByRole("button", { name: "Open user menu" });
    await expect(userMenuButton).toBeVisible();
    await userMenuButton.click();
    await expect(page.getByText("Alex Rivera")).toBeVisible();
    await expect(page.getByRole("menuitem", { name: "Orders" })).toBeVisible();
    await expect(
      page.getByRole("menuitem", { name: "Admin Dashboard" }),
    ).toHaveCount(0);

    await page.getByRole("menuitem", { name: "My Account" }).click();
    await expect(page).toHaveURL(/\/dashboard\/user$/);
    await expect(main.getByRole("heading", { name: "Profile" })).toBeVisible();
    await expect(page.getByLabel("Email")).toHaveValue("pilot@example.com");

    // Navigate user dashboard sidebar links
    await page.getByRole("link", { name: "My Orders" }).click();
    await expect(page).toHaveURL(/\/dashboard\/user\/orders$/);
    await expect(
      main.getByRole("heading", { name: "My orders" }),
    ).toBeVisible();

    await page.getByRole("link", { name: "Cart" }).click();
    await expect(page).toHaveURL(/\/dashboard\/user\/cart$/);
    await expect(main.getByRole("heading", { name: "My cart" })).toBeVisible();
    await expect(page.getByText("SkyForge Cine Pro X1")).toBeVisible();

    await page.getByRole("link", { name: "Wishlist" }).click();
    await expect(page).toHaveURL(/\/dashboard\/user\/wishlist$/);
    await expect(
      main.getByRole("heading", { name: "My wishlist" }),
    ).toBeVisible();
    await expect(page.getByText("AeroPulse Horizon LR")).toBeVisible();

    // Shipping Info + Radix Dialog interaction
    await page.getByRole("link", { name: "Shipping Info" }).click();
    await expect(page).toHaveURL(/\/dashboard\/user\/shipping$/);
    await expect(page.getByText("100 Hangar Way").first()).toBeVisible();
    await page.getByRole("button", { name: "Add address" }).click();
    await expect(
      page.getByRole("heading", { name: "Add Shipping Info" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("heading", { name: "Add Shipping Info" }),
    ).toHaveCount(0);

    // Role protection: regular customer visiting /dashboard/admin redirects to /dashboard/user
    await page.goto("/dashboard/admin");
    await expect(page).toHaveURL(/\/dashboard\/user$/);
    await expect(main.getByRole("heading", { name: "Profile" })).toBeVisible();

    // Logout redirects back to /login
    await page.getByRole("button", { name: "Logout" }).click();
    await expect(page).toHaveURL(/\/login$/);
    await page.goto("/dashboard/user");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("logs in as admin, verifies admin menus, analytics charts, and customer-route redirect", async ({
    strictPage: page,
  }) => {
    const main = page.getByRole("main");
    await page.goto("/login");
    await page.getByLabel("Your Email").fill("admin@example.com");
    await page.getByLabel("Your Password").fill("password123");
    const loginResponse = page.waitForResponse(
      (response) => response.request().method() === "POST",
    );
    await page.getByRole("button", { name: "Login", exact: true }).click();
    // The API sends Max-Age and SameSite for this account, so the app keeps them.
    expect(await readAuthCookies(await loginResponse)).toEqual({
      accessToken: [
        "HttpOnly",
        "Max-Age=3600",
        "Path=/",
        "SameSite=lax",
        "Secure",
      ],
      refreshToken: [
        "HttpOnly",
        "Max-Age=86400",
        "Path=/",
        "SameSite=lax",
        "Secure",
      ],
    });
    await expect(page).toHaveURL(/\/$/);

    // Open Radix UserMenu and go to Admin Dashboard
    await page.getByRole("button", { name: "Open user menu" }).click();
    await page.getByRole("menuitem", { name: "Admin Dashboard" }).click();
    await expect(page).toHaveURL(/\/dashboard\/admin$/);

    // Admin overview KPIs and order status bars
    await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
    await expect(page.getByText("$186.4K")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Order status" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Recent orders" }),
    ).toBeVisible();

    // Admin notifications menu interaction
    await page.getByTitle("Notifications").click();
    await expect(
      page.getByRole("heading", { name: "Notifications" }),
    ).toBeVisible();
    await page.getByRole("button", { name: /Unread/i }).click();
    await page.getByRole("button", { name: "Mark all read" }).click();
    await expect(page.getByText("You're all caught up.")).toBeVisible();
    await page.getByRole("button", { name: "Close notifications" }).click();

    // Admin Analytics page & SVG revenue chart + monthly revenue bars
    await page.getByRole("link", { name: "Analytics" }).click();
    await expect(page).toHaveURL(/\/dashboard\/admin\/analytics$/);
    await expect(
      page.getByRole("heading", { name: "Analytics" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Revenue", exact: true }),
    ).toBeVisible();
    await expect(page.getByText("$186.4K")).toBeVisible();

    const revenueChart = page.locator("main svg:has(polygon):has(polyline)");
    await expect(revenueChart).toBeVisible();
    const chartBox = await revenueChart.boundingBox();
    expect(chartBox?.width ?? 0).toBeGreaterThan(100);
    expect(chartBox?.height ?? 0).toBeGreaterThan(100);
    await expect(
      page.getByRole("heading", { name: "Revenue by month" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Sales by category" }),
    ).toBeVisible();

    // Admin Users & Settings sidebar navigation
    await page.getByRole("link", { name: "Users" }).click();
    await expect(page).toHaveURL(/\/dashboard\/admin\/users$/);
    await expect(main.getByText("Alex Rivera")).toBeVisible();
    await page.getByRole("button", { name: "Admin", exact: true }).click();
    await expect(main.getByText("Morgan Vance")).toBeVisible();

    await page.getByRole("link", { name: "Settings" }).click();
    await expect(page).toHaveURL(/\/dashboard\/admin\/settings$/);
    const firstSwitch = page.getByRole("switch").first();
    await expect(firstSwitch).toHaveAttribute("aria-checked", "false");
    await firstSwitch.click();
    await expect(firstSwitch).toHaveAttribute("aria-checked", "true");

    // Role protection: admin visiting customer-only /dashboard/user/orders redirects to /dashboard/admin
    await page.goto("/dashboard/user/orders");
    await expect(page).toHaveURL(/\/dashboard\/admin$/);

    // Admin can still view own Profile page
    await page.goto("/dashboard/user");
    await expect(page).toHaveURL(/\/dashboard\/user$/);
    await expect(main.getByRole("heading", { name: "Profile" })).toBeVisible();
  });
});
