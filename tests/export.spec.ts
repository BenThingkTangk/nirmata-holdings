import { test, expect, type Page } from "@playwright/test";

/**
 * Static-export QA under a NESTED hosting path (the deploy_website shape).
 *
 * Every navigation is relative ("./") so the suite exercises the same URL depth
 * the proxy uses. A single 404 on an asset fails the run, which is what the
 * previous unstyled/broken-image deploy would have looked like.
 */

type Fail = { url: string; status: number };

function watch(page: Page) {
  const failures: Fail[] = [];
  const consoleErrors: string[] = [];
  page.on("response", (r) => {
    if (r.status() >= 400) failures.push({ url: r.url(), status: r.status() });
  });
  page.on("requestfailed", (r) =>
    failures.push({ url: r.url(), status: -1 })
  );
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(m.text());
  });
  return { failures, consoleErrors };
}

async function enter(page: Page) {
  await page.goto("./", { waitUntil: "networkidle" });
  const boot = page.getByTestId("boot-overlay");
  await boot.click({ timeout: 5000 }).catch(() => {});
  await expect(boot).toHaveClass(/pointer-events-none/, { timeout: 6000 });
}

test("nested export loads every asset from a relative path", async ({ page }) => {
  const { failures, consoleErrors } = watch(page);
  await enter(page);

  // Framework + public assets must all resolve under the nested prefix.
  const local = failures.filter((f) => f.url.includes("127.0.0.1"));
  expect(local, `asset failures: ${JSON.stringify(local, null, 2)}`).toEqual([]);
  expect(consoleErrors.join("\n")).not.toMatch(/Failed to load|MIME type|SyntaxError/i);

  // No absolute root-relative references survive in the served document.
  const absolute = await page.evaluate(() =>
    [...document.querySelectorAll("[src],[href]")]
      .map((el) => el.getAttribute("src") ?? el.getAttribute("href") ?? "")
      .filter((v) => v.startsWith("/") && !v.startsWith("//"))
  );
  expect(absolute, `absolute refs: ${absolute.join(", ")}`).toEqual([]);
});

test("stylesheet is applied, not just requested", async ({ page }) => {
  await enter(page);

  // The design tokens live in the exported stylesheet; if the CSS 404s these are empty.
  const tokens = await page.evaluate(() => {
    const s = getComputedStyle(document.documentElement);
    return {
      primary: s.getPropertyValue("--primary").trim(),
      bg: s.getPropertyValue("--bg").trim(),
      bodyBg: getComputedStyle(document.body).backgroundColor,
      display: getComputedStyle(document.body).fontFamily,
    };
  });
  expect(tokens.primary.toLowerCase()).toContain("00f0df");
  expect(tokens.bg).not.toBe("");
  // Near-black surface, not the browser default white.
  expect(tokens.bodyBg).toMatch(/rgba?\((\d+), (\d+), (\d+)/);
  const [r, g, b] = tokens.bodyBg.match(/\d+/g)!.map(Number);
  expect(r + g + b).toBeLessThan(60);
  expect(tokens.display.toLowerCase()).toMatch(/satoshi|cabinet|sans/);

  // A representative impact-layer class must have real styling, proving the
  // appended CSS block shipped in the export.
  const guideChip = await page
    .getByTestId("guide-path-creative")
    .evaluate((el) => getComputedStyle(el).minHeight);
  expect(guideChip).not.toBe("0px");
});

test("brand imagery decodes under the nested path", async ({ page }) => {
  await enter(page);
  const marks = page.locator('img[src*="brand/nirmata-mark.png"]');
  expect(await marks.count()).toBeGreaterThan(0);
  const widths = await marks.evaluateAll((els) =>
    (els as HTMLImageElement[]).map((i) => ({ src: i.getAttribute("src"), w: i.naturalWidth }))
  );
  for (const m of widths) {
    expect(m.src?.startsWith("/"), `relative src: ${m.src}`).toBeFalsy();
    expect(m.w, `decoded: ${m.src}`).toBeGreaterThan(0);
  }
});

test("hydration and the impact-layer interactions work in the export", async ({ page }) => {
  await enter(page);

  // Guided portfolio path
  await page.getByTestId("guide-path-creative").click();
  await expect(page.getByTestId("guide-route")).toBeVisible();
  await page.getByTestId("guide-launch").click();
  await expect(page.getByTestId("venture-dossier")).toContainText("SessionBrain");

  // SessionBrain simulated analysis
  const sbDemo = page.getByTestId("sb-demo");
  await sbDemo.scrollIntoViewIfNeeded();
  await expect(page.getByTestId("sb-sim-label")).toContainText(/simulated/i);
  await page.getByTestId("sb-analyze").click();
  await expect(page.getByTestId("sb-moves")).toBeVisible({ timeout: 15000 });

  // Impact Constellation selection routes into a world
  await page.getByTestId("impact").scrollIntoViewIfNeeded();
  await page.getByTestId("impact-mission-health").click();
  await page.getByTestId("impact-venture-atom-clinical").click();
  await expect(page.getByTestId("venture-dossier")).toContainText("ATOM Clinical Innovation Engine");

  // Clinical guardrails survive the export
  await expect(page.getByTestId("ce-target-lock")).toContainText("TARGET CONFIRMED IN PATIENT: NO");
  await expect(page.getByTestId("ce-rail")).toContainText(/research ideation only/i);

  // Proof labels + filter
  await page.getByTestId("proof").scrollIntoViewIfNeeded();
  await page.getByTestId("proof-tier-governed-research").click();
  await expect(page.getByTestId("proof-tier-label-atom-clinical")).toBeVisible();
});

test("external links and exclusions hold in the export", async ({ page }) => {
  await enter(page);
  for (const href of [
    "https://www.sessionbrain.com",
    "https://mission-joel-atom.vercel.app/#/neutralization",
  ]) {
    const link = page.locator(`a[href="${href}"]`).first();
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/);
    await expect(link).toHaveAttribute("rel", /noreferrer/);
  }
  const text = (await page.locator("body").innerText()).toLowerCase();
  for (const banned of ["rrg bio", "clinixai", "antimatterai", "antimatter ai"]) {
    expect(text).not.toContain(banned);
  }
});

test("no horizontal overflow in the export", async ({ page }) => {
  await enter(page);
  await page.getByTestId("guide-path-health").click();
  await page.getByTestId("impact-mission-cyber").click();
  await page.getByTestId("proof").scrollIntoViewIfNeeded();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

/* ------------------------------------------------------------- phase 3 export */

test("phase-3/4 sections survive the nested export", async ({ page }) => {
  await enter(page);

  // Opening clarity.
  await expect(page.getByTestId("hero-identity")).toContainText(/maker.s holding company/i);

  // Architecture chapter, ecosystem chapter and the orientation disclosure.
  await page.getByTestId("architecture").scrollIntoViewIfNeeded();
  await expect(page.getByTestId("arch-layer-governance")).toBeVisible();
  await page.getByTestId("ecosystem").scrollIntoViewIfNeeded();
  await page.getByTestId("eco-kind-ecosystem").click();
  await expect(page.getByTestId("eco-entry-wateros")).toBeVisible();
  await page.getByTestId("eco-kind-all").click();
  await page.getByTestId("reading").scrollIntoViewIfNeeded();
  await page.getByTestId("read-toggle").click();
  await expect(page.getByTestId("read-tax")).toContainText(/Ecosystem innovation/i);

  // The Impact Constellation hydrates, and its source mark is fully formed.
  await page.getByTestId("impact").scrollIntoViewIfNeeded();
  await expect(page.getByTestId("impact-mark")).toHaveAttribute("data-complete", "true");
  await page.getByTestId("impact-mission-food").click();
  await expect(page.getByTestId("impact-path-food")).toHaveAttribute("data-on", "true");

  // The governed mission window gates on a human in the export too.
  await page.getByTestId("governed").scrollIntoViewIfNeeded();
  await expect(page.getByTestId("gov-state-pill")).toContainText("NEEDS APPROVAL");
  await page.getByTestId("gov-approve").click();
  await expect(page.getByTestId("gov-state-pill")).toContainText("APPROVED");
  await expect(page.getByTestId("gov-stage-outcome")).toBeVisible();
  await page.getByTestId("gov-reset").click();

  // The three new demos all mount in the export.
  await page.getByTestId("impact-venture-agrios").click();
  await page.getByTestId("act-demo-agrios").click();
  await expect(page.getByTestId("agri-rail")).toContainText(/not a forecast/i);

  await page.getByTestId("portfolio-filter-all").click().catch(() => {});
  await page.getByTestId("venture-card-wateros").click();
  await page.getByTestId("act-demo-wateros").click();
  await expect(page.getByTestId("water-ownership")).toContainText(/not a Nirmata Holdings subsidiary/i);
  const idx = page.getByTestId("water-index");
  const start = await idx.innerText();
  await page.getByTestId("water-slider-demand").fill("150");
  await expect(idx).not.toHaveText(start);

  await page.getByTestId("portfolio-filter-all").click().catch(() => {});
  await page.getByTestId("venture-card-atom-vr").click();
  await page.getByTestId("act-demo-atom-vr").click();
  await page.getByTestId("vr-module-dojo").click();
  await expect(page.getByTestId("vr-modal-telemetry-label")).toContainText(/mock telemetry/i);
  await page.keyboard.press("Escape");

  // The command palette works in the export, and no floating utility exists.
  expect(await page.getByTestId("cmdk-open").count()).toBe(0);
  expect(await page.getByTestId("experience-control").count()).toBe(0);
  expect(await page.getByTestId("sound-toggle").count()).toBe(0);
  await page.getByTestId("nav-jump").click();
  await expect(page.getByTestId("cmdk")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("cmdk")).toHaveCount(0);
  await page.keyboard.press("ControlOrMeta+k");
  await expect(page.getByTestId("cmdk")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("cmdk")).toHaveCount(0);
});

test("new external links are safe in the export", async ({ page }) => {
  await enter(page);
  for (const href of ["https://wateros-seven.vercel.app/#/", "https://atom-vr.vercel.app/"]) {
    const link = page.locator(`a[href="${href}"]`).first();
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/);
    await expect(link).toHaveAttribute("rel", /noreferrer/);
  }
});

test("the exported hero fits a 1365x850 validator window with both CTAs clickable", async ({
  browser,
}, testInfo) => {
  test.skip(testInfo.project.name !== "export-1440", "viewport-specific, run once");
  const ctx = await browser.newContext({
    baseURL: testInfo.project.use.baseURL,
    viewport: { width: 1365, height: 850 },
  });
  const page = await ctx.newPage();
  const { failures } = watch(page);
  await enter(page);
  await page.waitForTimeout(1200);

  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  for (const id of ["hero-identity", "hero-cta-portfolio", "hero-cta-atlas"]) {
    const box = await page.getByTestId(id).boundingBox();
    expect(box, `${id} laid out`).not.toBeNull();
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.y + box!.height, `${id} inside 850px`).toBeLessThanOrEqual(850);
  }
  await expect(page.getByTestId("hero-cta-atlas")).toBeInViewport({ ratio: 1 });
  await page.getByTestId("hero-cta-atlas").click({ timeout: 3000 });
  await page.waitForTimeout(900);
  await expect(page.locator("#impact")).toBeInViewport();
  await page.screenshot({ path: "qa-v2/herofit-export-1365x850.png" });
  expect(failures.filter((f) => f.url.includes("127.0.0.1"))).toEqual([]);
  await ctx.close();
});
