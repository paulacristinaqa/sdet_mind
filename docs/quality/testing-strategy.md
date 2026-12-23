# Estratégia de qualidade

## Pirâmide e responsabilidades

- **Unidade:** regras de domínio, cálculo de métricas, políticas e transições de
  estado; rápidas e sem rede.
- **Integração:** repositórios com PostgreSQL real, migrações, isolamento por
  organização, fila e adaptadores externos simulados.
- **Contrato:** OpenAPI validado e cliente TypeScript gerado na CI; exemplos e
  erros compatíveis.
- **Componente web:** estados vazio, carregando, sucesso, falha, permissões e
  acessibilidade.
- **E2E:** poucas jornadas críticas, executadas contra API e banco reais com
  fixtures sintéticas.

## Jornadas críticas do MVP

1. selecionar projeto e navegar de regra até evidência;
2. consultar matriz, cobertura e explicação de uma métrica;
3. localizar uma lacuna de teste;
4. executar agente simulado, receber sugestão e aprovar ou rejeitar;
5. impedir leitura entre organizações e decisão por perfil sem autorização;
6. repetir comando idempotente sem duplicar execução ou decisão.

## Gates de pull request

- formatação, lint e análise estática;
- testes de unidade e integração afetados;
- build offline/reproduzível;
- validação e diff do OpenAPI;
- scanner de segredos e dependências;
- E2E smoke para mudanças em jornada crítica;
- evidência dos critérios de aceitação no PR.

Nenhum teste depende de serviços de IA reais. Adaptadores determinísticos simulam
sucesso, timeout, erro, saída inválida e tentativa duplicada.

## Dados de teste

Factories geram organizações, projetos e artefatos fictícios. Nomes, documentos,
URLs, evidências e prompts de empresas reais não podem ser copiados. Fixtures
devem ser pequenas, legíveis, determinísticas e isoladas por teste.

## Metas iniciais

- 100% das regras de autorização e transições de decisão cobertas por testes;
- nenhuma regressão conhecida de severidade alta/crítica;
- zero violações críticas de acessibilidade nas jornadas E2E;
- cobertura de linhas é sinal auxiliar, não meta substituta dos riscos.
