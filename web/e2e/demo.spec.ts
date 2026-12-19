import { expect, test } from "@playwright/test";

type Rule = { id: string; ok: boolean; skipped?: boolean };
type B = { checkPassword(pw: string, user: string, old?: string, root?: boolean): Rule[] };

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" && !/fonts\.(googleapis|gstatic)/.test(m.text())) errors.push(m.text()); });
  (page as unknown as { errors: string[] }).errors = errors;
  await page.goto("demo/");
  await expect(page.locator("body")).toHaveAttribute("data-ready", "true");
});
test.afterEach(async ({ page }) => { expect((page as unknown as { errors: string[] }).errors).toEqual([]); });

test("each pwquality rule accepts and refuses the right passwords", async ({ page }) => {
  const failing = await page.evaluate(() => {
    const b = (globalThis as unknown as { b2br: B }).b2br;
    const fails = (pw: string, user = "msousa", old = "", root = false) => b.checkPassword(pw, user, old, root).filter((r) => !r.ok).map((r) => r.id);
    return {
      good: fails("Correct9Horse"),
      short: fails("Short9A"),
      noUpper: fails("lowercase9only"),
      noDigit: fails("NoDigitsHereAtAll"),
      repeat: fails("Paaaass9word"),
      three: fails("Paaass9word"),
      name: fails("Hello9msousa"),
      reversed: fails("Hello9asuosm"),
      sameAsOld: fails("Correct9Horse!", "msousa", "Correct9Horse"),
      different: fails("Brand7NewThing", "msousa", "Correct9Horse"),
      root: fails("Correct9Horse!", "msousa", "Correct9Horse", true),
    };
  });
  expect(failing).toEqual({
    good: [], short: ["minlen"], noUpper: ["ucredit"], noDigit: ["dcredit"], repeat: ["maxrepeat"], three: [],
    name: ["reject_username"], reversed: ["reject_username"], sameAsOld: ["difok"], different: [], root: [],
  });
});

test("typing a password shows each rule and the verdict @mobile", async ({ page }) => {
  await page.fill("#pw", "short");
  await expect(page.locator("#pw-verdict")).toHaveText("passwd would refuse this password.");
  await expect(page.locator('#rules [data-rule="minlen"]')).toHaveClass("bad");
  await page.fill("#pw", "Correct9Horse");
  await expect(page.locator("#pw-verdict")).toHaveText("passwd would accept this password.");
  await expect(page.locator("#rules .bad")).toHaveCount(0);
});

test("the broadcast follows the sliders and cron @mobile", async ({ page }) => {
  await expect(page.locator("#wall")).toContainText("#Memory Usage: 158/987MB (16.01%)");
  await expect(page.locator("#wall")).toContainText("#LVM use: yes");
  await page.getByLabel("users logged in").fill("3");
  await expect(page.locator("#wall")).toContainText("#User log: 3");
  await page.getByRole("button", { name: /Run cron/ }).click();
  await expect(page.locator("#wall")).toContainText("09:30");
  for (const label of ["Architecture", "CPU physical", "vCPU", "Disk Usage", "CPU load", "Last boot", "Connexions TCP", "Network", "Sudo"])
    await expect(page.locator("#wall")).toContainText(`#${label}: `);
});

test("serves its version @mobile", async ({ page, request }) => {
  const v = await (await request.get("demo/version.json")).json();
  if (process.env.EXPECT_SHA) expect(v.sha).toBe(process.env.EXPECT_SHA);
  await expect(page.locator("[data-version]")).toHaveText(v.version);
});
