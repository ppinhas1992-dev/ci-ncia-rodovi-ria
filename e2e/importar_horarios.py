# Simulated schedule import: preview, human confirmation, idempotency, export without names. Runs at desktop, tablet and mobile.
import asyncio
from playwright.async_api import async_playwright, expect
B="http://localhost:8080"
HYD="()=>[...document.querySelectorAll('button')].some(b=>Object.keys(b).some(k=>k.startsWith('__reactProps')))"
async def flow(b, vp):
  pg=await b.new_page(viewport=vp); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
  await pg.goto(B+"/escola/importar"); await pg.wait_for_function(HYD)
  await pg.get_by_role("button", name="Pré-visualizar").click()
  await expect(pg.get_by_text("1 a criar · 0 já importada(s) · 3 rejeitada(s)")).to_be_visible()
  await expect(pg.get_by_role("cell", name="Instrutor já ocupado neste horário", exact=True)).to_be_visible()
  confirm=pg.get_by_role("button", name="Confirmar importação (local)")
  await expect(confirm).to_be_disabled()
  await pg.get_by_role("checkbox").click(); await confirm.click()
  await expect(pg.get_by_text("Aulas importadas (1)")).to_be_visible()
  await pg.get_by_role("button", name="Pré-visualizar").click()
  await expect(pg.get_by_text("0 a criar · 1 já importada(s)", exact=False)).to_be_visible()
  async with pg.expect_download() as dl: await pg.get_by_role("button", name="Exportar CSV").click()
  csv=open(await (await dl.value).path()).read(); assert "SINT-001" in csv and "Inês" not in csv, csv
  w=await pg.evaluate("document.documentElement.scrollWidth - innerWidth")
  print(vp["width"], "overflow-x:", w, "errors", errs); await pg.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(headless=True)
    for vp in [{"width":1280,"height":900},{"width":820,"height":1180},{"width":390,"height":844}]: await flow(b, vp)
    await b.close()
asyncio.run(main())
