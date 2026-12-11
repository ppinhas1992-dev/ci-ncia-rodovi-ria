import asyncio
from playwright.async_api import async_playwright, expect
B="http://localhost:8080"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(headless=True); pg=await b.new_page(viewport={"width":1280,"height":700})
    errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.goto(B+"/admin/vendas?periodo=xyz&estado=pendente")
    await expect(pg.get_by_role("combobox", name="Estado da comissão")).to_contain_text("Pendente")
    await expect(pg.get_by_role("combobox", name="Período")).to_contain_text("Todo o período")
    await pg.goto(B+"/escola/painel?periodo=30&categoria=B")
    await expect(pg.get_by_role("combobox", name="Categoria")).to_contain_text("Cat. B")
    await pg.reload(); await expect(pg.get_by_role("combobox", name="Período")).to_contain_text("30 dias")
    await pg.get_by_role("combobox", name="Período").click(); await pg.get_by_role("option", name="Todo o período").click()
    await expect(pg).to_have_url(B+"/escola/painel?categoria=B")
    await pg.goto(B+"/admin/vendas"); await expect(pg.get_by_role("heading", name="Vendas e relatórios")).to_be_visible()
    h=await pg.evaluate("()=>[document.querySelector('aside').getBoundingClientRect().height, document.documentElement.scrollHeight]")
    assert h[0] >= h[1] - 1, f"barra lateral curta {h}"
    m=await b.new_page(viewport={"width":390,"height":844}); await m.goto(B+"/instrutor/painel")
    qn=m.get_by_role("navigation", name="Acesso rápido"); await expect(qn.get_by_role("link", name="Alunos")).to_be_visible()
    await expect(qn.get_by_role("link", name="Painel")).to_have_attribute("aria-current","page")
    await qn.get_by_role("button", name="Mais").click()
    await expect(m.get_by_role("dialog").get_by_role("link", name="Área comercial")).to_be_visible()
    print("errors",errs); await b.close()
asyncio.run(main())
