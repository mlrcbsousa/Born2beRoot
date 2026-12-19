import { expect, test } from "@playwright/test";

const pages = ["", "install/", "configure/", "monitoring/", "checks/", "web-stack/", "tools/", "development/"];

test.describe("docs site", () => {
  for (const path of pages)
    test(`/${path} renders with working images @mobile`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
      const broken = await page.locator("article img").evaluateAll((imgs) =>
        (imgs as HTMLImageElement[]).filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
      expect(broken).toEqual([]);
    });

  test("home links to the demo and it resolves", async ({ page, request }) => {
    await page.goto("");
    const href = await page.locator('a[href*="demo/"]').first().getAttribute("href");
    expect(href).toBeTruthy();
    const url = new URL(href!, page.url()).toString();
    expect((await request.get(url)).status()).toBe(200);
  });

  test("hero image and preview cards are served", async ({ request }) => {
    for (const asset of ["assets/og.jpg", "assets/og-demo.jpg", "assets/tools.png"])
      expect((await request.get(asset)).status(), asset).toBe(200);
  });
});
