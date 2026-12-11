# Integração com sistemas de gestão de escolas (AGE) — preparação

**Estado:** não existe API confirmada nem autorização. Nada neste repositório contacta sistemas externos.
O protótipo define apenas um **formato neutro de troca** e as regras de validação, testados com dados sintéticos.

## O que existe e foi verificado
- `src/services/schedule-import.ts` — contrato: `parseCsv` → `preview` (simulação, não altera nada) → `applyImport(confirmado)`; `exportCsv`.
- `src/routes/escola.importar.tsx` — pré-visualização, confirmação humana obrigatória, aulas importadas guardadas à parte.
- Testes: `src/test/schedule-import.test.ts` (6) e `e2e/importar_horarios.py` (computador 1280, tablet 820, telemóvel 390).

## Formato (CSV separado por `;`, UTF-8)
`id_externo;aluno;instrutor;inicio;duracao_min;tema` — `inicio` em `AAAA-MM-DDTHH:MM` (hora local), duração 15–240 min, máximo 500 linhas.
Exportação no mesmo formato, só com identificadores (sem nomes, contactos ou localização).

## Regras
| Regra | Resultado |
|---|---|
| Campo em falta, data ou duração inválida | Rejeitar |
| Aluno/instrutor inexistente ou de outra escola | Rejeitar (isolamento por escola) |
| `id_externo` repetido no ficheiro | Rejeitar a 2.ª ocorrência |
| `id_externo` já importado | Ignorar (idempotência) |
| Sobreposição de horário do instrutor ou do aluno (com aulas existentes ou outras linhas aceites) | Rejeitar; nunca resolver automaticamente |
| Aulas canceladas | Não bloqueiam; horários contíguos não são conflito |
| Sem confirmação explícita | Nada é aplicado |
A importação cria apenas aulas agendadas; não mexe em avaliações, vendas, comissões nem vínculos aluno‑instrutor.

## Perguntas técnicas para o fornecedor
1. Existe API documentada (REST/SOAP/ficheiro)? Versão, ambiente de testes (sandbox) e dados sintéticos disponíveis?
2. Autenticação: OAuth2 client credentials, certificados, chaves por escola? Como se revogam? Quem autoriza cada escola?
3. Identificadores estáveis de alunos, instrutores, aulas e escolas? Mudam quando um aluno muda de escola?
4. Fuso horário e formato de datas; tratamento de mudança de hora (DST).
5. Como se representam alterações e cancelamentos (eventos, versões, `updated_at`, eliminação lógica)?
6. Sincronização: webhooks assinados ou polling? Limites de pedidos, paginação, janelas de manutenção.
7. Idempotência do lado do fornecedor (chave de pedido) e garantias de ordem.
8. Que dados pessoais são transmitidos? Base de licitude, contrato de subcontratação, localização dos dados, retenção.
9. Direção do fluxo: só leitura dos horários, ou também escrita (ex.: aula realizada)? Quem é a fonte de verdade em conflito?
10. Ligação a dados oficiais (ex.: inscrições, exames): requer autorização de entidade pública? Qual o processo?
11. Registos/auditoria disponíveis do lado do fornecedor e suporte em incidentes.

## Passos futuros (só após respostas e autorização)
Adaptador servidor que converte o formato do fornecedor para `ImportRow`, reutilizando `preview` no servidor;
fila de sincronização (`sync-outbox.ts`) com âmbito por escola; nunca guardar credenciais do fornecedor no cliente.
