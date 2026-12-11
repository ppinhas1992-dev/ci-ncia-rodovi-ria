import asyncio
from playwright.async_api import async_playwright, expect
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(headless=True); pg=await b.new_page(viewport={"width":1280,"height":1800})
    errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.goto("http://localhost:8080/aluno/leitor/m-b")
    await expect(pg.get_by_text("Adquirido", exact=True)).to_be_visible()
    await pg.get_by_role("button", name="Seguinte").click(); await pg.get_by_role("button", name="Seguinte").click()
    await expect(pg.get_by_text("Página 3 de", exact=False)).to_be_visible()
    await pg.reload()
    await expect(pg.get_by_text("Retomado na página 3")).to_be_visible()
    await pg.keyboard.press("ArrowLeft"); await expect(pg.get_by_text("Página 2 de", exact=False)).to_be_visible()
    await pg.get_by_role("button", name="Aumentar texto").click()
    await pg.goto("http://localhost:8080/aluno/leitor/m-a")
    await expect(pg.get_by_text("Pré-visualização", exact=True)).to_be_visible()
    print("errors",errs); await b.close()
asyncio.run(main())
