import asyncio
from playwright.async_api import async_playwright, expect
B="http://localhost:8080"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(headless=True); pg=await b.new_page(viewport={"width":1280,"height":1800})
    errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.goto(B+"/instrutor/avaliacao?aluno=s1&aula=a4")
    await pg.wait_for_function("()=>[...document.querySelectorAll('button')].some(b=>Object.keys(b).some(k=>k.startsWith('__reactProps')))")
    await pg.get_by_role("button", name="Iniciar aula simulada").click()
    await pg.get_by_role("button", name="Estacionei · pausar simulação").click()
    await expect(pg.get_by_text("Condução ativa")).to_be_visible()
    await pg.reload()
    await expect(pg.get_by_text("Sessão recuperada deste navegador")).to_be_visible()
    await pg.get_by_label("Observação no percurso").fill("Sinalizou bem")
    await pg.get_by_role("button", name="Adicionar observação").click()
    await expect(pg.get_by_role("button", name="Remover observação 1")).to_be_visible()
    await pg.get_by_role("button", name="Terminar aula simulada").click()
    await pg.get_by_text("Registo temporal (hora deste dispositivo)").click()
    await expect(pg.locator("details ol li")).to_have_count(3)
    print("errors", errs); await b.close()
asyncio.run(main())
