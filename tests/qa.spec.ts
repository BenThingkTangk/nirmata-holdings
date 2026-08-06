import { test, expect, type Page } from "@playwright/test";

async function enter(page: Page) {
  await page.goto("/", { waitUntil: "networkidle" });
  // Dismiss the cinematic boot overlay deterministically.
  const boot = page.getByTestId("boot-overlay");
  await boot.click({ timeout: 5000 }).catch(() => {});
  await expect(boot).toHaveClass(/pointer-events-none/, { timeout: 6000 });
}

async function noHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const d = document.documentElement;
    return d.scrollWidth - d.clientWidth;
  });
  expect(overflow, "no horizontal overflow").toBeLessThanOrEqual(1);
}

test("hero + core sections render (SSR visible)", async ({ page }) => {
  await enter(page);
  await expect(page.getByTestId("hero")).toBeVisible();
  for (const id of ["manifesto", "failure-modes", "portfolio", "substrate", "atom", "incubator", "covenant", "founders", "contact"]) {
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }
  await expect(page.getByRole("heading", { name: /too important/i })).toBeVisible();
});

test("failure-mode matrix maps failures to ventures", async ({ page }) => {
  await enter(page);
  const matrix = page.getByTestId("failure-matrix");
  await matrix.scrollIntoViewIfNeeded();
  await expect(matrix).toBeVisible();
  await expect(matrix).toContainText(/Thingk Tangk|ATOM/);
});

test("ATOM GenUI switches verticals deterministically", async ({ page }) => {
  await enter(page);
  const genui = page.getByTestId("atom-genui");
  await genui.scrollIntoViewIfNeeded();
  await expect(genui).toBeVisible();
  await page.getByTestId("atom-tab-health").click();
  await expect(page.getByTestId("atom-panel")).toContainText("PhysioPS Insight");
  await expect(page.getByTestId("atom-panel")).toContainText(/never diagnoses/i);
  await page.getByTestId("atom-tab-trust").click();
  await expect(page.getByTestId("atom-panel")).toContainText("EvidenceOS Sentinel");
});

test("living NirmataOS flow updates detail on select", async ({ page }) => {
  await enter(page);
  const flow = page.getByTestId("nirmata-flow");
  await flow.scrollIntoViewIfNeeded();
  await expect(flow).toBeVisible();
  await page.getByTestId("flow-stage-outcome").click();
  await expect(flow).toContainText(/measurable result/i);
});

test("portfolio filter narrows the grid", async ({ page }) => {
  await enter(page);
  const portfolio = page.getByTestId("portfolio");
  await portfolio.scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Health & Performance" }).click();
  await expect(page.getByTestId("venture-card-physiops")).toBeVisible();
});

test("core scroll film renders SSR narrative + thesis", async ({ page }) => {
  await enter(page);
  const film = page.getByTestId("scroll-film");
  await expect(film).toHaveCount(1);
  // Every beat is in the DOM regardless of scroll position or motion mode.
  await expect(page.getByTestId("film-stage-thesis")).toContainText(
    /intelligence is only meaningful/i
  );
});

test("worker simulation requires human approval before outcome", async ({ page }) => {
  await enter(page);
  const sim = page.getByTestId("worker-sim");
  await sim.scrollIntoViewIfNeeded();
  await page.getByTestId("objective-support").click();
  await page.getByTestId("sim-next").click(); // run policy gate
  await expect(page.getByTestId("sim-log")).toContainText(/human must release|holds risky/i);
  await page.getByTestId("sim-next").click(); // send to human
  // Outcome must NOT be present until a human approves.
  await expect(page.getByTestId("sim-outcome")).toHaveCount(0);
  await page.getByTestId("approve-run").click();
  await page.getByTestId("sim-outcome-next").click();
  await expect(page.getByTestId("sim-outcome")).toBeVisible();
  await expect(page.getByTestId("sim-log")).toContainText(/SAMPLE/);
});

test("decision chamber shows a covenant reading per choice", async ({ page }) => {
  await enter(page);
  const chamber = page.getByTestId("chamber");
  await chamber.scrollIntoViewIfNeeded();
  await page.getByTestId("choice-profit-trust-send").click();
  await expect(page.getByTestId("chamber-verdict")).toContainText(/breach/i);
  await page.getByTestId("choice-profit-trust-gate").click();
  await expect(page.getByTestId("chamber-verdict")).toContainText(/aligned/i);
  await expect(page.getByTestId("chamber-evaluation")).toContainText(/holds the stop/i);
});

test("portfolio world updates when a venture is selected", async ({ page }) => {
  await enter(page);
  const portfolio = page.getByTestId("portfolio");
  await portfolio.scrollIntoViewIfNeeded();
  await page.getByTestId("venture-card-physiops").click();
  await expect(page.getByTestId("world-physiops")).toBeVisible();
  await expect(page.getByTestId("world-physiops")).toContainText(/signal/i);
});

test("founders section shows all three co-founders with roles", async ({ page }) => {
  await enter(page);
  const founders = page.getByTestId("founders");
  await founders.scrollIntoViewIfNeeded();
  await expect(founders).toBeVisible();

  await expect(page.getByTestId("founder-b")).toContainText(/O.Leary/);
  await expect(page.getByTestId("founder-j")).toContainText("Joel Bedard");

  const josh = page.getByTestId("founder-jm");
  await expect(josh).toBeVisible();
  await expect(josh).toContainText("Josh Mellott");
  await expect(josh).toContainText("Co-Founder & Chief Revenue Officer");
  await expect(josh).toContainText(/revenue force/i);

  // Josh is also a covenant signatory.
  const covenant = page.getByTestId("covenant");
  await covenant.scrollIntoViewIfNeeded();
  await expect(covenant).toContainText("Josh Mellott");
});

test("founders use a two-plus-one layout at 768 (no cramped 3-col row)", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await enter(page);
  await page.getByTestId("founders").scrollIntoViewIfNeeded();

  const b = await page.getByTestId("founder-b").boundingBox();
  const j = await page.getByTestId("founder-j").boundingBox();
  const jm = await page.getByTestId("founder-jm").boundingBox();
  expect(b && j && jm, "founder cards measured").toBeTruthy();

  // Ben and Joel share the top row.
  expect(Math.abs(b!.y - j!.y), "Ben and Joel on same row").toBeLessThan(8);
  // Josh sits BELOW that row — not a third cramped column beside them.
  expect(jm!.y, "Josh below the top row").toBeGreaterThan(b!.y + b!.height - 8);
  // Josh card is a single-column width, comparable to Ben — not edge-to-edge.
  expect(Math.abs(jm!.width - b!.width), "Josh width ~= one column").toBeLessThan(24);
  expect(jm!.width, "Josh not spanning both columns").toBeLessThan((b!.width + j!.width) * 0.75);
});

test("no floating utility layer exists anywhere (removed, not hidden)", async ({ page }) => {
  await enter(page);

  // These utilities were deleted in Phase 4: the ambient-sound pill, the
  // experience Calm/Live/Surge control, the floating "jump to anything" pill and
  // the right-hand chapter/overture rail. Absence is asserted by count, so a
  // merely `display: none` revival would still fail.
  for (const id of ["sound-toggle", "experience-control", "cmdk-open", "chapter-rail"]) {
    await expect(page.getByTestId(id), `${id} must not exist`).toHaveCount(0);
  }
  for (const sel of [".sound-toggle", ".xp", ".cmdk-hint", ".chapter-rail", ".chapter-dot"]) {
    expect(await page.locator(sel).count(), `${sel} must not exist`).toBe(0);
  }

  // Nothing position:fixed may cover body copy, other than the header, the boot
  // overlay and the 2px scroll progress bar.
  const sim = page.getByTestId("worker-sim");
  await sim.scrollIntoViewIfNeeded();
  const control = page.getByTestId("objective-support");
  await expect(control).toBeVisible();
  const cb = (await control.boundingBox())!;

  const covering = await page.evaluate(
    ({ box }) => {
      const allowed = ["site-nav", "boot-overlay"];
      const out: string[] = [];
      document.querySelectorAll<HTMLElement>("body *").forEach((el) => {
        const st = getComputedStyle(el);
        if (st.position !== "fixed" || st.display === "none" || st.visibility === "hidden") return;
        if (st.pointerEvents === "none") return;
        const testid = el.getAttribute("data-testid") ?? "";
        if (allowed.includes(testid) || el.closest("[data-testid='site-nav']")) return;
        if (el.classList.contains("scroll-progress") || el.classList.contains("skip-link")) return;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        const hit =
          r.x < box.x + box.width &&
          r.x + r.width > box.x &&
          r.y < box.y + box.height &&
          r.y + r.height > box.y;
        if (hit) out.push(testid || el.className.toString().slice(0, 60));
      });
      return out;
    },
    { box: { x: cb.x, y: cb.y, width: cb.width, height: cb.height } }
  );
  expect(covering, "fixed elements covering body content").toEqual([]);
});

test("no horizontal overflow", async ({ page }) => {
  await enter(page);
  await noHorizontalOverflow(page);
  // scroll through and re-check at the bottom
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(400);
  await noHorizontalOverflow(page);
});
