import asyncio
from playwright.async_api import async_playwright, expect
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(headless=True); pg=await b.new_page(viewport={"width":390,"height":844})
    errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.goto("http://localhost:8080/aluno/testes")
    await expect(pg.get_by_text("Sem resultados")).to_be_visible()
    await pg.get_by_role("combobox", name="Categoria").click(); await pg.get_by_role("option", name="Categoria A").click()
    await pg.get_by_role("button", name="Começar · 1 pergunta(s)").click()
    await pg.get_by_role("radio", name="Apenas o combustível").click()
    await pg.get_by_role("button", name="Ver resultado").click()
    await expect(pg.get_by_role("paragraph").filter(has_text="0/1")).to_be_visible()
    await pg.get_by_role("button", name="Escolher outro treino").click()
    await pg.get_by_role("combobox", name="Modo").click(); await pg.get_by_role("option", name="Rever erradas (1)").click()
    await expect(pg.get_by_role("button", name="Começar · 1 pergunta(s)")).to_be_enabled()
    await pg.reload(); await expect(pg.get_by_text("Treino · cat. A")).to_be_visible()
    print("errors",errs); await b.close()
asyncio.run(main())
