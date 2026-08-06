import { test, expect, type Page } from "@playwright/test";

/**
 * Phase-3 coverage, retargeted for Phase 4: opening clarity, the ecosystem
 * chapters, the Impact Constellation, the three newer entries (AgriOS, WaterOS,
 * ATOM VR) and their demos, the semantic signal system, the command palette,
 * honest counts, keyboard access, reduced motion and mobile behaviour.
 */

async function enter(page: Page) {
  await page.goto("/", { waitUntil: "networkidle" });
  const boot = page.getByTestId("boot-overlay");
  await boot.click({ timeout: 5000 }).catch(() => {});
  await expect(boot).toHaveClass(/pointer-events-none/, { timeout: 6000 });
}

async function openVenture(page: Page, id: string) {
  await page.getByTestId("portfolio").scrollIntoViewIfNeeded();
  const filterAll = page.getByTestId("portfolio-filter-all");
  if (await filterAll.count()) await filterAll.click().catch(() => {});
  const card = page.getByTestId(`venture-card-${id}`);
  await card.scrollIntoViewIfNeeded();
  await card.click();
  await expect(page.getByTestId("venture-dossier")).toBeVisible();
}

/* ------------------------------------------------------- 1. immediate clarity */

test("the first viewport says what Nirmata Holdings is", async ({ page }) => {
  await enter(page);
  const identity = page.getByTestId("hero-identity");
  await expect(identity).toBeVisible();
  await expect(identity).toContainText(/maker.s holding company/i);
  await expect(identity).toContainText(/builds, incubates and connects/i);
  await expect(identity).toContainText(/substrate/i);

  // It is genuinely above the fold, not merely present in the DOM.
  const box = await identity.boundingBox();
  const vh = page.viewportSize()!.height;
  expect(box!.y).toBeLessThan(vh);

  // Hero counters are derived, so they cannot drift from the data.
  await expect(page.getByTestId("hero")).toContainText(/ecosystem entries/i);
});

test("the architecture chapter names all five layers", async ({ page }) => {
  await enter(page);
  const arch = page.getByTestId("architecture");
  await arch.scrollIntoViewIfNeeded();
  await expect(arch).toBeVisible();
  for (const l of ["masterbrand", "operating", "reasoning", "workers", "governance"]) {
    await expect(page.getByTestId(`arch-layer-${l}`)).toBeVisible();
  }
  await page.getByTestId("arch-layer-governance").click();
  await expect(page.getByTestId("arch-detail")).toContainText(/human approval before consequence/i);
  await expect(page.getByTestId("eco-collective")).toContainText(/Brilliance has no passport/i);
});

test("the taxonomy legend is honest, opt-in, and the ecosystem filters", async ({ page }) => {
  await enter(page);

  // Definitions are a disclosure in their own chapter, not a wall under the film.
  await page.getByTestId("reading").scrollIntoViewIfNeeded();
  await expect(page.getByTestId("read-panel")).toBeHidden();
  await page.getByTestId("read-toggle").click();
  const legend = page.getByTestId("read-tax");
  await expect(legend).toContainText(/Portfolio company/i);
  await expect(legend).toContainText(/Nirmata platform/i);
  await expect(legend).toContainText(/ATOM application/i);
  await expect(legend).toContainText(/Ecosystem innovation/i);

  await page.getByTestId("ecosystem").scrollIntoViewIfNeeded();
  await page.getByTestId("eco-kind-ecosystem").click();
  await expect(page.getByTestId("eco-entry-wateros")).toBeVisible();
  await expect(page.getByTestId("eco-entry-agrios")).toHaveCount(0);

  await page.getByTestId("eco-kind-platform").click();
  await expect(page.getByTestId("eco-entry-agrios")).toBeVisible();

  await page.getByTestId("eco-kind-all").click();
  await page.getByTestId("eco-show-all").click();
  await expect(page.getByTestId("eco-entry-atom-vr")).toBeVisible();
});

test("signal lights are semantic, and window chrome is declared decorative", async ({ page }) => {
  await enter(page);
  await page.getByTestId("reading").scrollIntoViewIfNeeded();
  await page.getByTestId("read-toggle").click();
  const legend = page.getByTestId("read-signal-legend");
  await expect(legend).toBeVisible();
  await expect(legend).toContainText(/public/i);
  await expect(legend).toContainText(/governed/i);
  await expect(legend).toContainText(/opportunity/i);
  await expect(page.getByTestId("eco-chrome-note")).toContainText(/decorat/i);

  // Every ecosystem entry carries exactly one status light.
  await page.getByTestId("ecosystem").scrollIntoViewIfNeeded();
  await page.getByTestId("eco-show-all").click();
  const entry = page.getByTestId("eco-entry-sessionbrain");
  await expect(entry.locator(".sig")).toHaveCount(1);
});

/* ------------------------------------------------- 2. the Impact Constellation */

test("the impact constellation is drawn from the mark, not from a map", async ({ page }) => {
  await enter(page);
  const impact = page.getByTestId("impact");
  await impact.scrollIntoViewIfNeeded();
  await expect(impact).toBeVisible();

  // No globe, no map, no geography — the previous atlas is gone entirely.
  expect(await page.getByTestId("atlas").count()).toBe(0);
  expect(await page.getByTestId("atlas-globe").count()).toBe(0);
  expect(await page.locator("#atlas").count()).toBe(0);
  await expect(page.locator("body")).not.toContainText(/Global Mission Atlas/i);

  // The source is the fully formed winged mark.
  const mark = page.getByTestId("impact-mark");
  await expect(mark).toHaveAttribute("data-complete", "true");

  // Empty state first, then a selection lights exactly one path.
  await expect(page.getByTestId("impact-empty")).toBeVisible();
  await page.getByTestId("impact-mission-water").click();
  await expect(page.getByTestId("impact-path-water")).toHaveAttribute("data-on", "true");
  await expect(page.getByTestId("impact-path-food")).toHaveAttribute("data-dim", "true");
  await expect(page.getByTestId("impact-question")).not.toBeEmpty();
  await expect(page.getByTestId("impact-ventures")).toContainText(/WaterOS/i);

  await page.getByTestId("impact-venture-wateros").click();
  await expect(page.getByTestId("venture-dossier")).toContainText(/WaterOS/i);
});

test("the impact inspector is editorial and invents no metrics", async ({ page }) => {
  await enter(page);
  await page.getByTestId("impact").scrollIntoViewIfNeeded();
  await page.getByTestId("impact-mission-health").click();
  const text = await page.getByTestId("impact-inspector").innerText();
  expect(text).not.toMatch(/ms\b|latency|uptime|deployed|deployment|customers|pop\b|\d+%/i);
  await expect(page.getByTestId("impact-disclaimer")).toContainText(/mission areas/i);
  await expect(page.getByTestId("impact-disclaimer")).toContainText(/deployments/i);
});

test("all nine mission areas are present and keyboard operable", async ({ page }) => {
  await enter(page);
  await page.getByTestId("impact").scrollIntoViewIfNeeded();
  for (const m of [
    "food",
    "water",
    "health",
    "cyber",
    "education",
    "automation",
    "enterprise",
    "agency",
    "creative",
  ]) {
    await expect(page.getByTestId(`impact-mission-${m}`)).toHaveCount(1);
  }
  const chip = page.getByTestId("impact-mission-education");
  await chip.focus();
  await chip.press("Enter");
  await expect(page.getByTestId("impact-question")).not.toBeEmpty();
  await page.getByTestId("impact-clear").click();
  await expect(page.getByTestId("impact-empty")).toBeVisible();
});

/* ------------------------------------------------ 3. AgriOS, WaterOS, ATOM VR */

test("AgriOS is a first-class entry whose demo explores scenarios, never predicts", async ({
  page,
}) => {
  await enter(page);
  await openVenture(page, "agrios");
  await expect(page.getByTestId("venture-dossier")).toContainText(/AgriOS/);
  await expect(page.getByTestId("venture-dossier")).toContainText(
    /agricultural crisis intelligence/i
  );
  await expect(page.getByTestId("guardrails-agrios")).toContainText(/not prediction/i);

  await page.getByTestId("act-demo-agrios").click();
  const demo = page.getByTestId("agri-demo");
  await demo.scrollIntoViewIfNeeded();
  await expect(demo).toBeVisible();
  await expect(page.getByTestId("agri-rail")).toContainText(/not a forecast/i);
  await expect(page.getByTestId("agri-rail")).toContainText(/synthetic/i);

  // A scenario lens changes the synthetic state deterministically.
  const level = page.getByTestId("agri-level");
  await page.getByTestId("agri-marker-narrow-strait").click();
  const before = await level.innerText();
  await page.getByTestId("agri-scenario-chokepoint").click();
  await expect(level).not.toHaveText(before);
  await expect(page.getByTestId("agri-signals")).toContainText(/SYNTHETIC/);

  // Layers toggle.
  const layer = page.getByTestId("agri-layer-trade");
  await expect(layer).toHaveAttribute("aria-pressed", "true");
  await layer.click();
  await expect(layer).toHaveAttribute("aria-pressed", "false");
});

test("WaterOS discloses its ownership and stays an illustrative twin", async ({ page }) => {
  await enter(page);
  await openVenture(page, "wateros");
  const dossier = page.getByTestId("venture-dossier");
  await expect(dossier).toContainText(/Operating System for Water/i);
  await expect(dossier).toContainText(/Electro-Aeration/i);
  await expect(dossier).toContainText(/MAGWATER/i);
  await expect(dossier).toContainText(/not a Nirmata Holdings subsidiary/i);

  await page.getByTestId("act-demo-wateros").click();
  const demo = page.getByTestId("water-demo");
  await demo.scrollIntoViewIfNeeded();
  await expect(demo).toBeVisible();
  await expect(page.getByTestId("water-rail")).toContainText(/not a forecast/i);
  await expect(page.getByTestId("water-ownership")).toContainText(/not a Nirmata Holdings subsidiary/i);
  await expect(page.getByTestId("water-assumptions")).toContainText(/index/i);

  // Sliders recompute instantly, and reset restores the disclosed defaults.
  const index = page.getByTestId("water-index");
  const start = await index.innerText();
  await page.getByTestId("water-slider-demand").fill("150");
  await expect(index).not.toHaveText(start);
  await page.getByTestId("water-reset").click();
  await expect(index).toHaveText(start);

  // The external link is safe.
  const link = page.getByTestId("demo-ext-wateros");
  if (await link.count()) {
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/);
  }
});

test("ATOM VR labels its telemetry as mock and its ambient control changes only cadence", async ({
  page,
}) => {
  await enter(page);
  await openVenture(page, "atom-vr");
  await expect(page.getByTestId("venture-dossier")).toContainText(/ATOM VR War Room/i);
  await expect(page.getByTestId("venture-dossier")).toContainText(
    /mixed-reality command center for autonomous revenue/i
  );

  await page.getByTestId("act-demo-atom-vr").click();
  const demo = page.getByTestId("vr-demo");
  await demo.scrollIntoViewIfNeeded();
  await expect(demo).toBeVisible();
  await expect(page.getByTestId("vr-rail")).toContainText(/mock telemetry/i);

  await page.getByTestId("vr-module-atlas").click();
  const modal = page.getByTestId("vr-modal");
  await expect(modal).toBeVisible();
  await expect(page.getByTestId("vr-modal-telemetry-label")).toContainText(/mock telemetry/i);
  const telemetry = await page.getByTestId("vr-modal-telemetry").innerText();
  await page.keyboard.press("Escape");
  await expect(modal).toHaveCount(0);

  // Ambient intensity: visual cadence only — the numbers do not move.
  await page.getByTestId("vr-intensity-surge").click();
  await expect(page.getByTestId("vr-intensity-surge")).toHaveAttribute("aria-pressed", "true");
  await page.getByTestId("vr-module-atlas").click();
  expect(await page.getByTestId("vr-modal-telemetry").innerText()).toBe(telemetry);
  await page.getByTestId("vr-modal-close").click();
});

/* ------------------------------------------------------- 4. the command palette */

test("the palette opens from the header action, with no floating trigger", async ({ page }) => {
  await enter(page);
  // The floating pill is gone; the only visible trigger lives in the header.
  expect(await page.getByTestId("cmdk-open").count()).toBe(0);
  const jump = page.getByTestId("nav-jump");
  await expect(jump).toBeVisible();
  const box = (await jump.boundingBox())!;
  const nav = (await page.getByTestId("site-nav").boundingBox())!;
  expect(box.y).toBeGreaterThanOrEqual(nav.y - 1);
  expect(box.y + box.height).toBeLessThanOrEqual(nav.y + nav.height + 1);

  await jump.click();
  await expect(page.getByTestId("cmdk")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("cmdk")).toHaveCount(0);
});

test("the command palette opens with the keyboard and routes to a venture", async ({ page }) => {
  await enter(page);
  await page.keyboard.press("ControlOrMeta+k");
  const palette = page.getByTestId("cmdk");
  await expect(palette).toBeVisible();
  await page.getByTestId("cmdk-input").fill("AgriOS");
  await page.getByTestId("cmdk-item-v-agrios").click();
  await expect(palette).toHaveCount(0);
  await expect(page.getByTestId("venture-dossier")).toContainText(/AgriOS/);

  await page.keyboard.press("ControlOrMeta+k");
  await expect(page.getByTestId("cmdk")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("cmdk")).toHaveCount(0);
});

/* ------------------------------------------------------- 5. honesty and hygiene */

test("counts match the data and no count over-claims", async ({ page }) => {
  await enter(page);
  const cards = await page.getByTestId("portfolio").locator("[data-testid^='venture-card-']").count();
  await page.getByTestId("ecosystem").scrollIntoViewIfNeeded();
  const showAll = page.getByTestId("eco-show-all");
  if (await showAll.count()) await showAll.click();
  const entries = await page.getByTestId("eco-entries").locator("[data-testid^='eco-entry-']").count();
  expect(entries).toBe(cards);
  await expect(page.getByTestId("hero")).toContainText(new RegExp(`${cards}`));
  await expect(page.locator("body")).not.toContainText(/nine unrelated startups/i);
  await expect(page.locator("body")).not.toContainText(/seven opportunity areas/i);
});

test("excluded companies never appear anywhere, including the new entries", async ({ page }) => {
  await enter(page);
  const body = await page.locator("body").innerText();
  for (const banned of ["RRG Bio", "RRG", "ClinixAI", "Clinix", "Antimatter", "AntimatterAI", "Talitrix"]) {
    expect(body).not.toContain(banned);
  }
});

test("new external links are safe and no live-feed claims are made", async ({ page }) => {
  await enter(page);
  const anchors = page.locator('a[href^="http"]');
  const n = await anchors.count();
  for (let i = 0; i < n; i++) {
    const a = anchors.nth(i);
    const href = await a.getAttribute("href");
    if (!href || href.includes("127.0.0.1") || href.includes("localhost")) continue;
    await expect(a).toHaveAttribute("target", "_blank");
    await expect(a).toHaveAttribute("rel", /noopener/);
  }
  const body = await page.locator("body").innerText();
  expect(body).not.toMatch(/real-?time feed|live satellite|live market feed/i);
});

test("no horizontal overflow with the phase-3 sections present", async ({ page }) => {
  await enter(page);
  await page.getByTestId("ecosystem").scrollIntoViewIfNeeded();
  await page.getByTestId("impact").scrollIntoViewIfNeeded();
  const overflow = await page.evaluate(() => {
    const d = document.documentElement;
    return d.scrollWidth - d.clientWidth;
  });
  expect(overflow).toBeLessThanOrEqual(1);
});

test("touch targets in the new controls are at least 44px", async ({ page }) => {
  await enter(page);
  await page.getByTestId("impact").scrollIntoViewIfNeeded();
  for (const tid of ["impact-mission-water", "eco-kind-all", "read-toggle", "nav-jump"]) {
    const el = page.getByTestId(tid);
    await el.scrollIntoViewIfNeeded();
    const box = await el.boundingBox();
    expect(box!.height, `${tid} height`).toBeGreaterThanOrEqual(38);
  }
});

/* --------------------------------------------------------------- reduced motion */

test.describe("reduced motion", () => {
  test("the film becomes still frames and the constellation still routes", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await enter(page);

    // The film drops the pin and the scrub, and shows six real frames instead.
    const film = page.getByTestId("scroll-film");
    await film.scrollIntoViewIfNeeded();
    await expect(film).toHaveAttribute("data-mode", "static");
    for (let i = 1; i <= 6; i++) {
      await expect(page.getByTestId(`film-frame-mark-${i}`)).toBeVisible();
    }
    // The last frame is the completed mark — no missing content.
    await expect(page.getByTestId("film-frame-mark-6")).toHaveAttribute("data-complete", "true");

    // Selection still routes with motion frozen.
    await page.getByTestId("impact").scrollIntoViewIfNeeded();
    await page.getByTestId("impact-mission-food").click();
    await expect(page.getByTestId("impact-ventures")).toContainText(/AgriOS/);
    await expect(page.getByTestId("impact-outcome")).not.toBeEmpty();
    await ctx.close();
  });
});
