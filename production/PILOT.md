# Checklist de piloto (antes de dados reais)
- [ ] Ambiente de staging isolado; migrações e `db/run-local-tests.sh` + testes equivalentes no staging passam.
- [ ] Revisão de segurança externa das políticas RLS e funções de servidor.
- [ ] Fornecedor de identidade configurado; papéis atribuídos só pelo serviço; contas de teste por escola.
- [ ] Pagamentos: fornecedor escolhido, webhook assinado, preços calculados no servidor, validação legal/fiscal das comissões.
- [ ] Conteúdos: armazenamento privado, URLs assinadas ≤ 5 min, marca de água por utilizador; decisão sobre DRM.
- [ ] GPS: aviso ao titular e base legal validados pelo EPD; retenção definida; testes em dispositivos (ecrã bloqueado, sem rede).
- [ ] RGPD: registo de atividades, contratos de subcontratação, exercício de direitos, logs sem PII.
- [ ] Backups + restauro testado; monitorização de erros sem dados pessoais.
- [ ] Testes `e2e/` adaptados a contas reais de teste; acessibilidade (teclado, leitor de ecrã, contraste) revista.
- [ ] Escolas piloto informadas de que métricas com amostras pequenas não avaliam desempenho profissional.

## Critérios e documentos relacionados
- Critérios de aceitação, matriz de permissões e checklist de migração: `HANDOFF.md`.
- Integração com sistemas de gestão (AGE): `AGE-INTEGRACAO.md` — só após API documentada, sandbox e autorização.
- [ ] Fila offline com ecrã de revisão de itens rejeitados testada em rede instável.
- [ ] Importação de horários testada com ficheiros sintéticos do fornecedor antes de dados reais.
