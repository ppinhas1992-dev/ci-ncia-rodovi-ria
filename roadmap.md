# Versão 0.4
- [x] Melhorar painel, alunos e ficha do instrutor.
- [x] Integrar percurso simulado, ciclo de aula e avaliação local.
- [x] Verificar tipos, testes e navegação; guardar alterações.

# Versão 0.4.1
- [x] Mostrar no histórico do aluno apenas aulas práticas validadas, com percurso e avaliação.
- [x] Verificar estado vazio e registo validado; guardar alterações.

# Versão 0.6 — Administração
- [x] Painel global com filtros (período, escola, categoria) e valores brutos assinalados.
- [x] Escolas e utilizadores: pesquisa, filtros, ficha de escola, criação/edição e estado ativo/inativo locais.
- [x] Gestão editorial: catálogo visual, filtros, edição, criação com validação, rascunho/ativo.
- [x] Vendas: filtros, avanço simulado de comissões, CSV agregado sem dados pessoais.
- [x] Testes de regras e fluxos no navegador (desktop/mobile).

# Versão 0.7
- [x] A: barra lateral completa, acesso rápido móvel, filtros no endereço, saltar para conteúdo, toques ≥ 44 px.
- [x] B: esquema SQL, RLS e testes de isolamento em base local temporária; contratos de adaptadores; modelo de ameaças.
- [x] C: aula simulada com pausas, métricas, recuperação, registo temporal; módulo de geolocalização isolado com mocks.
- [x] D: leitor retoma página, tamanho do texto, teclado, estado de acesso e versão.
- [x] E: testes de código com treino por categoria, revisão de erros e resultados locais.
- [x] F: scripts e2e/ e checklist de piloto.
- [ ] Por fazer: medição de desempenho, auditoria completa de acessibilidade com leitor de ecrã, contraste medido.

## v0.8
- [x] Teste entre perfis (aula → avaliação → aluno → escola; transferência; fora do catálogo)
- [x] Plano por competências com sugestões validadas pelo instrutor e vista do aluno
- [x] Modelos de avaliação versionados, relatórios de qualidade (escola/admin) e auditoria simulada
- [ ] Revisão adicional das migrações SQL (não feita nesta iteração)
- [x] Revisão SQL offline: 0003 modelos/planos, 40 verificações locais
- [x] Acessibilidade medida com axe em 18 rotas: contraste, nome do botão de perfil, cabeçalho de tabela vazio, landmark main, atalho de salto primeiro no teclado, botão fechar menu 44 px. Restam avisos benignos: atalho de salto fora de landmark e marca de água decorativa no leitor.
- [x] Contrato AuthPort (demo sem sessão) e fila offline idempotente com testes de indisponibilidade e recuperação (não ligados a ecrãs)
- [ ] Teste com leitor de ecrã real (não disponível no ambiente)

## v0.9
- [x] Importação simulada de horários (contrato AGE) com testes e página da escola
- [x] Fila offline: revisão preservada, segregação, expiração, limite, concorrência
- [x] 0 violações axe em 19 rotas; build OK
- [x] Guia de entrega, matriz de permissões, critérios de aceitação, checklist de migração, perguntas ao fornecedor AGE
- [ ] Leitor de ecrã real e dispositivos físicos (não disponível aqui)
- [ ] Ligação a AGE (depende de API e autorização externas)
