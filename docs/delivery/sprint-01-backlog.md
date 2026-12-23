# Sprint 1 — fundação e primeira trilha vertical

- Duração proposta: 2 semanas
- Objetivo: executar localmente uma trilha sintética de regra até evidência e uma
  sugestão de agente com decisão humana, sustentadas por contrato e CI.
- Capacidade: confirmar na planning; a ordem abaixo indica prioridade, não promessa
  de concluir todos os itens.

## Backlog ordenado

### S1-01 — Governança e CI básica (Codex, 3 pontos)

**Critérios de aceitação**

- PR executa lint, testes e build de web e API quando aplicável.
- Build web não acessa Google Fonts nem outro recurso remoto.
- Scanner de segredos e template de PR estão ativos.
- README documenta comandos locais reproduzíveis.

### S1-02 — Contrato do domínio mínimo (ChatGPT + Codex + Claude, 3 pontos)

**Critérios de aceitação**

- OpenAPI v1 define projeto, processo, regra, requisito, risco, teste, evidência e
  relação tipada, com exemplos sintéticos.
- Erro padrão, paginação, autorização e idempotência estão documentados.
- Cliente TypeScript é gerado na CI sem tipos duplicados manualmente.
- Product Owner valida vocabulário e definição das métricas.

### S1-03 — Esqueleto da API e persistência (Codex, 5 pontos)

**Critérios de aceitação**

- FastAPI inicia localmente com `/health/live` e `/health/ready`.
- PostgreSQL sobe por Compose e migra do zero em ambiente limpo.
- Configuração falha cedo quando obrigatória e não expõe segredos em logs.
- Teste de integração comprova persistência e isolamento entre duas organizações.

### S1-04 — Professional Core mínimo (Codex, 5 pontos)

**Critérios de aceitação**

- Utilizador autenticado lista apenas projetos da sua organização.
- Quality Lead pode criar/editar projeto; Viewer recebe `403`.
- Toda alteração registra ator, organização, correlação e data na auditoria.
- Modo de identidade local funciona somente com flag explícita em desenvolvimento.

### S1-05 — App shell integrado (Claude, 5 pontos)

**Critérios de aceitação**

- Navegação cobre as quatro capacidades do MVP e seleção de projeto.
- Layout funciona em viewport móvel e desktop, teclado e modo claro/escuro.
- Estados carregando, vazio, falha e sem permissão são verificáveis.
- Sem violações críticas no teste automatizado de acessibilidade.

### S1-06 — Trilha regra até evidência (Codex + Claude, 8 pontos)

**Critérios de aceitação**

- Seed sintético cria uma trilha completa e uma relação incompleta.
- API retorna relações, força e proveniência sem vazamento entre organizações.
- UI oferece visão tabular acessível e links para cada item da trilha.
- Testes cobrem trilha completa, lacuna, item inexistente e acesso proibido.

### S1-07 — Métricas explicáveis de qualidade (Codex + Claude, 5 pontos)

**Critérios de aceitação**

- Endpoint calcula requisitos verificados e riscos com teste vinculado.
- Resposta contém numerador, denominador, definição e limitação.
- Zero itens produz estado “sem dados”, não divisão por zero.
- Testes unitários cobrem resultados aprovado, falhado, não executado e sem
  evidência.

### S1-08 — Execução simulada e decisão humana (Codex + Claude, 8 pontos)

**Critérios de aceitação**

- Quality Lead inicia job idempotente de análise de lacunas.
- Worker determinístico gera sugestão ligada a itens sintéticos e registra estado,
  duração e correlação.
- Quality Lead aprova/rejeita; Viewer recebe `403`; repetição não duplica decisão.
- Aprovação não altera artefatos do projeto e toda decisão fica auditada.
- E2E cobre sucesso, falha recuperável e rejeição com justificativa.

### S1-09 — Observabilidade e runbook local (Codex, 3 pontos)

**Critérios de aceitação**

- Logs JSON correlacionam requisição, job e decisão sem conteúdo sensível.
- Métricas mínimas de API e fila estão expostas para ambiente local.
- Runbook ensina subir, validar, diagnosticar e limpar somente volumes locais.

## Sequenciamento

```text
S1-01 -> S1-02 -> S1-03 -> S1-04 -> S1-06 -> S1-07
                    |                  |
                    +------ S1-05 -----+
                    |
                    +------ S1-08 -> S1-09
```

O corte recomendado para a primeira demonstração é S1-01 a S1-06. S1-07 a
S1-09 entram conforme capacidade; não se reduz autorização, auditoria ou testes
para aumentar escopo.

## Riscos e ações

| Risco | Ação no sprint |
| --- | --- |
| Branch atual contém trabalho não rastreado de frontend | Claude consolida ou usa worktree antes de Codex criar branch |
| Build web depende de fonte remota | incorporar fonte local e testar build sem rede |
| Provedor de identidade ainda não escolhido | porta OIDC + identidade local restrita a desenvolvimento |
| Jobs podem duplicar após retry | chave idempotente e transição de estado testada |
| Métricas podem induzir interpretação errada | retornar fórmula, limitação e “sem dados” |

## Questões para a planning

1. Confirmar duração, capacidade e corte obrigatório do Sprint 1.
2. Aprovar FastAPI/PostgreSQL e o ADR 0001.
3. Escolher provedor OIDC e ambientes-alvo.
4. Confirmar se evidências no MVP são apenas metadados/links ou incluem upload.
5. Confirmar retenção mínima de auditoria e decisões.
