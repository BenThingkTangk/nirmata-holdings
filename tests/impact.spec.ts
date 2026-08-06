import { test, expect, type Page } from "@playwright/test";

/**
 * Impact-layer coverage: the two new portfolio worlds, both mini-demos, the
 * guided portfolio path, the impact constellation, the proof architecture,
 * external link hygiene, exclusions, mobile overflow, reduced motion, keyboard.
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

/* ------------------------------------------------------------------ portfolio */

test("SessionBrain and the ATOM Clinical Innovation Engine are first-class portfolio entries", async ({
  page,
}) => {
  await enter(page);
  await page.getByTestId("portfolio").scrollIntoViewIfNeeded();
  const all = page.getByTestId("portfolio-filter-all");
  if (await all.count()) await all.click().catch(() => {});

  const sb = page.getByTestId("venture-card-sessionbrain");
  await expect(sb).toBeVisible();
  await expect(sb).toContainText("SessionBrain");
  await expect(page.getByTestId("card-tier-sessionbrain")).toContainText(/live public experience/i);

  const ce = page.getByTestId("venture-card-atom-clinical");
  await expect(ce).toBeVisible();
  await expect(ce).toContainText("ATOM Clinical Innovation Engine");
  await expect(page.getByTestId("card-tier-atom-clinical")).toContainText(
    /governed research workspace/i
  );
});

test("action grammar: enter world / inspect proof / try demo, and honest absence", async ({
  page,
}) => {
  await enter(page);
  await openVenture(page, "sessionbrain");
  const row = page.getByTestId("actions-sessionbrain");
  await expect(row.getByTestId("act-world-sessionbrain")).toBeVisible();
  await expect(row.getByTestId("act-proof-sessionbrain")).toBeVisible();
  await expect(row.getByTestId("act-demo-sessionbrain")).toBeVisible();

  // A mission-area venture must not pretend to have a demo.
  await openVenture(page, "atom-console");
  await expect(page.getByTestId("act-nodemo-atom-console")).toBeVisible();
  await expect(page.getByTestId("act-demo-atom-console")).toHaveCount(0);
});

/* --------------------------------------------------------------- SessionBrain */

test("SessionBrain demo is labelled simulated and analysis is deterministic", async ({ page }) => {
  await enter(page);
  await openVenture(page, "sessionbrain");
  const demo = page.getByTestId("sb-demo");
  await demo.scrollIntoViewIfNeeded();
  await expect(demo).toBeVisible();

  await expect(page.getByTestId("sb-sim-label")).toContainText(/simulated/i);
  await expect(page.getByTestId("sb-sim-label")).toContainText(/no upload/i);
  await expect(page.getByTestId("sb-moves-empty")).toBeVisible();

  await page.getByTestId("sb-analyze").click();
  await expect(page.getByTestId("sb-moves")).toBeVisible({ timeout: 15000 });
  await expect(page.getByTestId("sb-status")).not.toBeEmpty();

  const health = page.getByTestId("sb-health");
  const before = await health.innerText();
  const firstMove = page.getByTestId("sb-moves").locator("[data-testid^='sb-apply-']").first();
  await firstMove.click();
  await expect(firstMove).toHaveAttribute("aria-pressed", "true");
  await expect(async () => {
    expect(await health.innerText()).not.toBe(before);
  }).toPass({ timeout: 5000 });
});

/* ------------------------------------------------------------ Clinical engine */

test("Clinical engine keeps facts and hypotheses apart, with research-only guardrails", async ({
  page,
}) => {
  await enter(page);
  await openVenture(page, "atom-clinical");
  const demo = page.getByTestId("ce-demo");
  await demo.scrollIntoViewIfNeeded();
  await expect(demo).toBeVisible();

  await expect(page.getByTestId("ce-rail")).toContainText(/research ideation only/i);
  await expect(page.getByTestId("ce-target-lock")).toContainText("TARGET CONFIRMED IN PATIENT: NO");
  await expect(demo).toContainText(/MISSION JOEL/);
  await expect(demo).toContainText(/Clinical Innovation Engine/);

  // Never diagnostic.
  const body = (await page.locator("body").innerText()).toLowerCase();
  expect(body).not.toContain("diagnostic tool");

  await expect(page.getByTestId("ce-facts")).toBeVisible();
  await expect(page.getByTestId("ce-hypotheses")).toBeVisible();

  // Role selector reframes without changing the guardrails.
  await page.getByTestId("ce-role-auditor").click();
  await expect(page.getByTestId("ce-role-auditor")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("ce-framing")).not.toBeEmpty();
  await expect(page.getByTestId("ce-target-lock")).toContainText("NO");

  // Toggling an unverified fact warns and moves the posterior.
  const post = page.getByTestId("ce-bayes-h1");
  const before = await post.innerText();
  await page.getByTestId("ce-fact-f5").click();
  await expect(page.getByTestId("ce-unverified-warning")).toBeVisible();
  // f3 supports h1, so it must move that posterior; f5 (unverified) must not.
  const afterUnverified = await post.innerText();
  expect(afterUnverified).toBe(before);
  await page.getByTestId("ce-fact-f3").click();
  await expect(async () => {
    expect(await post.innerText()).not.toBe(before);
  }).toPass({ timeout: 5000 });

  // Human review handoff.
  await page.getByTestId("ce-review").click();
  await expect(page.getByTestId("ce-audit-note")).toContainText(/human/i);
});

/* ------------------------------------------------------------------ guided path */

test("guided portfolio path assembles a deterministic route and launches it", async ({ page }) => {
  await enter(page);
  const guide = page.getByTestId("guide");
  await guide.scrollIntoViewIfNeeded();
  await expect(guide.getByRole("heading", { name: /what problem are you/i })).toBeVisible();
  await expect(page.getByTestId("guide-honesty")).toContainText(/deterministic/i);
  await expect(page.getByTestId("guide-empty")).toBeVisible();

  await page.getByTestId("guide-path-creative").click();
  const route = page.getByTestId("guide-route");
  await expect(route).toBeVisible();
  await expect(page.getByTestId("guide-step-sessionbrain")).toBeVisible();

  await page.getByTestId("guide-launch").click();
  await expect(page.getByTestId("guide-progress")).toContainText(/stop 1 of/i);
  await expect(page.getByTestId("venture-dossier")).toBeVisible();
  await expect(page.getByTestId("venture-dossier")).toContainText("SessionBrain");

  await page.getByTestId("guide-next").click();
  await expect(page.getByTestId("guide-progress")).toContainText(/stop 2 of/i);
});

/* ------------------------------------------------------- impact constellation */

test("the impact constellation states mission areas, not deployments, and routes to ventures", async ({
  page,
}) => {
  await enter(page);
  const impact = page.getByTestId("impact");
  await impact.scrollIntoViewIfNeeded();
  await expect(impact).toBeVisible();
  await expect(page.getByTestId("impact-disclaimer")).toContainText(
    /not deployments, customers, market presence, geography or quantified impact/i
  );
  await expect(impact).toContainText(/mission areas/i);

  await page.getByTestId("impact-mission-health").click();
  await expect(page.getByTestId("impact-ventures")).toContainText(/PhysioPS|Clinical/i);
  await expect(page.getByTestId("impact-outcome")).not.toBeEmpty();

  await page.getByTestId("impact-venture-atom-clinical").click();
  await expect(page.getByTestId("venture-dossier")).toContainText("ATOM Clinical Innovation Engine");
});

/* ------------------------------------------------------------------------ proof */

test("proof architecture uses the four status labels and a stage timeline", async ({ page }) => {
  await enter(page);
  const proof = page.getByTestId("proof");
  await proof.scrollIntoViewIfNeeded();
  await expect(proof.getByRole("heading", { name: /evidence before/i })).toBeVisible();

  for (const t of ["live-public", "prototype", "governed-research", "mission"]) {
    await expect(page.getByTestId(`proof-tier-${t}`)).toBeVisible();
  }
  await expect(proof).toContainText(/live public experience/i);
  await expect(proof).toContainText(/interactive prototype/i);
  await expect(proof).toContainText(/governed research workspace/i);
  await expect(proof).toContainText(/mission opportunity area/i);

  // Filtering the ledger by status.
  await page.getByTestId("proof-tier-governed-research").click();
  await expect(page.getByTestId("proof-tier-label-atom-clinical")).toBeVisible();
  await expect(page.getByTestId("proof-tier-label-mousington")).toHaveCount(0);

  // Timeline is stage-based, keyboard operable, and invents no dates.
  const stage = page.getByTestId("proof-stage-thesis");
  await stage.click();
  await expect(page.getByTestId("proof-stage-panel")).toBeVisible();
  await stage.press("ArrowRight");
  await expect(page.getByTestId("proof-stage-panel")).toBeVisible();
  await expect(page.getByTestId("proof-stage-panel")).not.toContainText(/20\d\d/);
});

/* ------------------------------------------------- links, exclusions, hygiene */

test("both public URLs open safely in a new tab", async ({ page }) => {
  await enter(page);
  for (const href of [
    "https://www.sessionbrain.com",
    "https://mission-joel-atom.vercel.app/#/neutralization",
  ]) {
    const links = page.locator(`a[href="${href}"]`);
    await expect(links.first()).toHaveCount(1);
    const n = await links.count();
    for (let i = 0; i < n; i++) {
      await expect(links.nth(i)).toHaveAttribute("target", "_blank");
      await expect(links.nth(i)).toHaveAttribute("rel", /noopener/);
      await expect(links.nth(i)).toHaveAttribute("rel", /noreferrer/);
    }
  }
});

test("excluded entities never appear, and no invented proof claims", async ({ page }) => {
  await enter(page);
  await page.getByTestId("proof").scrollIntoViewIfNeeded();
  const text = (await page.locator("body").innerText()).toLowerCase();
  for (const banned of ["rrg bio", "clinixai", "antimatterai", "antimatter ai"]) {
    expect(text, `must not mention ${banned}`).not.toContain(banned);
  }
  for (const banned of ["fda", "hipaa certified", "iso 27001", "soc 2", "patent pending"]) {
    expect(text, `must not claim ${banned}`).not.toContain(banned);
  }
});

test("no horizontal overflow with the new sections open", async ({ page }) => {
  await enter(page);
  await page.getByTestId("guide-path-health").click();
  await page.getByTestId("impact-mission-cyber").click();
  await openVenture(page, "atom-clinical");
  await page.getByTestId("proof").scrollIntoViewIfNeeded();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

test("reduced motion: analysis still resolves and the playhead does not animate", async ({
  browser,
}) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await enter(page);
  await openVenture(page, "sessionbrain");
  await page.getByTestId("sb-analyze").click();
  await expect(page.getByTestId("sb-moves")).toBeVisible({ timeout: 8000 });
  const animated = await page.evaluate(() => {
    const el = document.querySelector(".sb-playhead");
    if (!el) return "none";
    return getComputedStyle(el).animationName;
  });
  expect(["none", ""]).toContain(animated);
  await ctx.close();
});

test("keyboard: guided path chips and mission nodes are reachable and operable", async ({
  page,
}) => {
  await enter(page);
  const chip = page.getByTestId("guide-path-cyber");
  await chip.scrollIntoViewIfNeeded();
  await chip.focus();
  await expect(chip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("guide-route")).toBeVisible();

  const mission = page.getByTestId("impact-mission-education");
  await mission.scrollIntoViewIfNeeded();
  await mission.focus();
  await expect(mission).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("impact-ventures")).not.toBeEmpty();

  // Arrow keys walk the mission group without leaving the section.
  await page.keyboard.press("ArrowRight");
  await expect(page.getByTestId("impact-mission-automation")).toBeFocused();
});
