# Acordo de trabalho

## Papéis

- Paula: Product Owner e Lead Quality Engineer; prioridade e aceite de produto.
- ChatGPT: Solution Architect; decisões transversais e contratos.
- Codex: backend, infraestrutura e agentes.
- Claude: frontend, UX e testes E2E.

Propriedade indica liderança, não exclusividade. Mudanças de contrato são
revistas por quem mantém ambos os lados.

## Fluxo Git

1. Sincronizar `main` e confirmar árvore limpa.
2. Criar branch curta: `feature/<tema>`, `fix/<tema>` ou `docs/<tema>`.
3. Fazer commits pequenos, com mensagem imperativa e escopo coerente.
4. Abrir PR para `main` usando a história do backlog no título/descrição.
5. Exigir CI verde e ao menos uma revisão; Paula aceita mudanças de comportamento.
6. Usar squash merge e remover a branch após integração.

Não misturar trabalho de agentes numa árvore com arquivos não rastreados. Antes de
trocar de branch, o proprietário deve fazer commit, stash ou usar worktree próprio.

## Pull request

Todo PR descreve problema, solução, limites, riscos, como testar, critérios de
aceitação e evidência. Mudanças de arquitetura adicionam/alteram ADR. Mudanças de
API incluem OpenAPI e impacto de compatibilidade. UI inclui teclado, responsividade
e acessibilidade.

## Definition of Ready

- valor e utilizador identificados;
- critérios observáveis, dependências e dados de teste definidos;
- riscos de segurança/privacidade avaliados;
- tamanho adequado a um PR ou dividido.

## Definition of Done

- critérios de aceitação demonstrados com dados sintéticos;
- testes proporcionais ao risco e CI verde;
- autorização, auditoria, erro e observabilidade considerados;
- documentação e contrato atualizados;
- sem segredos, dados reais ou dependência externa não declarada;
- revisão concluída e aceite do Product Owner quando houver comportamento novo.

## Coordenação de contratos

OpenAPI é a fonte de verdade. Backend propõe o contrato com exemplos; arquitetura
revisa; frontend consome cliente gerado. Mudanças incompatíveis exigem versão ou
plano explícito de migração.
