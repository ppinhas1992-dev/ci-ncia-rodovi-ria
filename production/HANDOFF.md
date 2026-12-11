# Guia de entrega ao programador

## Estado
Protótipo navegável com dados fictícios e estado local (`localStorage`). **Sem** autenticação, backend, pagamentos, GPS real nem integrações.
A pasta `production/` contém rascunhos de esquema e regras de acesso testados apenas numa base PostgreSQL temporária local; não são segurança validada.

## Mapa do código
| Área | Ficheiros |
|---|---|
| Tipos | `src/domain/types.ts` |
| Dados fictícios | `src/data/mock.ts` |
| Estado local e leitura | `src/services/demo-store.tsx`, `src/services/repository.ts` |
| Regras com testes | `practice.ts`, `plan.ts`, `templates.ts`, `quality.ts`, `audit.ts`, `admin.ts`, `quiz.ts`, `schedule-import.ts`, `sync-outbox.ts`, `url-filters.ts`, `geolocation.ts` (não usado por ecrãs) |
| Contratos de servidor | `src/services/ports.ts` + `src/test/ports.contract.test.ts`; `AuthPort` e `SyncPort` em `sync-outbox.ts` |
| Esquema/RLS | `production/db/migrations/0000–0003`, testes `production/db/tests/*` |
| Testes navegador | `e2e/*.py` (ver `e2e/README.md`) |

## Como verificar (resultados obtidos em 11/12/2026)
- `npx vitest run` → 51 testes passaram. Tipos sem erros. `bun run build` concluído.
- `e2e/*.py` contra o servidor local → 8 fluxos passaram; `e2e/acessibilidade_axe.py` → 0 violações axe em 19 rotas.
- `production/db/run-local-tests.sh` (PostgreSQL 16 temporário, utilizador sem privilégios, ambiente limpo) → 40 verificações passaram.
Não verificado: leitor de ecrã real, dispositivos físicos, carga, segurança externa.

## Matriz de permissões (alvo de produção; aplicada no servidor, não no cliente)
| Recurso | Aluno | Instrutor | Direção da escola | Admin plataforma | Serviço |
|---|---|---|---|---|---|
| Perfil próprio | ler | ler | ler | ler | gerir |
| Alunos da escola | — | os seus alunos atuais | ler (só a sua escola) | ler | gerir |
| Vínculo aluno‑instrutor | ler o seu | ler | criar/encerrar (histórico mantido) | ler | gerir |
| Aulas | ler as suas | criar/atualizar dos seus alunos | ler/importar (confirmação) | ler | gerir |
| Avaliações | ler as suas | criar (imutável) | ler | ler | — (imutável) |
| Plano pedagógico | ler validados | criar/validar/concluir | ler | ler | — |
| Pontos GPS | ler resumo próprio | dos seus alunos, com consentimento | **não** | não por omissão | retenção/purga |
| Modelos de avaliação | — | ler | ler | publicar nova versão | — |
| Conteúdos/versões | catálogo + adquiridos | catálogo | catálogo | editar | entregar URL assinada |
| Vendas/linhas | ler as suas | ler as atribuídas (comissão) | agregados da escola | ler | criar (imutável) |
| Direitos de acesso | ler os seus | — | — | ler | criar |
| Papéis | — | — | — | — (sem autoatribuição) | atribuir |
| Auditoria | — | — | — | ler | escrever |

## Critérios de aceitação do piloto
1. Testes de isolamento equivalentes aos de `production/db/tests` passam no staging; nenhum utilizador de uma escola lê dados de outra.
2. Nenhum papel é atribuído pelo cliente; tentativa registada e rejeitada.
3. Vendas: preço, desconto, instrutor atribuído e comissão gravados no servidor e imutáveis; mudança de instrutor não altera vendas antigas (teste automático).
4. Conteúdo retirado do catálogo continua acessível a quem o comprou; rascunhos invisíveis a alunos.
5. Avaliações sempre humanas; GPS nunca gera notas; aluno só vê planos validados.
6. Importação de horários: idempotente, conflitos rejeitados, confirmação obrigatória.
7. Fila offline: sem perda de dados em falha de rede; rejeições ficam para revisão; sem envio entre sessões.
8. Acessibilidade: 0 violações axe graves; navegação por teclado completa; teste com leitor de ecrã (NVDA/VoiceOver).
9. Relatórios sem rankings de pessoas; amostras pequenas assinaladas.
10. Requisitos legais (RGPD, fiscalidade, consentimentos) validados por quem tem competência — não definidos neste projeto.

## Checklist de migração (protótipo → produção)
- [ ] Escolher fornecedor de identidade e implementar `AuthPort`; remover o seletor de perfis do ambiente de produção.
- [ ] Aplicar `production/db/migrations` primeiro num staging isolado; correr testes; só depois produção, com backup e plano de reversão.
- [ ] Substituir `createRepository(state)` por leituras via servidor, mantendo as mesmas regras de `services/*` (reutilizar testes).
- [ ] Mover validações (`admin.ts`, `templates.ts`, `schedule-import.ts`, `plan.ts`) para o servidor; o cliente só as usa para feedback.
- [ ] Implementar `ContentAccessPort` (URLs assinadas curtas, marca de água) e `CheckoutPort` (preço do servidor, webhook assinado).
- [ ] Implementar `SyncPort` com chaves de idempotência; ligar `sync-outbox` por escola/sessão; ecrã de revisão de itens rejeitados.
- [ ] Auditoria escrita pelo servidor (substitui `appendAudit` local).
- [ ] Migrar dados apenas com scripts revistos; nunca importar dados fictícios para produção.
- [ ] Rever `PILOT.md` e `AGE-INTEGRACAO.md` antes de qualquer ligação externa.
