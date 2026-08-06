import { test, expect, type Page } from "@playwright/test";

/**
 * Phase-4 regressions — the production-candidate contract.
 *
 * These assert the *corrections*, not the features: the floating utility layer
 * is gone rather than hidden, the film runs directly after the hero and actually
 * constructs the winged N, the ecosystem explainer is split and no longer dense,
 * the globe atlas is deleted, the Impact Constellation replaces it, and the
 * governed mission window gates on a human.
 */

async function enter(page: Page) {
  await page.goto("/", { waitUntil: "networkidle" });
  const boot = page.getByTestId("boot-overlay");
  await boot.click({ timeout: 5000 }).catch(() => {});
  await expect(boot).toHaveClass(/pointer-events-none/, { timeout: 6000 });
}

/** Scroll in viewport-sized steps so scroll-linked and IO-driven work runs. */
async function warm(page: Page) {
  const h = page.viewportSize()!.height;
  const total = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < total; y += Math.round(h * 0.8)) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(70);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
}

/* ------------------------------------------- 1. the floating UI is gone */

test("the overture rail and every floating control are deleted, not hidden", async ({ page }) => {
  await enter(page);

  for (const id of [
    "chapter-rail",
    "chapters",
    "experience-control",
    "cmdk-open",
    "sound-toggle",
    "intensity-calm",
    "intensity-live",
    "intensity-surge",
    "intensity-locked",
  ]) {
    expect(await page.getByTestId(id).count(), `${id} must not exist`).toBe(0);
  }
  for (const sel of [
    ".chapter-rail",
    ".chapter-dot",
    ".xp",
    ".xp-btn",
    ".cmdk-hint",
    ".sound-toggle",
  ]) {
    expect(await page.locator(sel).count(), `${sel} must not exist`).toBe(0);
  }

  // No global intensity state is written to the document any more.
  expect(await page.evaluate(() => document.documentElement.dataset.intensity ?? null)).toBeNull();

  // And no stray copy from the removed controls survives.
  const body = await page.locator("body").innerText();
  expect(body).not.toMatch(/jump to anything/i);
  expect(body).not.toMatch(/sound (on|off)/i);
  expect(body).not.toMatch(/experience\s+(calm|live|surge)/i);
});

test("nothing fixed covers content at any scroll depth, on desktop or mobile", async ({ page }) => {
  await enter(page);
  const probe = async () =>
    page.evaluate(() => {
      const bad: string[] = [];
      document.querySelectorAll<HTMLElement>("body *").forEach((el) => {
        const st = getComputedStyle(el);
        if (st.position !== "fixed") return;
        if (st.display === "none" || st.visibility === "hidden") return;
        if (Number(st.opacity) === 0 || st.pointerEvents === "none") return;
        if (el.closest("[data-testid='site-nav']")) return;
        if (el.classList.contains("scroll-progress") || el.classList.contains("skip-link")) return;
        if (el.getAttribute("data-testid") === "boot-overlay") return;
        if (el.closest("[data-testid='cmdk-scrim']")) return;
        const r = el.getBoundingClientRect();
        if (r.width > 4 && r.height > 4) bad.push(el.getAttribute("data-testid") || el.className.toString().slice(0, 50));
      });
      return bad;
    });

  const depths = [0, 0.25, 0.5, 0.75, 1];
  for (const d of depths) {
    await page.evaluate((f) => window.scrollTo(0, document.body.scrollHeight * f), d);
    await page.waitForTimeout(180);
    expect(await probe(), `fixed overlays at ${d * 100}% scroll`).toEqual([]);
  }
});

/* ---------------------------------- 2. hero -> film -> ecosystem order */

test("the film sits directly after the hero, before any explainer", async ({ page }) => {
  await enter(page);
  const y = async (sel: string) =>
    page.locator(sel).evaluate((el) => el.getBoundingClientRect().top + window.scrollY);

  const hero = await y("[data-testid='hero']");
  const film = await y("#film");
  const arch = await y("#architecture");
  const eco = await y("#ecosystem");
  const reading = await y("#reading");
  const impact = await y("#impact");

  expect(film, "film after hero").toBeGreaterThan(hero);
  expect(arch, "architecture after the film").toBeGreaterThan(film);
  expect(eco, "ecosystem after architecture").toBeGreaterThan(arch);
  expect(reading, "orientation after the ecosystem").toBeGreaterThan(eco);
  expect(impact, "impact after orientation").toBeGreaterThan(reading);

  // Nothing explanatory may be wedged between the hero and the film.
  const between = await page.evaluate(() => {
    const main = document.querySelector("main")!;
    const kids = Array.from(main.children);
    const hi = kids.findIndex((k) => k.getAttribute("data-testid") === "hero");
    const fi = kids.findIndex((k) => k.id === "film");
    return fi - hi;
  });
  expect(between, "film is the next section after the hero").toBe(1);
});

test("all six film beats are present, with distinct motion language", async ({ page }) => {
  await enter(page);
  const film = page.getByTestId("scroll-film");
  await expect(film).toHaveAttribute("data-mode", "scrub");

  const beats: [string, RegExp][] = [
    ["field", /only possibility/i],
    ["mark", /gathers into intention/i],
    ["spine", /Brain, Spine, Worker/i],
    ["branch", /branches into ventures/i],
    ["outcome", /ends at a person/i],
    ["thesis", /only meaningful when it improves life/i],
  ];
  for (const [k, copy] of beats) {
    await expect(page.getByTestId(`film-stage-${k}`)).toContainText(copy);
  }
  await expect(page.getByTestId("film-note")).toContainText(/scroll to run the sequence/i);
});

test("the winged N actually constructs and completes as the film is scrubbed", async ({ page }) => {
  await enter(page);
  const film = page.locator("#film");
  const top = await film.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  const height = await film.evaluate((el) => (el as HTMLElement).offsetHeight);
  const mark = page.getByTestId("film-mark");

  // At the very start of the film the mark has not been drawn.
  await page.evaluate((v) => window.scrollTo(0, v), top + 4);
  await page.waitForTimeout(320);
  const start = Number(await mark.getAttribute("data-build"));
  expect(start, "mark starts unbuilt").toBeLessThan(0.2);

  // Partway in, strokes are appearing.
  await page.evaluate((v) => window.scrollTo(0, v), top + height * 0.18);
  await page.waitForTimeout(320);
  const mid = Number(await mark.getAttribute("data-build"));
  expect(mid, "mark builds progressively").toBeGreaterThan(start);

  // By the branch beat the letterform is complete and every stroke is drawn.
  await page.evaluate((v) => window.scrollTo(0, v), top + height * 0.55);
  await page.waitForTimeout(360);
  await expect(mark).toHaveAttribute("data-complete", "true");
  const strokes = mark.locator("[data-stroke]");
  expect(await strokes.count(), "nine ordered strokes").toBe(9);
  const undrawn = await mark.locator("[data-stroke][data-drawn='false']").count();
  expect(undrawn, "all strokes drawn at completion").toBe(0);
});

test("on desktop the film mark never overlaps the film copy", async ({ page }) => {
  await enter(page);
  const film = page.locator("#film");
  const top = await film.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  const height = await film.evaluate((el) => (el as HTMLElement).offsetHeight);
  for (const p of [0.2, 0.45, 0.7, 0.9]) {
    await page.evaluate((v) => window.scrollTo(0, v), top + height * p);
    await page.waitForTimeout(320);
    const clash = await page.evaluate(() => {
      const mark = document.querySelector(".film-mark")!.getBoundingClientRect();
      const active = document.querySelector('.film-beat[data-on="true"]')!.getBoundingClientRect();
      const ox = Math.min(mark.right, active.right) - Math.max(mark.left, active.left);
      const oy = Math.min(mark.bottom, active.bottom) - Math.max(mark.top, active.top);
      return ox > 8 && oy > 8;
    });
    expect(clash, `mark clear of the active beat at ${p}`).toBe(false);
  }
});

test("the winged mark reappears later as a section transition", async ({ page }) => {
  await enter(page);
  await warm(page);
  const t = page.getByTestId("mark-transition");
  await t.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await expect(t).toBeVisible();
  const build = Number(await page.getByTestId("transition-mark").getAttribute("data-build"));
  expect(build, "transition mark reconstructs").toBeGreaterThan(0.5);

  // It arrives before the founders, as a lead-in rather than an afterthought.
  const y = async (sel: string) =>
    page.locator(sel).evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  expect(await y("[data-testid='mark-transition']")).toBeLessThan(await y("#founders"));
});

/* ------------------------------- 3. the ecosystem explainer is de-smooshed */

test("the ecosystem explainer is three chapters, not one mega section", async ({ page }) => {
  await enter(page);
  for (const id of ["architecture", "ecosystem", "reading"]) {
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }
  // The old single stack is gone.
  expect(await page.locator("[data-testid^='eco-stratum-']").count()).toBe(0);

  // Chapter A carries the architecture only — no venture cards, no taxonomy.
  const arch = page.getByTestId("architecture");
  expect(await arch.locator("[data-testid^='eco-entry-']").count()).toBe(0);
  expect(await arch.locator("[data-testid^='read-tax']").count()).toBe(0);

  // Chapter B shows a readable first run, not all fourteen at once.
  await page.getByTestId("ecosystem").scrollIntoViewIfNeeded();
  const first = await page.locator("[data-testid^='eco-entry-']").count();
  expect(first, "progressive reveal: six first").toBeLessThanOrEqual(6);
  await page.getByTestId("eco-show-all").click();
  expect(await page.locator("[data-testid^='eco-entry-']").count()).toBeGreaterThan(first);
});

test("ecosystem density floors: card size, padding, gaps and copy size", async ({ page }) => {
  await enter(page);
  await page.getByTestId("ecosystem").scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);

  const cards = page.locator("[data-testid^='eco-entry-']");
  const n = await cards.count();
  expect(n).toBeGreaterThan(2);

  for (let i = 0; i < Math.min(n, 6); i++) {
    const card = cards.nth(i);
    const box = (await card.boundingBox())!;
    expect(box.height, `card ${i} height floor`).toBeGreaterThanOrEqual(168);
    expect(box.width, `card ${i} width floor`).toBeGreaterThanOrEqual(280);
    const pad = await card.evaluate((el) => parseFloat(getComputedStyle(el).paddingTop));
    expect(pad, `card ${i} padding floor`).toBeGreaterThanOrEqual(20);
  }

  // Real gutters between cards.
  const gap = await page
    .getByTestId("eco-entries")
    .evaluate((el) => parseFloat(getComputedStyle(el).rowGap || "0"));
  expect(gap, "grid gutter floor").toBeGreaterThanOrEqual(16);

  // Body copy is never tiny mono.
  const sizes = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".eco-card-line, .arch-line, .impact-reading")).map((el) =>
      parseFloat(getComputedStyle(el).fontSize)
    )
  );
  expect(Math.min(...sizes), "smallest body copy").toBeGreaterThanOrEqual(14);

  // Section rhythm: the chapters are not stacked on top of each other.
  const rhythm = await page
    .getByTestId("ecosystem")
    .evaluate((el) => parseFloat(getComputedStyle(el).paddingTop));
  expect(rhythm, "section rhythm floor").toBeGreaterThanOrEqual(72);
});

/* ------------------------------ 4. the globe atlas is gone, replaced */

test("no globe, no map, no Global Mission Atlas string or code remains", async ({ page }) => {
  await enter(page);
  const body = await page.locator("body").innerText();
  expect(body).not.toMatch(/global mission atlas/i);
  expect(body).not.toMatch(/mission atlas/i);
  expect(body).not.toMatch(/mission signals active/i);

  for (const id of [
    "atlas",
    "atlas-globe",
    "atlas-globe-fallback",
    "atlas-hud-lens",
    "atlas-status",
    "atlas-chrome",
  ]) {
    expect(await page.getByTestId(id).count(), `${id} must not exist`).toBe(0);
  }
  expect(await page.locator("#atlas").count()).toBe(0);
  // Also check the served markup, not just visible text: strings hidden behind a
  // collapsed control still ship to the client.
  const html = await page.content();
  expect(html).not.toMatch(/Global Mission Atlas/i);
  expect(await page.locator("[data-testid^='atlas-']").count()).toBe(0);

  // The nav no longer points at a removed section.
  expect(await page.locator("a[href='#atlas']").count()).toBe(0);
  await expect(page.getByTestId("site-nav")).toContainText(/Impact/);
});

test("the Impact Constellation spotlights one path and reads as prose", async ({ page }) => {
  await enter(page);
  const impact = page.getByTestId("impact");
  await impact.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);

  // Nine missions around one fully formed mark.
  expect(await page.locator("[data-testid^='impact-mission-']").count()).toBe(9);
  await expect(page.getByTestId("impact-mark")).toHaveAttribute("data-complete", "true");

  await page.getByTestId("impact-mission-cyber").click();
  await expect(page.getByTestId("impact-path-cyber")).toHaveAttribute("data-on", "true");
  const dimmed = await page.locator("[data-testid^='impact-path-'][data-dim='true']").count();
  expect(dimmed, "the other eight paths step back").toBe(8);

  // The four editorial steps resolve.
  await expect(page.getByTestId("impact-steps")).toBeVisible();
  await expect(page.getByTestId("impact-ventures")).not.toBeEmpty();
  await expect(page.getByTestId("impact-outcome")).not.toBeEmpty({ timeout: 4000 });

  // Honest framing, and no dashboard vocabulary in the inspector itself. (The
  // disclaimer deliberately names deployments and customers in order to deny them.)
  const text = await page.getByTestId("impact-inspector").innerText();
  expect(text).not.toMatch(/uptime|latency|throughput|coverage|deployments|customers/i);
  await expect(page.getByTestId("impact-disclaimer")).toContainText(/mission areas/i);
});

/* ------------------------------ 5. the governed mission window (ATOM) */

test("the governed window runs objective -> approval -> evidence -> outcome", async ({ page }) => {
  await enter(page);
  const gov = page.getByTestId("governed");
  await gov.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1800);

  for (const stage of ["objective", "brain", "plan", "workers"]) {
    await expect(page.getByTestId(`gov-stage-${stage}`)).toBeVisible();
  }
  // Nothing past the gate exists before a human decides.
  expect(await page.getByTestId("gov-stage-outcome").count()).toBe(0);
  await expect(page.getByTestId("gov-state-pill")).toContainText("NEEDS APPROVAL");
  await expect(page.getByTestId("gov-sim")).toContainText(/simulated/i);

  // The approval gate is the visually dominant state.
  const gate = page.getByTestId("gov-gate");
  await expect(gate).toHaveAttribute("data-state", "waiting");
  const gold = await gate.evaluate((el) => getComputedStyle(el).borderTopColor);
  expect(gold, "gate is gold while waiting").toMatch(/245,\s*200,\s*66/);

  await page.getByTestId("gov-approve").click();
  await expect(page.getByTestId("gov-state-pill")).toContainText("APPROVED");
  await expect(page.getByTestId("gov-stage-evidence")).toBeVisible();
  await expect(page.getByTestId("gov-seal")).toContainText(/simulated/i);
  await expect(page.getByTestId("gov-stage-outcome")).toBeVisible();

  await page.getByTestId("gov-reset").click();
  await page.getByTestId("gov-deny").click();
  await expect(page.getByTestId("gov-state-pill")).toContainText("DENIED");
  await expect(page.getByTestId("gov-stage-outcome")).toContainText(/nothing executed/i);
  await expect(page.getByTestId("gov-count")).toContainText(/7 \/ 7 stages/);
});

test("window chrome is declared decorative and carries no state", async ({ page }) => {
  await enter(page);
  await page.getByTestId("reading").scrollIntoViewIfNeeded();
  await page.getByTestId("read-toggle").click();
  await expect(page.getByTestId("eco-chrome-note")).toContainText(/decorat/i);
  // The chrome dots are aria-hidden everywhere they appear.
  const dots = page.locator(".cmd-chrome");
  const n = await dots.count();
  expect(n).toBeGreaterThan(0);
  for (let i = 0; i < n; i++) {
    await expect(dots.nth(i)).toHaveAttribute("aria-hidden", "true");
  }
});

/* --------------------------------------------------- 6. mobile behaviour */

test.describe("mobile", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the film is shorter on a phone and never traps the scroll", async ({ page }) => {
    await enter(page);
    const h = await page.locator("#film").evaluate((el) => (el as HTMLElement).offsetHeight);
    const vh = page.viewportSize()!.height;
    expect(h / vh, "film length in viewports").toBeLessThanOrEqual(3.2);
    expect(h / vh, "film still long enough to scrub").toBeGreaterThanOrEqual(1.8);

    // Scrolling past the film reaches the next chapter — no pinned trapping.
    await page.evaluate(() => {
      const el = document.querySelector("#architecture")!;
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY);
    });
    await page.waitForTimeout(400);
    await expect(page.getByTestId("architecture")).toBeInViewport();
  });

  test("the impact constellation stacks chips, then visual, then details", async ({ page }) => {
    await enter(page);
    await page.getByTestId("impact").scrollIntoViewIfNeeded();
    const y = async (tid: string) =>
      (await page.getByTestId(tid).boundingBox())!.y;
    const chips = await y("impact-chips").catch(() => null);
    const stage = await y("impact-stage");
    const inspector = await y("impact-inspector");
    if (chips !== null) expect(chips).toBeLessThan(stage);
    expect(stage).toBeLessThan(inspector);

    await page.getByTestId("impact-mission-food").click();
    await expect(page.getByTestId("impact-ventures")).toBeVisible();
  });

  test("no horizontal overflow and no dead black gaps at 390px", async ({ page }) => {
    await enter(page);
    await warm(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(1);

    // Sample the page for a long stretch with nothing painted in it.
    const gaps = await page.evaluate(() => {
      const main = document.querySelector("main")!;
      const sections = Array.from(main.children) as HTMLElement[];
      const bad: string[] = [];
      for (const s of sections) {
        if (s.id === "film") continue; // the film is intentionally tall
        const r = s.getBoundingClientRect();
        if (r.height > 40 && s.innerText.trim().length === 0) {
          bad.push(s.id || s.className.slice(0, 40));
        }
      }
      return bad;
    });
    expect(gaps, "empty tall sections").toEqual([]);
  });

  test("touch targets in the new systems clear 44px", async ({ page }) => {
    await enter(page);
    for (const tid of [
      "nav-jump",
      "eco-kind-all",
      "read-toggle",
      "impact-mission-water",
      "gov-approve",
    ]) {
      const el = page.getByTestId(tid);
      await el.scrollIntoViewIfNeeded();
      const box = (await el.boundingBox())!;
      expect(box.height, `${tid} height`).toBeGreaterThanOrEqual(43);
    }
  });
});

/* ------------------------------------------------- 7. exclusions and links */

test("exclusions hold and every link resolves to a real target", async ({ page }) => {
  await enter(page);
  await warm(page);
  const body = await page.locator("body").innerText();
  for (const banned of ["RRG Bio", "RRG", "ClinixAI", "Clinix", "AntimatterAI", "Antimatter"]) {
    expect(body, `must not mention ${banned}`).not.toContain(banned);
  }

  // Every in-page anchor points at a section that exists.
  const hrefs = await page.locator('a[href^="#"]').evaluateAll((els) =>
    els.map((e) => e.getAttribute("href")!).filter((h) => h.length > 1)
  );
  for (const h of Array.from(new Set(hrefs))) {
    expect(await page.locator(h).count(), `${h} target exists`).toBeGreaterThan(0);
  }

  // Every external link is safe.
  const ext = page.locator('a[href^="http"]');
  const n = await ext.count();
  for (let i = 0; i < n; i++) {
    const a = ext.nth(i);
    const href = (await a.getAttribute("href")) ?? "";
    if (href.includes("127.0.0.1") || href.includes("localhost")) continue;
    await expect(a).toHaveAttribute("target", "_blank");
    await expect(a).toHaveAttribute("rel", /noopener/);
    await expect(a).toHaveAttribute("rel", /noreferrer/);
  }
});
