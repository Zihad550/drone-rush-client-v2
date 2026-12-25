import { expect, test } from "./helpers";

test.describe("Public navigation, deep links, history, mobile menu, and 404", () => {
  test("navigates across desktop header links by click and verifies content", async ({
    strictPage: page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Up to 30% off pro-grade drones/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Best Products" }),
    ).toBeVisible();

    const header = page.locator("header");

    await header.getByRole("link", { name: "All Drones" }).click();
    await expect(page).toHaveURL(/\/drones$/);
    await expect(
      page.getByRole("heading", { name: "All Drones" }),
    ).toBeVisible();
    await expect(page.getByText("SkyForge Cine Pro X1")).toBeVisible();

    await header.getByRole("link", { name: "Find My Drone" }).click();
    await expect(page).toHaveURL(/\/find-my-drone$/);
    await expect(
      page.getByRole("heading", { name: /Which drone is right for you/i }),
    ).toBeVisible();

    await header.getByRole("link", { name: "About Us" }).click();
    await expect(page).toHaveURL(/\/about-us$/);
    await expect(
      page.getByRole("heading", { name: "About Drone Rush" }),
    ).toBeVisible();

    await header.getByRole("link", { name: "Contact Us" }).click();
    await expect(page).toHaveURL(/\/contact-us$/);
    await expect(
      page.getByRole("heading", { name: "Send Us a Message" }),
    ).toBeVisible();

    await header.getByRole("link", { name: "Login" }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(
      page.getByRole("button", { name: "Login", exact: true }),
    ).toBeVisible();

    await page.getByRole("link", { name: "Back to Home" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(
      page.getByRole("heading", { name: /Up to 30% off pro-grade drones/i }),
    ).toBeVisible();
  });

  test("navigates through footer links to legal, careers, accessibility, and promotions pages", async ({
    strictPage: page,
  }) => {
    await page.goto("/");
    const footer = page.locator("footer");

    await footer.getByRole("link", { name: "Privacy Policy" }).first().click();
    await expect(page).toHaveURL(/\/privacy-policy$/);
    await expect(
      page.getByRole("heading", { name: "Privacy Policy" }),
    ).toBeVisible();

    await footer
      .getByRole("link", { name: "Terms & Conditions" })
      .first()
      .click();
    await expect(page).toHaveURL(/\/terms$/);
    await expect(
      page.getByRole("heading", { name: "Terms & Conditions" }),
    ).toBeVisible();

    await footer.getByRole("link", { name: "Careers" }).click();
    await expect(page).toHaveURL(/\/careers$/);
    await expect(
      page.getByRole("heading", { name: "Open Positions" }),
    ).toBeVisible();
    // In-page link from Careers job card to Contact Us
    await page
      .getByRole("link", { name: /Apply now/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/contact-us$/);
    await expect(
      page.getByRole("heading", { name: "Send Us a Message" }),
    ).toBeVisible();

    await footer.getByRole("link", { name: "Accessibility" }).click();
    await expect(page).toHaveURL(/\/accessibility$/);
    await expect(
      page.getByRole("heading", { name: "Accessibility FAQ" }),
    ).toBeVisible();

    await footer.getByRole("link", { name: "Promotions" }).click();
    await expect(page).toHaveURL(/\/promotions$/);
    await expect(
      page.getByRole("heading", { name: "Exclusive Drone Promotions" }),
    ).toBeVisible();

    await footer.getByRole("link", { name: "Explore" }).click();
    await expect(page).toHaveURL(/\/drones$/);
    await expect(
      page.getByRole("heading", { name: "All Drones" }),
    ).toBeVisible();
  });

  test("supports in-page catalog, brand, category navigation and browser back/forward", async ({
    strictPage: page,
  }) => {
    await page.goto("/");

    // Hero CTA -> All Drones -> Drone detail
    await page.getByRole("link", { name: "Shop the Sale" }).click();
    await expect(page).toHaveURL(/\/drones$/);
    await expect(
      page.getByRole("heading", { name: "All Drones" }),
    ).toBeVisible();

    await page
      .getByRole("heading", { name: "SkyForge Cine Pro X1" })
      .first()
      .click();
    await expect(page).toHaveURL(/\/drones\/drone-1$/);
    await expect(
      page.getByRole("heading", { name: "SkyForge Cine Pro X1" }),
    ).toBeVisible();
    await expect(page.getByText("$3499.00")).toBeVisible();

    // Browser back and forward
    await page.goBack();
    await expect(page).toHaveURL(/\/drones$/);
    await expect(
      page.getByRole("heading", { name: "All Drones" }),
    ).toBeVisible();

    await page.goForward();
    await expect(page).toHaveURL(/\/drones\/drone-1$/);
    await expect(
      page.getByRole("heading", { name: "SkyForge Cine Pro X1" }),
    ).toBeVisible();

    // Breadcrumb back to Home
    await page
      .getByRole("navigation")
      .filter({ hasText: "Fleet" })
      .getByRole("link", { name: "Home" })
      .click();
    await expect(page).toHaveURL(/\/$/);

    // Brand card -> Brand page -> Back to Home
    await page
      .locator("#brands")
      .getByRole("heading", { name: "SkyForge" })
      .click();
    await expect(page).toHaveURL(/\/brand\/brand-dji$/);
    await expect(
      page.getByRole("heading", { name: "SkyForge", exact: true }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Back to Home" }).click();
    await expect(page).toHaveURL(/\/(#brands)?$/);

    // Category card -> Category page
    await page
      .locator("#categories")
      .getByRole("heading", { name: "Cinema" })
      .click();
    await expect(page).toHaveURL(/\/category\/cat-cinema$/);
    await expect(
      page.getByRole("heading", { name: "Cinema Drones" }),
    ).toBeVisible();
  });

  test("loads direct deep links, auth links, payment status pages, and 404 page", async ({
    strictPage: page,
  }) => {
    // Deep links directly loaded
    await page.goto("/drones/drone-2");
    await expect(
      page.getByRole("heading", { name: "AeroPulse Horizon LR" }),
    ).toBeVisible();

    await page.goto("/brand/brand-autel");
    await expect(
      page.getByRole("heading", { name: "AeroPulse", exact: true }),
    ).toBeVisible();

    await page.goto("/category/cat-mini");
    await expect(
      page.getByRole("heading", { name: "Toy & Mini Drones" }),
    ).toBeVisible();

    // Payment status routes
    await page.goto("/payment/success");
    await expect(page.getByText("Payment Successful!")).toBeVisible();

    await page.goto("/payment/fail");
    await expect(page.getByText("Payment Failed")).toBeVisible();

    await page.goto("/payment/cancel");
    await expect(page.getByText("Payment Cancelled")).toBeVisible();

    // Auth page link transitions
    await page.goto("/login");
    await page
      .getByRole("link", { name: /New User\? Please Register/i })
      .click();
    await expect(page).toHaveURL(/\/register$/);
    await expect(
      page.getByRole("button", { name: "Register", exact: true }),
    ).toBeVisible();

    await page
      .getByRole("link", { name: /Already Registered\? Please Login/i })
      .click();
    await expect(page).toHaveURL(/\/login$/);

    await page.getByRole("link", { name: /Forgot Password\?/i }).click();
    await expect(page).toHaveURL(/\/forgot-password$/);
    await expect(page.getByText("Forgot Password")).toBeVisible();

    await page.getByRole("link", { name: "Back to Login" }).click();
    await expect(page).toHaveURL(/\/login$/);

    // Reset password with token
    await page.goto("/reset-password?token=test-reset-token");
    await expect(
      page.getByRole("heading", { name: "Reset your password" }),
    ).toBeVisible();

    // Not-found page
    const response = await page.goto("/this-page-does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.getByText("404")).toBeVisible();
    await expect(page.getByText("Page Not Found")).toBeVisible();

    await page.getByRole("link", { name: "Go Home" }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("opens and navigates with the mobile drawer at a phone viewport", async ({
    strictPage: page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const openMenuButton = page.getByRole("button", { name: "Open menu" });
    await expect(openMenuButton).toBeVisible();
    await openMenuButton.click();

    await expect(
      page.getByRole("button", { name: "Close menu" }).first(),
    ).toBeVisible();

    // Click About Us inside the mobile drawer
    await page
      .locator("div.fixed")
      .getByRole("link", { name: "About Us" })
      .click();
    await expect(page).toHaveURL(/\/about-us$/);
    await expect(
      page.getByRole("heading", { name: "About Drone Rush" }),
    ).toBeVisible();
    // Drawer closed after navigation
    await expect(page.getByRole("button", { name: "Close menu" })).toHaveCount(
      0,
    );
  });
});
