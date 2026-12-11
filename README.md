# Ciência Rodoviária

Cria um novo projeto independente chamado "Ciência Rodoviária — Plataforma de Formação". Nesta primeira iteração, entrega um protótipo visual navegável e responsivo (web, mobile-first, tablet e desktop), em português europeu, para demonstrar a alunos, instrutores e responsáveis de escolas de condução em Portugal. Objetivo: base modular escalável para futura plataforma educativa B2B2C, sem tocar no site existente www.cienciarodoviaria.pt. Não publiques, não contrates serviços, não atives Lovable Cloud/Supabase, autenticação real, pagamentos, APIs, DRM ou integrações nesta iteração. Usa apenas dados fictícios centralizados e estado local; não uses dados pessoais reais, documentos reais, credenciais, nem checkout real. Não simules segurança como se fosse real. Identifica discretamente "Protótipo demonstrativo" e os saldos/estatísticas fictícios. Economiza créditos: uma única implementação coerente, sem assets gerados por IA ou dependências supérfluas; usa componentes reutilizáveis, ícones Lucide, gráficos simples e CSS. 
Design: identidade provisória Ciência Rodoviária, azul-marinho profundo, branco, cinzas claros e acentos azul/verde; profissional, pedagógico, acessível, alto contraste; sem logótipo inventado complexo, apenas wordmark. Sidebar desktop, navegação adaptada a mobile, cabeçalho com perfil, pesquisa onde útil, estados vazios e feedback. Layouts consistentes e não excessivamente densos. 
Cria ecrã inicial de demonstração com seletor de quatro perfis, permitindo alternar entre áreas sem login (explicitamente apenas demonstração). Navegação real por rotas e botões funcionais de protótipo. 
ALUNO: dashboard com próxima aula (fictícia), evolução e atalhos; biblioteca com manuais categoria B, A e C, bloqueado/adquirido, pesquisa, filtros, leitor demonstrativo com páginas de amostra originais sem disponibilizar conteúdos reais; vídeos com player placeholder e indicação de acesso; testes de código com perguntas exemplificativas genéricas e feedback; histórico de aulas e avaliações, progresso por competência; área de compras/código do instrutor (simulação, sem transação). 
INSTRUTOR: dashboard, lista de alunos fictícios e ficha pedagógica; formulário de avaliação de aula com competências, classificação, observações e plano da próxima aula, gravação local demonstrativa; histórico, progresso do aluno, gestão de transferências de instrutor apenas ilustrativa; área comercial com código de desconto pessoal, número de vendas, comissões de exemplo (5 € por venda), saldo pendente e histórico, sem mecanismo de pagamento ou levantamento efetivo. Não confundir atribuição comercial da venda com vínculo pedagógico atual; aluno pode mudar de instrutor sem reatribuir vendas históricas. Preços e descontos configuráveis, exemplos meramente fictícios sem implementação de regras fiscais. 
ESCOLA: dashboard, listas de instrutores e alunos, atribuição/reafetação demonstrativa, indicadores agregados e avaliações por aluno, filtros. 
ADMINISTRAÇÃO: dashboard global com escolas, utilizadores, biblioteca e conteúdos, catálogo/preços configuráveis, vendas e comissões, relatórios e definições. Sem acesso real nem dados reais. 
Arquitetura: TypeScript, React, Tailwind, shadcn/ui, componentes e layouts reutilizáveis; tipos/domínios para utilizadores e papéis, escolas, relação aluno-instrutor com histórico, conteúdos, direitos de acesso, aulas, avaliações, vendas, códigos e comissões; separar mock data das vistas através de serviços/repositórios simples, preparando posterior substituição por API. Documenta em README a estrutura, rotas e roadmap de produção: autenticação e autorização por escola/role no servidor (RLS), direitos de acesso aos conteúdos, marcas de água e streaming protegido, pagamentos e atribuição de vendas validados no servidor, auditoria, RGPD, integração com site atual e AGE dependente de API/autorização, eventual PWA e adaptação nativa. Não implementar nem prometer essas proteções ainda. 
Prioriza qualidade e completude de navegação sobre profundidade funcional. Testa build e rotas principais se disponível, evita links mortos e mantém todas as funcionalidades simuladas claramente assinaladas. Não faças alterações fora deste projeto. Não publiques. Entrega protótipo com os quatro perfis e relata limitações.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/af8e92d5-86e4-4956-9007-948419566c19).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Administração (v0.6)
- Escolas, utilizadores e conteúdos vivem em `DemoState` (localStorage); regras em `src/services/admin.ts` com testes em `src/test/admin.test.ts`.
- Desativar escola/utilizador ou retirar conteúdo do catálogo nunca apaga histórico nem acessos já concedidos. Conteúdo com compradores não volta a rascunho.
- Comissões: só o estado avança (pendente → validada → paga (exemplo)); valor e instrutor atribuído ficam fixos. Sem pagamentos, carteiras nem documentos fiscais.
- "Valor bruto" não é receita líquida nem lucro; descontos aparecem como "sem base" porque a venda não guarda o preço de tabela.
- CSV de vendas agregado por mês, sem nomes, emails nem IDs de pessoas. Estados e papéis não são controlo de acesso real.

## Versão 0.7 — preparação de produção
- `production/README.md`: esquema PostgreSQL, RLS, testes de isolamento (só base local temporária), modelo de ameaças, migração, backups, retenção GPS, RGPD, limites de proteção de conteúdos. Nada foi aplicado a infraestrutura real.
- `production/PILOT.md`: checklist de piloto. `e2e/`: testes de navegador entre perfis.
- `src/services/ports.ts` + `src/test/ports.contract.test.ts`: contratos para futuros adaptadores de servidor.
- `src/services/geolocation.ts`: módulo isolado, não ligado a nenhum ecrã; testado só com mocks.
