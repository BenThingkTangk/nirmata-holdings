import { test, expect, type Page } from "@playwright/test";

/**
 * Hosted-deploy validators photograph the page in a window around 1365x850 or
 * 1365x768. The hero has to deliver the whole opening argument inside that box:
 * the identity statement, the explanatory lead and BOTH call-to-action buttons,
 * fully visible and actually clickable — not clipped at the fold.
 *
 * These viewports are set per-context, so the suite runs once (under the
 * desktop project) rather than three times with the wrong dimensions.
 */

const SHORT_DESKTOPS = [
  { label: "1365x850", width: 1365, height: 850 },
  { label: "1365x768", width: 1365, height: 768 },
  { label: "1280x720", width: 1280, height: 720 },
];

async function enter(page: Page) {
  await page.goto("/", { waitUntil: "networkidle" });
  const boot = page.getByTestId("boot-overlay");
  await boot.click({ timeout: 5000 }).catch(() => {});
  await expect(boot).toHaveClass(/pointer-events-none/, { timeout: 6000 });
  // Let the hero's entrance transforms finish so bounding boxes are final.
  await page.waitForTimeout(1200);
}

for (const vp of SHORT_DESKTOPS) {
  test.describe(`hero fits a ${vp.label} desktop window`, () => {
    test(`identity, lead and both CTAs are fully inside the ${vp.label} viewport`, async ({
      browser,
    }, testInfo) => {
      test.skip(testInfo.project.name !== "desktop-1440", "viewport-specific, run once");
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await ctx.newPage();
      await enter(page);

      // Nothing scrolled: this is the cold first impression the validator sees.
      expect(await page.evaluate(() => window.scrollY)).toBe(0);

      for (const id of ["hero-identity", "hero-cta-portfolio", "hero-cta-atlas"]) {
        const box = await page.getByTestId(id).boundingBox();
        expect(box, `${id} should be laid out`).not.toBeNull();
        expect(box!.y, `${id} top inside viewport`).toBeGreaterThanOrEqual(0);
        expect(
          box!.y + box!.height,
          `${id} bottom inside a ${vp.height}px viewport`
        ).toBeLessThanOrEqual(vp.height);
        await expect(page.getByTestId(id)).toBeInViewport({ ratio: 1 });
      }

      // The explanatory paragraph is present, unhidden and legible.
      const lead = page.locator(".hero-lead");
      await expect(lead).toBeVisible();
      const leadFont = await lead.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(leadFont).toBeGreaterThanOrEqual(15.5);
      const identityFont = await page
        .getByTestId("hero-identity")
        .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(identityFont).toBeGreaterThanOrEqual(16);

      // No copy was truncated to make it fit.
      await expect(page.getByTestId("hero-identity")).toContainText(
        "maker\u2019s holding company"
      );
      await expect(lead).toContainText("judged by what ships");
      const clipped = await page
        .getByTestId("hero-identity")
        .evaluate((el) => el.scrollHeight - el.clientHeight);
      expect(clipped).toBeLessThanOrEqual(1);

      // Both buttons keep an accessible target size.
      for (const id of ["hero-cta-portfolio", "hero-cta-atlas"]) {
        const box = (await page.getByTestId(id).boundingBox())!;
        expect(box.height).toBeGreaterThanOrEqual(44);
      }

      // And both are genuinely clickable where they sit, with no scrolling and
      // nothing (floating controls, orbit art, overlay) on top of them.
      const atlasBox = (await page.getByTestId("hero-cta-atlas").boundingBox())!;
      const topmost = await page.evaluate(
        ([x, y]) => {
          const el = document.elementFromPoint(x as number, y as number);
          return el?.closest("[data-testid]")?.getAttribute("data-testid") ?? el?.tagName ?? "";
        },
        [atlasBox.x + atlasBox.width / 2, atlasBox.y + atlasBox.height / 2]
      );
      expect(topmost).toBe("hero-cta-atlas");

      await page.getByTestId("hero-cta-atlas").click({ timeout: 3000 });
      await page.waitForTimeout(900);
      await expect(page.locator("#impact")).toBeInViewport();

      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(700);
      const primary = page.getByTestId("hero-cta-portfolio");
      await expect(primary).toBeInViewport({ ratio: 1 });
      await primary.click({ timeout: 3000 });
      await page.waitForTimeout(900);
      await expect(page.locator("#ecosystem")).toBeInViewport();

      await page.screenshot({ path: `qa-v2/herofit-${vp.label}-regression.png` });
      await ctx.close();
    });
  });
}
