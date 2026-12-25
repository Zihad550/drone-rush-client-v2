import { expect, test } from "./helpers";

test.describe("Upgraded UI components and client interactions", () => {
  test("renders custom lucide-react brand icons on footer and about-us team cards", async ({
    strictPage: page,
  }) => {
    await page.goto("/about-us");

    // Footer icons: Facebook, Twitter, Instagram
    const footer = page.locator("footer");
    for (const iconClass of [
      "lucide-facebook",
      "lucide-twitter",
      "lucide-instagram",
    ]) {
      const svg = footer.locator(`svg.${iconClass}`);
      await expect(svg).toHaveCount(1);
      await expect(svg).toBeVisible();
      const box = await svg.boundingBox();
      expect(box?.width ?? 0).toBeGreaterThan(0);
      expect(box?.height ?? 0).toBeGreaterThan(0);
    }

    // Team cards on /about-us: 4 members x (Linkedin, Facebook, Twitter)
    await expect(page.getByRole("heading", { name: "Our Team" })).toBeVisible();
    await expect(page.locator("svg.lucide-linkedin")).toHaveCount(4);
    await expect(page.locator("svg.lucide-facebook")).toHaveCount(5);
    await expect(page.locator("svg.lucide-twitter")).toHaveCount(5);

    const firstLinkedin = page.locator("svg.lucide-linkedin").first();
    await expect(firstLinkedin).toBeVisible();
    const box = await firstLinkedin.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThan(0);
    expect(box?.height ?? 0).toBeGreaterThan(0);
  });

  test("loads and advances the Swiper 14 customer reviews carousel", async ({
    strictPage: page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: "Customer Reviews" }),
    ).toBeVisible();
    await expect(page.getByText("Maya Lin").first()).toBeVisible();

    const activeSlide = page.locator(".swiper-slide-active");
    await expect(activeSlide).toBeVisible();
    const initialSlideText = await activeSlide.textContent();

    const nextButton = page.getByRole("button", { name: "Next review" });
    await expect(nextButton).toBeVisible();
    await nextButton.click();

    await expect
      .poll(async () => activeSlide.textContent())
      .not.toBe(initialSlideText);
    // Wait for Swiper's slide transition to complete (loopPreventsSliding blocks clicks mid-transition)
    await expect(page.locator(".swiper-wrapper")).toHaveCSS(
      "transition-duration",
      "0s",
    );

    const prevButton = page.getByRole("button", { name: "Previous review" });
    await prevButton.click();

    await expect
      .poll(async () => activeSlide.textContent())
      .toBe(initialSlideText);
  });

  test("switches themes via Radix DropdownMenu and searches from the header bar", async ({
    strictPage: page,
  }) => {
    await page.goto("/");

    const themeButton = page.getByRole("button", { name: "Toggle theme" });
    await themeButton.click();
    await page.getByRole("menuitem", { name: "Light" }).click();
    await expect(page.locator("html")).toHaveClass(/light/);

    await themeButton.click();
    await page.getByRole("menuitem", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);

    // Expandable header search bar -> /drones?searchTerm=Horizon
    await page.getByRole("button", { name: "Search" }).click();
    const searchInput = page.getByPlaceholder(
      "Search drones, brands, categories…",
    );
    await expect(searchInput).toBeVisible();
    await searchInput.fill("Horizon");
    await page
      .locator("header form")
      .getByRole("button", { name: "Search", exact: true })
      .click();

    await expect(page).toHaveURL(/\/drones\?searchTerm=Horizon$/);
    await expect(page.getByText("AeroPulse Horizon LR")).toBeVisible();
    await expect(page.getByText("1 drone")).toBeVisible();
  });

  test("filters and sorts the catalog using category chips and Radix Select menus", async ({
    strictPage: page,
  }) => {
    await page.goto("/drones");
    await expect(page.getByText("4 drones")).toBeVisible();

    // Category filter chip
    await page.getByRole("button", { name: "Cinema" }).click();
    await expect(page.getByText("2 drones")).toBeVisible();
    await expect(page.getByText("SkyForge Cine Pro X1")).toBeVisible();
    await expect(page.getByText("AeroPulse Apex Cinema")).toBeVisible();

    // Clear filters
    await page.getByRole("button", { name: "Clear all" }).click();
    await expect(page.getByText("4 drones")).toBeVisible();

    // Radix Select: Sort by Price: Low to High
    const comboboxes = page.getByRole("combobox");
    await comboboxes.first().click();
    await page.getByRole("option", { name: "Price: Low to High" }).click();
    await expect(page.locator("h3").first()).toHaveText("SkyForge Mini Pocket");

    // Radix Select: Brand filter
    await comboboxes.nth(1).click();
    await page.getByRole("option", { name: "AeroPulse" }).click();
    await expect(page.getByText("2 drones")).toBeVisible();
    await expect(page.getByText("AeroPulse Horizon LR")).toBeVisible();
  });

  test("toggles FAQ accordion items on the home page", async ({
    strictPage: page,
  }) => {
    await page.goto("/");

    const firstQuestion = page.getByRole("button", {
      name: "What is a drone?",
    });
    const secondQuestion = page.getByRole("button", {
      name: "What is the best drone?",
    });

    await expect(firstQuestion).toHaveAttribute("aria-expanded", "true");
    await expect(secondQuestion).toHaveAttribute("aria-expanded", "false");

    await secondQuestion.click();
    await expect(secondQuestion).toHaveAttribute("aria-expanded", "true");
    await expect(firstQuestion).toHaveAttribute("aria-expanded", "false");
  });

  test("completes, navigates back in, and retakes the Find My Drone quiz", async ({
    strictPage: page,
  }) => {
    await page.goto("/find-my-drone");
    await expect(page.getByText("Question 1 of 4")).toBeVisible();

    await page.getByRole("button", { name: "Cinematic film & photo" }).click();
    await expect(page.getByText("Question 2 of 4")).toBeVisible();

    // Back button works
    await page.getByRole("button", { name: "Back" }).click();
    await expect(page.getByText("Question 1 of 4")).toBeVisible();

    await page.getByRole("button", { name: "Cinematic film & photo" }).click();
    await page.getByRole("button", { name: "Experienced pilot" }).click();
    await page.getByRole("button", { name: "$2,000 – $5,000" }).click();
    await page.getByRole("button", { name: "Camera quality" }).click();

    await expect(page.getByText("Your best match")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "SkyForge Cine Pro X1" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Retake quiz" }).click();
    await expect(page.getByText("Question 1 of 4")).toBeVisible();
  });

  test("validates and submits the Contact Us form against the local mock API", async ({
    strictPage: page,
  }) => {
    await page.goto("/contact-us");

    await page.getByLabel("Full Name").fill("Alex Rivera");
    await page.getByLabel("Email Address").fill("alex@example.com");
    await page.getByLabel("Subject").fill("Fleet inquiry");
    // Message too short (< 10 chars) triggers Zod server validation
    await page.getByLabel("Message").fill("Hi");
    await page.getByRole("button", { name: /Send Message/i }).click();

    await expect(
      page.getByRole("alert").filter({
        hasText: "Message must be at least 10 characters",
      }),
    ).toBeVisible();

    // Valid message succeeds via mock API (re-fill fields reset by React 19 form action)
    await page.getByLabel("Full Name").fill("Alex Rivera");
    await page.getByLabel("Email Address").fill("alex@example.com");
    await page.getByLabel("Subject").fill("Fleet inquiry");
    await page
      .getByLabel("Message")
      .fill("Interested in bulk pricing for three cinema drones.");
    await page.getByRole("button", { name: /Send Message/i }).click();

    await expect(
      page.getByText(/Thank you for contacting us/i).first(),
    ).toBeVisible();
  });
});
