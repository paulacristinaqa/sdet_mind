# Escopo do primeiro MVP

## Resultado esperado

Permitir que uma pessoa responsável por qualidade selecione um projeto, percorra
a trilha de uma regra de negócio até sua evidência, identifique riscos e lacunas
de teste e revise sugestões produzidas por agentes sem permitir alterações
autônomas no projeto.

## Personas iniciais

- **Quality Lead:** administra o projeto, revisa indicadores e decide sobre
  sugestões de agentes.
- **Quality Engineer:** registra e relaciona processos, regras, riscos, testes e
  evidências.
- **Viewer:** consulta dados e trilhas sem permissão de alteração.

A autorização é sempre validada no servidor. Controles visuais não constituem
controle de acesso.

## Capacidades do MVP

### Professional Core

- contexto de organização, projeto e utilizador;
- seleção de projeto ativo;
- perfis e permissões mínimas;
- auditoria de alterações e decisões.

### Quality Intelligence

- matriz de risco por probabilidade e impacto;
- cobertura de requisitos e riscos;
- detecção de lacunas: regra sem requisito, risco sem teste, teste sem execução e
  execução sem evidência;
- definição transparente do numerador, denominador e limitações de cada métrica.

### Business Process Inspector

- catálogo de processos, regras de negócio e componentes;
- relações tipadas entre itens, com força `confirmed`, `declared`, `hypothesis`
  ou `insufficient`;
- rastreabilidade tabular e análise de impacto;
- grafo como visualização complementar, nunca como único acesso à informação.

### Agent Control Center

- catálogo e estado dos agentes;
- execução assíncrona observável;
- sugestões vinculadas às evidências que as sustentam;
- aprovação ou rejeição humana registrada em trilha de auditoria;
- nenhuma sugestão altera dados do projeto automaticamente.

## Fora do primeiro MVP

- execução autônoma de alterações por agentes;
- treino de modelos ou ingestão de dados confidenciais;
- integrações com sistemas corporativos reais;
- marketplace de agentes, cobrança, previsão avançada e microserviços por
  domínio;
- uso do grafo como fonte primária de persistência.

## Vocabulário mínimo

```text
Processo -> Regra -> Requisito -> Risco -> Teste -> Execução -> Evidência
                    \-> Componente (API, sistema, tabela ou evento)
Agente -> Execução -> Sugestão -> Decisão humana
```

Todas as entidades pertencem a uma organização e a um projeto. Relações devem
guardar origem, força, autor e data para que indicadores sejam explicáveis.

## Princípios de produto

1. Evidência antes de confiança.
2. Métricas explicáveis, sem pontuações opacas.
3. Decisão humana explícita para resultados de agentes.
4. Isolamento entre organizações desde o modelo de dados.
5. Dados sintéticos em fixtures, demonstrações, documentação e testes.

## Critério de sucesso do MVP

Em uma demonstração com dados sintéticos, um Quality Lead consegue abrir um
projeto, navegar de uma regra até a evidência, localizar uma lacuna, executar um
agente simulado e aprovar ou rejeitar sua sugestão, com autorização e auditoria
testadas automaticamente.
