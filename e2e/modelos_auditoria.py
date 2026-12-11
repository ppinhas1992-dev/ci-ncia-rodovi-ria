# Template versioning -> evaluation uses new version -> quality report -> simulated audit.
import asyncio
from playwright.async_api import async_playwright, expect
B="http://localhost:8080"
HYD="()=>[...document.querySelectorAll('button')].some(b=>Object.keys(b).some(k=>k.startsWith('__reactProps')))"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(headless=True); pg=await b.new_page(viewport={"width":1280,"height":1800})
    errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.goto(B+"/admin/modelos"); await pg.wait_for_function(HYD)
    await pg.get_by_role("button", name="Editar Categoria B · intermédia (exemplo)").click()
    d=pg.get_by_role("dialog")
    await d.get_by_label("Nome").fill("x"); await d.get_by_role("button", name="Publicar nova versão").click()
    await expect(d.get_by_text("Nome obrigatório")).to_be_visible()
    await d.get_by_label("Nome").fill("Categoria B · intermédia (exemplo)")
    await d.get_by_role("checkbox").nth(4).click()  # remove Estacionamento
    await d.get_by_label("Critério para Rotundas e cruzamentos").fill("Escolhe a via antes da entrada")
    await d.get_by_role("button", name="Publicar nova versão").click()
    await expect(pg.get_by_text("Versões (2)")).to_be_visible()
    # instructor form uses v2 with 5 competencies
    await pg.goto(B+"/instrutor/avaliacao?aluno=s1"); await pg.wait_for_function(HYD)
    await expect(pg.get_by_text("versão 2")).to_be_visible()
    await expect(pg.get_by_text("Escolhe a via antes da entrada")).to_be_visible()
    for c in ["Preparação e posição de condução","Manobras e controlo do veículo","Circulação em meio urbano","Rotundas e cruzamentos","Condução defensiva e perceção do risco"]:
      await pg.get_by_role("button", name=f"{c}: 3", exact=True).click()
    await expect(pg.get_by_text("5/5 competências")).to_be_visible()
    await pg.get_by_label("Observações").fill("Registo de teste")
    await pg.get_by_role("button", name="Gravar avaliação (local)").click()
    await expect(pg.get_by_text("Avaliação gravada", exact=False).first).to_be_visible()
    print(await pg.evaluate("JSON.parse(localStorage.getItem('cr-demo-state-v1')).evaluations.at(-1)"))
    # quality report grouped by template
    await pg.goto(B+"/admin/qualidade?grupo=modelo")
    await expect(pg.get_by_role("cell", name="Categoria B · intermédia (exemplo) · v2", exact=False)).to_be_visible()
    await expect(pg.get_by_role("cell", name="Sem modelo (registo anterior)", exact=False)).to_be_visible()
    async with pg.expect_download() as dl: await pg.get_by_role("button", name="Exportar CSV agregado").click()
    csv=open(await (await dl.value).path()).read(); assert "Inês" not in csv and "Rui" not in csv, csv
    await pg.goto(B+"/escola/qualidade?periodo=xyz")
    await expect(pg.get_by_text("Qualidade do registo pedagógico")).to_be_visible()
    # commission change audited
    await pg.goto(B+"/admin/vendas"); await pg.wait_for_function(HYD)
    await pg.get_by_role("button", name="Validar", exact=True).first.click()
    await pg.goto(B+"/admin/auditoria")
    await expect(pg.get_by_role("cell", name="Nova versão v2 publicada")).to_be_visible()
    await expect(pg.get_by_role("cell", name="Comissão: pendente → validada (valor inalterado)")).to_be_visible()
    await pg.set_viewport_size({"width":390,"height":844}); await pg.screenshot(path="/tmp/browser/v9/audit-mobile.png")
    print("csv:", csv.splitlines()[:3]); print("errors", errs); await b.close()
asyncio.run(main())
