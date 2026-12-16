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
