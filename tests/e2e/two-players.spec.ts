import { test, expect } from "@playwright/test";
test("two independent browser contexts share authoritative movement and leave", async ({ browser }) => {
  const ac = await browser.newContext(); const bc = await browser.newContext();
  try {
    const a = await ac.newPage(); const b = await bc.newPage();
    for (const [page, alias] of [[a,"Alpha QA"],[b,"Omega QA"]] as const) {
      await page.goto("http://127.0.0.1:5173");
      await page.getByLabel("Alias temporal").fill(alias);
      await page.getByRole("button",{name:"Conectar a la arena"}).click();
      await expect(page.getByRole("status")).toHaveText("Conectado");
      await expect(page.locator("canvas")).toBeVisible();
    }
    await expect(a.getByTestId("player-count")).toHaveText("2");
    await expect(b.getByTestId("player-count")).toHaveText("2");
    const remote = b.locator('[data-testid="player"][data-own="false"]');
    const start = Number(await remote.getAttribute("data-z"));
    await a.locator("canvas").focus();
    await a.keyboard.down("KeyW");
    try { await expect.poll(async () => Math.abs(Number(await remote.getAttribute("data-z"))-start)).toBeGreaterThan(0.3); }
    finally { await a.keyboard.up("KeyW"); }
    await a.keyboard.press("Space");
    await expect.poll(async () => Number(await remote.getAttribute("data-y")), { intervals:[40,60,80] }).toBeGreaterThan(0.1);
    await b.getByRole("button",{name:"Desconectar"}).click();
    await expect(a.getByTestId("player-count")).toHaveText("1");
  } finally { await ac.close(); await bc.close(); }
});

test("camera wheel zoom does not scroll page and wheel outside still scrolls", async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 500 });
  await page.goto("http://127.0.0.1:5173");
  await page.getByLabel("Alias temporal").fill("Zoom QA");
  await page.getByRole("button", { name: "Conectar a la arena" }).click();
  await expect(page.getByRole("status")).toHaveText("Conectado");
  const canvas = page.locator("canvas");
  await expect(canvas).toHaveAttribute("data-camera-radius", /\d+\.\d+/);
  await canvas.scrollIntoViewIfNeeded();
  await canvas.hover();
  const initialScroll = await page.evaluate(() => window.scrollY);
  const radius = async () => Number(await canvas.getAttribute("data-camera-radius"));
  const initialRadius = await radius();
  await page.mouse.wheel(0, -160);
  await expect.poll(radius).toBeLessThan(initialRadius - 0.1);
  // Wait for several animation frames so any native scroll has had time to occur.
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))));
  expect(await page.evaluate(() => window.scrollY)).toBe(initialScroll);
  const zoomed = await radius();
  await page.mouse.wheel(0, 320);
  await expect.poll(radius).toBeGreaterThan(zoomed + 0.1);
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))));
  expect(await page.evaluate(() => window.scrollY)).toBe(initialScroll);

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator("header").hover();
  const outsideStart = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 220);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(outsideStart);
  await page.getByRole("button", { name: "Desconectar" }).click();
});
