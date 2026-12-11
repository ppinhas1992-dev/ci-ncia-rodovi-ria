# Preparação para produção (não aplicado)

Este diretório contém **rascunhos** para a futura plataforma. Nada aqui foi aplicado a uma base de dados real,
nem a segurança foi validada em produção. O protótipo continua em modo demonstração (estado local).

## Conteúdo
- `db/migrations/0000_auth_shim.sql` — só para testes isolados: `app.uid()` lê `request.jwt.claim.sub`; papéis `app_authenticated` e `app_service`.
- `db/migrations/0001_schema.sql` — organizações, escolas, perfis, pertenças por escola, papéis de plataforma, vínculo aluno‑instrutor temporal, aulas, avaliações e notas, consentimentos GPS, sessões, pontos e observações, conteúdos e versões, preços com validade, códigos, vendas, linhas de venda com snapshots (preço de tabela, desconto, montante, instrutor atribuído, comissão), eventos de comissão, direitos de acesso, auditoria.
- `db/migrations/0002_rls.sql` — RLS forçada em todas as tabelas, negação por omissão, funções auxiliares `security definer` com `search_path` fixo, imutabilidade (vendas, linhas, avaliações, auditoria, eventos de comissão; vínculos não se apagam), auditoria por trigger, retenção GPS.
- `db/migrations/0003_templates_plans.sql` — modelos de avaliação com versões imutáveis (só administração de plataforma publica), avaliações ligadas a id+versão do modelo, notas obrigatoriamente dentro da versão, itens de plano pedagógico (aluno só vê itens validados; só o instrutor atual escreve; validação sempre em nome próprio).
- `db/tests/*.sql` + `db/run-local-tests.sh` — testes de isolamento a correr **apenas** numa base PostgreSQL temporária local.

### Resultado verificado (11/12/2026, PostgreSQL 16 local temporário)
26 verificações passaram: isolamento entre escolas; aluno só vê as suas vendas; cliente não cria vendas nem direitos de acesso;
sem autoatribuição de papéis; direção não gere outra escola; transferência mantém o instrutor da venda e o histórico;
linha de venda imutável; chave do ficheiro ilegível; instrutor antigo perde acesso ao aluno mas mantém a sua comissão;
GPS só com consentimento válido, sem observações durante a condução, direção sem acesso a pontos, retenção apaga pontos expirados.
Revisão v0.8 (11/12/2026): +14 verificações em `0003` — 40 no total passaram. O `initdb` do sistema estava avariado (faltava `dict_snowball`); usou‑se PostgreSQL 16.16 via Nix, como utilizador sem privilégios e ambiente limpo (`env -i`) para garantir que nenhuma variável `PG*` aponta para uma base real.
Um erro real foi encontrado e corrigido nos testes: políticas que consultavam tabelas protegidas por outra RLS (perfis, consentimentos).

## Ambiente alvo e pré‑requisitos
- PostgreSQL ≥ 15 com `gen_random_uuid()`. Se for Supabase: trocar o corpo de `app.uid()` por `select auth.uid()`, mapear `app_authenticated`→`authenticated`, `app_service`→`service_role`, e revogar tudo a `anon`.
- Escritas de vendas, direitos de acesso, papéis de plataforma e eventos de comissão só por funções de servidor com `app_service`, após confirmação do fornecedor de pagamento (webhook assinado).
- Ficheiros em armazenamento privado; o servidor verifica `access_rights` e emite URL assinada ≤ 5 min (`src/services/ports.ts`).

## Modelo de ameaças (resumo)
| Ameaça | Mitigação prevista |
| --- | --- |
| Utilizador lê dados de outra escola | RLS por pertença ativa; teste 1 |
| Autoatribuição de papel (admin, direção) | sem `insert` em `platform_roles`; direção não cria `direcao` nem a si própria; teste 4 |
| Cliente forja venda, preço, código ou comissão | sem privilégios de escrita; preço calculado no servidor; snapshots imutáveis; testes 3 e 5 |
| Reatribuição comercial ao mudar de instrutor | atribuição na linha de venda, separada do vínculo pedagógico |
| Partilha de ficheiros pagos | URL efémera, marca de água por utilizador, limites de sessão; DRM real exige fornecedor (Widevine/FairPlay) — não prometido |
| Rastreamento indevido | recolha só com sessão aberta e consentimento da aula; retirada pára a recolha; direção sem pontos |
| Fuga de PII em logs | auditoria guarda ids e nomes de campos, nunca valores; logs de aplicação sem email/nome/coordenadas |
| Abuso por funções `security definer` | `search_path` fixo, `revoke` a `public`, apenas leituras booleanas |

## Passos de migração
1. Ambiente de staging isolado; correr `db/run-local-tests.sh` e depois os mesmos testes no staging.
2. Backups automáticos diários + PITR; testar restauro antes de abrir a piloto.
3. Importar catálogo e escolas; criar perfis via fornecedor de identidade; atribuir papéis só pelo serviço.
4. Substituir o `DemoStoreProvider` por adaptadores que implementam `src/services/ports.ts` e passam `src/test/ports.contract.test.ts`.
5. Revisão de segurança externa antes de dados reais.

## GPS — retenção, RGPD e limitações
- Base legal e aviso ao titular a validar pelo encarregado de proteção de dados; versão do aviso guardada em `gps_consents.notice_version`.
- Pontos brutos eliminados após `retain_until` (proposta: 90 dias; a validar). Resumo e observações pedagógicas seguem a retenção do processo de formação.
- Web: a geolocalização só funciona com a página em primeiro plano; ecrã bloqueado ou separador em segundo plano suspende a recolha. Recolha em segundo plano e offline robusto exigem app nativa e testes em dispositivos.
- Nenhuma interação durante a condução; observações apenas após estacionar ou terminar. Avaliação sempre humana.
- Direitos do titular (acesso, retificação, eliminação) a implementar com exportação e apagamento auditados.

## Conteúdos protegidos (limites)
Marca de água personalizada (nome/ID e data) e streaming segmentado com URLs efémeras reduzem a partilha mas **não a impedem**.
DRM real requer fornecedor de licenças e custos; nada disso está ativo.
