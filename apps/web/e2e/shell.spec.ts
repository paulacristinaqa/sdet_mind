import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const heading = (page: Page, name: string) => page.getByRole("heading", { level: 1, name });
const nav = (page: Page) => page.getByRole("navigation", { name: "Principal" });

async function signIn(page: Page, role = "Líder de qualidade") {
  await page.goto("/entrar");
  await page.getByLabel("Entrar como").selectOption({ label: role });
  await page.getByRole("button", { name: "Entrar na demonstração" }).click();
  await expect(page.getByRole("heading", { name: "Cobertura do projeto" })).toBeVisible();
}

test("exige sessão e permite sair", async ({ page }) => {
  await page.goto("/projetos");
  await expect(page).toHaveURL("/entrar");
  await signIn(page);
  await page.getByRole("button", { name: "Sair" }).click();
  await expect(page).toHaveURL("/entrar");
});

test("segue a trilha da Central de comando até a evidência", async ({ page }) => {
  await signIn(page);
  await page.getByRole("link", { name: /EVD-01/ }).click();
  await expect(heading(page, "Log da execução de TST-01")).toBeVisible();
  await expect(page.getByRole("main")).toBeFocused();
  await page.getByRole("region", { name: "Vínculos diretos" }).getByRole("link", { name: /TST-01/ }).last().click();
  await expect(heading(page, "Pedido acima do limite fica bloqueado")).toBeVisible();
});

test("todo link da navegação abre uma tela, e as pendentes dizem que não estão prontas", async ({ page }) => {
  await signIn(page);
  const links = await nav(page).getByRole("link").all();
  const targets = await Promise.all(
    links.map(async (l) => ({ href: (await l.getAttribute("href"))!, text: await l.innerText() })),
  );
  expect(targets).toHaveLength(18);
  for (const { href, text } of targets) {
    await page.goto(href);
    await expect(nav(page).locator("[aria-current=page]")).toHaveAttribute("href", href);
    if (text.includes("Planejado")) await expect(page.getByText("Módulo planejado")).toBeVisible();
  }
});

test("cria, edita e abre um projeto vazio", async ({ page }) => {
  await signIn(page);
  await nav(page).getByRole("link", { name: "Projetos" }).click();
  await page.getByRole("button", { name: "Criar projeto" }).click();
  await page.getByLabel("Nome").fill("Projeto de teste");
  await page.getByRole("button", { name: "Salvar projeto" }).click();
  await expect(page.getByText("PRJ-3 criado.")).toBeVisible();
  await page.getByRole("button", { name: "Editar Projeto de teste" }).click();
  await page.getByLabel("Nome").fill("Projeto renomeado");
  await page.getByRole("button", { name: "Salvar projeto" }).click();
  await page.getByRole("button", { name: "Abrir Projeto renomeado" }).click();
  await expect(page.getByText("Este projeto ainda não tem processos")).toBeVisible();
  await expect(page.getByLabel("Projeto", { exact: true })).toHaveValue("PRJ-3");
});

test("cadastra processo e regra em um projeto vazio e segue até a trilha", async ({ page }) => {
  await signIn(page);
  await page.getByLabel("Projeto", { exact: true }).selectOption({ label: "Portal de fornecedores" });
  await page.getByRole("link", { name: "Ir para Processos" }).click();
  await page.getByRole("button", { name: "Cadastrar processo" }).click();
  await page.getByLabel("Nome").fill("Homologação de fornecedor");
  await page.getByRole("button", { name: "Salvar processo" }).click();
  await expect(page.getByText("PRO-01 cadastrado.")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await nav(page).getByRole("link", { name: "Regras de negócio" }).click();
  await page.getByRole("button", { name: "Cadastrar regra" }).click();
  await page.getByLabel("Nome").fill("Fornecedor sem documento não é homologado");
  await page.getByRole("button", { name: "Salvar regra" }).click();
  await expect(page.getByText("REG-01 cadastrada.")).toBeVisible();
  await page.getByRole("link", { name: /REG-01/ }).click();
  await expect(page.getByRole("region", { name: "Trilha da regra REG-01" })).toContainText("Homologação de fornecedor");

  await page.getByRole("button", { name: "Editar regra" }).click();
  await page.getByLabel("Nome").fill("Regra renomeada");
  await page.getByRole("button", { name: "Salvar regra" }).click();
  await expect(heading(page, "Regra renomeada")).toBeVisible();
  await page.reload();
  await expect(heading(page, "Regra renomeada")).toBeVisible();
});

test("seleciona um risco na matriz e chega à lacuna pela rastreabilidade", async ({ page }) => {
  await signIn(page);
  await nav(page).getByRole("link", { name: "Inteligência de qualidade" }).click();
  const risk = page.getByRole("button", { name: /^RSK-07/ });
  await risk.focus();
  await page.keyboard.press("Enter");
  await expect(risk).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("region", { name: "Trilha da regra REG-07" })).toContainText("Nenhum vínculo");
  await expect(page.getByRole("row", { name: /Risco sem teste/ })).toContainText("RSK-07");

  await nav(page).getByRole("link", { name: "Rastreabilidade" }).click();
  await page.getByRole("row", { name: /REG-08/ }).getByRole("link", { name: /REG-08/ }).click();
  await expect(heading(page, "Cliente inativo não recebe novos pedidos")).toBeVisible();
});

test("executa a análise e registra aprovação e rejeição", async ({ page }) => {
  await signIn(page);
  await page.goto("/execucoes");
  await page.getByRole("button", { name: "Executar análise" }).click();
  await expect(page.getByText("EXE-02 concluída")).toBeVisible();
  await page.getByRole("button", { name: "Aprovar SUG-01" }).click();
  await expect(page.getByRole("article", { name: /SUG-01/ })).toContainText("Aprovada");
  await expect(page.getByRole("heading", { name: /SUG-01/ })).toBeFocused();

  await page.getByRole("button", { name: "Rejeitar SUG-02" }).click();
  await page.getByRole("button", { name: "Rejeitar sugestão" }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText("Escreva o motivo");
  await page.getByLabel("Justificativa").fill("Risco aceito nesta fase");
  await page.getByRole("button", { name: "Rejeitar sugestão" }).click();
  await expect(page.getByRole("row", { name: /SUG-02/ })).toContainText("Risco aceito nesta fase");
  await expect(page.getByRole("heading", { name: /SUG-02/ })).toBeFocused();

  await nav(page).getByRole("link", { name: "Central de comando" }).click();
  await expect(page.getByText("3 sugestões aguardam revisão")).toBeVisible();
  await nav(page).getByRole("link", { name: "Inteligência de qualidade" }).click();
  await expect(page.getByRole("row", { name: /Regra sem requisito/ })).toContainText("REG-08");
});

test("segue um componente pelo impacto, pela regra e pelo grafo", async ({ page }) => {
  await signIn(page);
  await nav(page).getByRole("link", { name: "Análise de impacto" }).click();
  await page.getByLabel("Componente que vai mudar").selectOption("API-02");
  await expect(page.getByRole("heading", { name: "2 regras afetadas por API-02" })).toBeVisible();

  await nav(page).getByRole("link", { name: "Grafo de dependências" }).click();
  await page.getByLabel("Processo", { exact: true }).selectOption("PRO-02");
  const rule = page.getByRole("button", { name: /^REG-06/ });
  await rule.focus();
  await page.keyboard.press("Enter");
  await expect(rule).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "Abrir REG-06" }).click();
  await expect(heading(page, "Crédito não excede o valor da fatura original")).toBeVisible();
});

test("perfil de leitura não vê ações de edição", async ({ page }) => {
  await signIn(page, "Leitura");
  await page.goto("/projetos");
  await expect(page.getByText("Seu perfil permite somente leitura")).toBeVisible();
  await expect(page.getByRole("button", { name: /Criar|Editar/ })).toHaveCount(0);
  for (const path of ["/processos", "/regras", "/itens/REG-01"]) {
    await page.goto(path);
    await expect(page.getByRole("link", { name: /REG-01|PRO-01/ }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: /Cadastrar|Editar/ })).toHaveCount(0);
  }
});

test("mostra a falha da API e se recupera", async ({ page }) => {
  await signIn(page);
  await page.goto("/configuracoes");
  const failure = page.getByLabel(/Responder com erro 503/);
  await failure.check();
  await nav(page).getByRole("link", { name: "Central de comando" }).click();
  await expect(page.getByText("Os dados do projeto não carregaram")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Cobertura do projeto" })).toHaveCount(0);
  await nav(page).getByRole("link", { name: "Configurações" }).click();
  await failure.uncheck();
  await nav(page).getByRole("link", { name: "Central de comando" }).click();
  await expect(page.getByRole("heading", { name: "Cobertura do projeto" })).toBeVisible();
});

test("endereços desconhecidos têm resposta clara", async ({ page }) => {
  await signIn(page);
  await page.goto("/itens/XXX-99");
  await expect(heading(page, "Item não encontrado")).toBeVisible();
  const response = await page.goto("/nao-existe");
  expect(response?.status()).toBe(404);
  await expect(heading(page, "Página não encontrada")).toBeVisible();
});

test("modo foco esconde o que não é essencial", async ({ page }) => {
  await signIn(page);
  await page.getByRole("button", { name: "Modo foco" }).click();
  await expect(nav(page)).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Cobertura do projeto" })).toHaveCount(0);
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(nav(page)).toBeVisible();
});

test("em tela pequena, o menu navega e nada transborda", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await signIn(page);
  await page.getByRole("button", { name: "Menu" }).click();
  await nav(page).getByRole("link", { name: "Projetos" }).click();
  await expect(heading(page, "Projetos")).toBeVisible();
  await expect(nav(page)).toHaveCount(0);
  for (const path of ["/", "/projetos", "/processos", "/regras", "/qualidade", "/rastreabilidade", "/agentes", "/execucoes", "/componentes", "/grafo", "/impacto", "/itens/RSK-01"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

for (const scheme of ["light", "dark"] as const) {
  test(`acessibilidade no modo ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    const check = async () => {
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${page.url()} ${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
    };
    await page.goto("/entrar");
    await check();
    await signIn(page);
    expect(await page.evaluate(() => document.documentElement.classList.contains("dark"))).toBe(scheme === "dark");
    await check();
    for (const path of ["/itens/TST-02", "/configuracoes", "/componentes", "/impacto", "/processos", "/regras", "/qualidade", "/rastreabilidade", "/agentes", "/execucoes", "/itens/REG-01", "/projetos"]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.locator("[data-slot=skeleton]")).toHaveCount(0);
      await check();
    }
    await page.goto("/grafo");
    await page.getByRole("button", { name: /^REG-01/ }).click();
    await expect(page.getByText("alcança ou depende de")).toBeVisible();
    await check();
    await page.goto("/projetos");
    await page.getByRole("button", { name: "Criar projeto" }).click();
    await page.getByRole("button", { name: "Salvar projeto" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "5 caracteres" })).toBeVisible();
    await check();
  });
}
