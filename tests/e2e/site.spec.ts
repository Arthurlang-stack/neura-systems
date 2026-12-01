import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("conteúdo, navegação e composição responsiva", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page).toHaveTitle(/Neura Systems/);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "O próximosalto éinteligente.",
  );
  await expect(page.getByRole("heading", { level: 2 })).toHaveCount(5);
  if (testInfo.project.name === "mobile") {
    await page.getByRole("button", { name: "Abrir menu" }).click();
    await expect(
      page.getByRole("navigation", { name: "Navegação móvel" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("button", { name: "Abrir menu" }),
    ).toBeFocused();
    await page.getByRole("button", { name: "Abrir menu" }).click();
    await page
      .getByRole("navigation", { name: "Navegação móvel" })
      .getByRole("link", { name: "Soluções" })
      .click();
    await expect(
      page.getByRole("navigation", { name: "Navegação móvel" }),
    ).toBeHidden();
  }
  for (const width of testInfo.project.name === "mobile"
    ? [320, 390, 768]
    : [1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  expect(errors).toEqual([]);
});

test("soluções funcionam por clique e teclado", async ({ page }) => {
  await page.goto("/#solucoes");
  const automation = page.getByRole("tab", { name: /Automação empresarial/ });
  await automation.click();
  await expect(automation).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel")).toContainText(
    "Regras + integrações",
  );
  await automation.focus();
  await page.keyboard.press("ArrowDown");
  await expect(
    page.getByRole("tab", { name: /Análise de dados/ }),
  ).toBeFocused();
  await expect(page.getByRole("tabpanel")).toContainText(
    "Organização + análise",
  );
  await page.keyboard.press("Home");
  await expect(
    page.getByRole("tab", { name: /Inteligência artificial/ }),
  ).toHaveAttribute("aria-selected", "true");
});

test("simulação pausa, reinicia, troca cenário e entrega resultado", async ({
  page,
}) => {
  await page.goto("/#simulacao");
  await page
    .getByRole("button", { name: "Iniciar simulação", exact: true })
    .click();
  await page.getByRole("button", { name: "Pausar simulação" }).click();
  await expect(page.getByRole("status")).toContainText("Simulação pausada");
  const frozen = await page.getByRole("status").textContent();
  await page.waitForTimeout(1400);
  expect(await page.getByRole("status").textContent()).toEqual(frozen);
  await page.getByRole("button", { name: "Continuar simulação" }).click();
  await page.getByLabel("Cenário").selectOption("operacoes");
  await expect(page.getByRole("status")).toContainText("Escolha um cenário");
  await page
    .getByRole("button", { name: "Iniciar simulação", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Simulação concluída", {
    timeout: 10000,
  });
  await expect(page.locator(".review-note")).toContainText(
    "2 registros indicados",
  );
  await expect(page.locator(".category-chart")).toContainText("Acessos");
  await page.getByRole("button", { name: "Reiniciar", exact: true }).click();
  await expect(page.getByLabel("Cenário")).toHaveValue("operacoes");
  await expect(
    page.getByRole("button", { name: "Iniciar simulação", exact: true }),
  ).toBeVisible();
});

test("formulário valida, informa demonstração e não transmite dados", async ({
  page,
}) => {
  await page.goto("/#contato");
  const outgoing: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET") outgoing.push(request.url());
  });
  await page
    .getByRole("button", { name: "Simular contato", exact: true })
    .click();
  await expect(page.getByLabel("Seu nome", { exact: false })).toBeFocused();
  await expect(page.locator("#name-error")).toBeVisible();
  await page.getByLabel("Seu nome", { exact: false }).fill("Pessoa Exemplo");
  await page.getByLabel("E-mail", { exact: false }).fill("pessoa@example.com");
  await page
    .getByLabel("Sua ideia", { exact: false })
    .fill("Gostaria de explorar um cenário fictício de automação.");
  await page
    .getByRole("button", { name: "Simular contato", exact: true })
    .click();
  await expect(page.locator(".form-success")).toContainText(
    "Nenhuma mensagem foi enviada",
  );
  await expect(page.locator(".form-success")).toBeFocused();
  expect(outgoing).toEqual([]);
  await page
    .getByRole("button", { name: "Explorar o formulário novamente" })
    .click();
  await expect(page.getByLabel("Seu nome", { exact: false })).toHaveValue("");
});

test("acessibilidade automatizada nos estados inicial e concluído", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const audit = () =>
    new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
  expect((await audit()).violations).toEqual([]);
  await page
    .getByRole("button", { name: "Iniciar simulação", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Simulação concluída");
  expect((await audit()).violations).toEqual([]);
  await expect(
    page.getByRole("button", { name: "Pausar movimento da escultura" }),
  ).toHaveCount(0);
});

test("conteúdo permanece disponível sem JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:3000");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /O futuro não precisa/ }),
  ).toBeVisible();
  await expect(page.locator(".neural-fallback")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Simular contato", exact: true }),
  ).toBeDisabled();
  await expect(page.getByLabel("Seu nome", { exact: false })).toBeDisabled();
  await context.close();
});

test("escultura alterna a estrutura, pausa e recupera a alternativa estática", async ({
  page,
}) => {
  await page.goto("/");
  const toggle = page.getByRole("button", {
    name: "Ver conexões",
    exact: true,
  });
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(
    page.getByRole("button", { name: "Ver superfície" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page
    .getByRole("button", { name: "Pausar movimento da escultura" })
    .click();
  await expect(
    page.getByRole("button", { name: "Retomar movimento da escultura" }),
  ).toBeVisible();
  await page
    .locator("canvas")
    .evaluate((canvas) =>
      (canvas as HTMLCanvasElement)
        .getContext("webgl2")
        ?.getExtension("WEBGL_lose_context")
        ?.loseContext(),
    );
  await expect(
    page.getByText("Visualização estática", { exact: true }),
  ).toBeVisible();
  await expect(page.locator(".sculpture-fallback")).toHaveCSS("opacity", "1");
});

test("capturas de composição", async ({ page }, testInfo) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(2200);
  await page.screenshot({
    path: testInfo.outputPath("inicio.png"),
    fullPage: false,
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.screenshot({
    path: testInfo.outputPath("pagina-completa.png"),
    fullPage: true,
  });
});
