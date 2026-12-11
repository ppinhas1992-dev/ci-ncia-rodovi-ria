# Accessibility (axe-core via axe-playwright-python) + load time per main route. pip install axe-playwright-python
import asyncio, json
from playwright.async_api import async_playwright
from axe_playwright_python.async_playwright import Axe
R=["/","/aluno/painel","/aluno/biblioteca","/aluno/testes","/aluno/historico","/aluno/leitor/m-b","/instrutor/painel","/instrutor/avaliacao?aluno=s1","/instrutor/aluno/s1","/escola/painel","/escola/alunos","/escola/qualidade","/admin/painel","/admin/modelos","/admin/qualidade","/admin/auditoria","/admin/vendas","/admin/conteudos","/escola/importar"]
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":1280,"height":900}); axe=Axe(); agg={}
    for r in R:
      t0=asyncio.get_event_loop().time(); await pg.goto("http://localhost:8080"+r); await pg.locator("h1").first.wait_for()
      ms=int((asyncio.get_event_loop().time()-t0)*1000)
      lcp=await pg.evaluate("performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd|0")
      res=await axe.run(pg); v=res.response["violations"]
      print(r, f"{ms}ms dcl={lcp}", [(x["id"],x["impact"],len(x["nodes"])) for x in v])
      for x in v:
        for n in x["nodes"]: agg.setdefault(x["id"]+" "+n["html"][:110], n["failureSummary"].split("\n")[1][:150] if "\n" in n["failureSummary"] else "")
    print(json.dumps(agg, ensure_ascii=False, indent=0)[:6000]); await b.close()
asyncio.run(m())
