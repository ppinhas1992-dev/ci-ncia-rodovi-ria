# Plan: suggestions stay hidden from student until instructor validates.
import asyncio
from playwright.async_api import async_playwright, expect
B="http://localhost:8080"
HYD="()=>[...document.querySelectorAll('button')].some(b=>Object.keys(b).some(k=>k.startsWith('__reactProps')))"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(headless=True); pg=await b.new_page(viewport={"width":390,"height":844})
    errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.goto(B+"/instrutor/aluno/s1"); await pg.wait_for_function(HYD)
    await expect(pg.get_by_text("Plano ainda vazio")).to_be_visible()
    await pg.get_by_role("button", name="Sugerir pelas avaliações").click()
    items=pg.get_by_role("listitem").filter(has=pg.get_by_role("button", name="Validar"))
    n=await items.count(); assert n>0, "sem sugestões"
    await pg.get_by_role("button", name="Adicionar", exact=True).click()
    await expect(pg.get_by_role("alert")).to_contain_text("mínimo 5")
    await pg.goto(B+"/aluno/historico")
    await expect(pg.get_by_text("Sem objetivos validados")).to_be_visible()
    await pg.goto(B+"/instrutor/aluno/s1"); await pg.wait_for_function(HYD)
    first=items.first; obj=(await first.get_attribute("aria-label")).removeprefix("Objetivo: ")
    await first.get_by_role("button", name="Validar").click()
    await pg.goto(B+"/aluno/historico")
    await expect(pg.get_by_text(obj)).to_be_visible()
    await expect(pg.get_by_text("0 de 1 objetivo(s) concluído(s)")).to_be_visible()
    await pg.screenshot(path="/tmp/browser/plan/aluno.png", full_page=False)
    print("sugestões", n, "validado:", obj, "errors", errs); await b.close()
asyncio.run(main())
