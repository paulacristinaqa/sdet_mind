# Contrato OpenAPI do MVP · S1-02

[openapi.yaml](openapi.yaml) define a proposta da API v1 para validação de
produto e integração. A API atual implementa os endpoints de saúde. As rotas
do domínio serão entregues nas histórias seguintes.

## Cliente TypeScript

Execute `npm ci` e `npm run check` nesta pasta. O segundo comando valida o
contrato, gera os tipos e verifica o cliente. A CI também publica o contrato e
o cliente tipado no artefato `sdet-mind-openapi-client`.

```ts
import { createSdetMindClient } from "./client.js";

const client = createSdetMindClient({
  baseUrl: "http://localhost:8000/api/v1",
  headers: { Authorization: `Bearer ${accessToken}` },
});
const { data, error } = await client.GET("/projects", {
  params: { query: { limit: 25 } },
});
```

## Regras do contrato

- **Acesso.** A organização ativa vem da identidade autenticada e é validada
  pelo servidor. Os três perfis podem ler projetos aos quais têm acesso.
  Quality Lead pode criar e editar projetos. Use `401` para autenticação
  inválida, `403` para perfil sem permissão e `404` para recurso fora do
  escopo ou inexistente.
- **Paginação.** Coleções usam `limit` de 1 a 100, com padrão 25. Passe
  `nextCursor` como `cursor` na mesma consulta. O valor `null` encerra a lista.
- **Criação.** Envie `Idempotency-Key`. A chave é isolada por organização,
  ator e operação. A repetição com o mesmo corpo devolve a resposta original
  por pelo menos 24 horas. Corpo diferente ou solicitação em andamento
  devolve `409`.
- **Edição.** Envie o ETag recebido no cabeçalho `If-Match`. Uma versão
  desatualizada devolve `412` e a ausência do cabeçalho devolve `428`.
- **Rastreabilidade.** A relação guarda força, proveniência e autor. Origem,
  destino e evidência associada devem pertencer ao mesmo projeto. Cada
  execução registra um resultado próprio, e a evidência guarda metadados
  vinculados à execução.

O vocabulário e as fórmulas das métricas aguardam validação da Paula.
O endpoint de métricas pertence à S1-07. Evidências são modeladas como
metadados nesta versão, enquanto o suporte a upload está em discussão.
