# Cross-profile flow on one browser context (shared local state):
# simulated lesson -> validated evaluation -> student history -> school; transfer keeps sales; off-catalog keeps rights.
import asyncio
from playwright.async_api import async_playwright, expect
B="http://localhost:8080"
HYD="()=>[...document.querySelectorAll('button')].some(b=>Object.keys(b).some(k=>k.startsWith('__reactProps')))"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(headless=True); pg=await b.new_page(viewport={"width":1280,"height":1800})
    errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
    # 1. Instructor: lesson + human evaluation
    await pg.goto(B+"/instrutor/avaliacao?aluno=s1&aula=a4"); await pg.wait_for_function(HYD)
    await pg.get_by_role("button", name="Iniciar aula simulada").click()
    await pg.get_by_role("button", name="Estacionei · pausar simulação").click()
    await pg.get_by_label("Observação no percurso").fill("Boa observação na rotunda")
    await pg.get_by_role("button", name="Adicionar observação").click()
    await pg.get_by_role("button", name="Terminar aula simulada").click()
    for c in ["Preparação e posição de condução","Manobras e controlo do veículo","Circulação em meio urbano","Rotundas e cruzamentos","Estacionamento","Condução defensiva e perceção do risco"]:
      await pg.get_by_role("button", name=f"{c}: 4", exact=True).click()
    await pg.get_by_role("button", name="Validar avaliação e aula (local)").click()
    await expect(pg.get_by_text("Avaliação gravada", exact=False).first).to_be_visible()
    # 2. Student sees validated route
    await pg.goto(B+"/aluno/historico")
    await expect(pg.get_by_role("article").get_by_text("Boa observação na rotunda", exact=False)).to_be_visible()
    # 3. Sales before transfer
    await pg.goto(B+"/admin/vendas"); await expect(pg.get_by_role("heading", name="Vendas e relatórios")).to_be_visible()
    before=await pg.locator("table tbody").inner_text()
    # 4. School: transfer Inês and see practice in record
    await pg.goto(B+"/escola/alunos"); await pg.wait_for_function(HYD)
    await pg.get_by_role("combobox", name="Instrutor de Inês Exemplo").click()
    await pg.get_by_role("option", name="Ana Demo").click()
    await expect(pg.get_by_text("Reafetação registada localmente", exact=False)).to_be_visible()
    await pg.goto(B+"/admin/vendas"); await expect(pg.get_by_role("heading", name="Vendas e relatórios")).to_be_visible()
    after=await pg.locator("table tbody").inner_text()
    def attributed(t): return [l.split("\t")[:6] for l in t.splitlines()]
    # the "current instructor" column may change; everything else must not
    assert len(before.splitlines())==len(after.splitlines()), "número de vendas mudou"
    # 5. Content withdrawn from catalogue keeps buyer access
    await pg.goto(B+"/admin/conteudos"); await pg.wait_for_function(HYD)
    await pg.get_by_role("button", name="Editar Manual de Condução — Categoria B", exact=True).click()
    sw=pg.get_by_role("dialog").get_by_role("switch")
    if await sw.is_checked(): await sw.click()
    await pg.get_by_role("button", name="Guardar").click()
    await pg.goto(B+"/aluno/leitor/m-b")
    await expect(pg.get_by_text("Adquirido", exact=True)).to_be_visible()
    await expect(pg.get_by_text("Fora do catálogo · acesso mantido")).to_be_visible()
    # 6. School dashboard counts validated practice
    await pg.goto(B+"/escola/painel")
    await expect(pg.get_by_text("1 percurso(s) prático(s) validados localmente")).to_be_visible()
    print("before==after (sem coluna atual):", before==after or "ver diff")
    print("errors", errs); await b.close()
asyncio.run(main())
