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
    /Inteligência que\s*transforma o\s*futuro\./,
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

test("soluções abrem e fecham sem ocultar os painéis", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/#solucoes");
  const cards = page.locator(".solution-card");
  await expect(cards).toHaveCount(3);

  for (const card of await cards.all()) {
    const button = card.getByRole("button");
    const id = await button.getAttribute("aria-controls");
    const details = page.locator(`#${id}`);
    await button.scrollIntoViewIfNeeded();
    await expect(card).toHaveCSS("opacity", "1");
    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(details).toBeVisible();
    await expect(details.getByRole("listitem")).toHaveCount(3);
    for (const panel of await cards.all()) {
      await expect(panel).toHaveCSS("opacity", "1");
      await expect(panel).toBeVisible();
    }
    await button.press("Enter");
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(details).toBeHidden();
    await expect(card).toHaveCSS("opacity", "1");
  }
  expect(errors).toEqual([]);
});

test("laboratório percorre as quatro etapas e resume o cenário", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/#simulacao");
  await page.getByRole("combobox", { name: "Cenário", exact: true }).selectOption("operacoes");
  await page.getByRole("combobox", { name: "Nó selecionado" }).selectOption("0-1");
  await expect(page.getByRole("complementary", { name: "Informações do nó" })).toContainText("Ler conteúdo");
  const stages = page.getByRole("list", { name: "Etapas do processamento" });
  // Observe the UI transitions even if software WebGL delays the test runner.
  await stages.evaluate(element => {
    const visited: string[] = [];
    const observer = new MutationObserver(() => {
      const current = element.querySelector('[aria-current="step"]')?.textContent?.trim();
      if (current && visited.at(-1) !== current) {
        visited.push(current);
        (element as HTMLElement).dataset.visitedStages = visited.join("|");
      }
    });
    observer.observe(element, { attributes: true, attributeFilter: ["aria-current"], subtree: true });
  });
  await page.getByRole("button", { name: "Executar simulação" }).click();
  await expect(page.getByRole("status")).toContainText("Simulação concluída");
  await expect(stages).toHaveAttribute("data-visited-stages", "Entrada|Organização|Regras|Resultado");
  await expect(page.getByRole("heading", { name: "Resultado · Operações" })).toBeVisible();
  await expect(page.getByText("2 registros indicados para revisão humana.")).toBeVisible();
  await expect(page.getByRole("list", { name: "Distribuição por categoria" })).toContainText("Acessos");
  await page.getByRole("button", { name: "Reiniciar", exact: true }).click();
  await expect(page.getByRole("combobox", { name: "Cenário", exact: true })).toHaveValue("operacoes");
  await expect(stages.locator('[aria-current="step"]')).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Resultado · Operações" })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("laboratório responde ao clique no nó, ao arraste e ao zoom", async ({ page }, testInfo) => {
  const touch = testInfo.project.name === "mobile";
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const locations = new WeakMap<WebGLUniformLocation, string>();
    const lookup = WebGL2RenderingContext.prototype.getUniformLocation;
    WebGL2RenderingContext.prototype.getUniformLocation = function(program, name) {
      const location = lookup.call(this, program, name);
      if (location) locations.set(location, name);
      return location;
    };
    const matrices = new WeakMap<WebGLProgram, string>();
    const currentPrograms = new WeakMap<WebGL2RenderingContext, WebGLProgram>();
    const useProgram = WebGL2RenderingContext.prototype.useProgram;
    WebGL2RenderingContext.prototype.useProgram = function(program) {
      if (program) currentPrograms.set(this, program);
      useProgram.call(this, program);
    };
    const upload = WebGL2RenderingContext.prototype.uniformMatrix4fv;
    WebGL2RenderingContext.prototype.uniformMatrix4fv = function(location, transpose, data) {
      const program = currentPrograms.get(this);
      if (program && location && locations.get(location) === "modelViewMatrix") {
        matrices.set(program, Array.from(data).join(","));
      }
      upload.call(this, location, transpose, data);
    };
    const draw = WebGL2RenderingContext.prototype.drawArrays;
    WebGL2RenderingContext.prototype.drawArrays = function(mode, first, count) {
      // The curved connections are line segments in world space.
      const program = currentPrograms.get(this);
      if (program && mode === this.LINES && count > 148 &&
        this.canvas instanceof HTMLCanvasElement && this.canvas.closest("[data-lab-viewport]")) {
        const matrix = matrices.get(program);
        if (matrix) this.canvas.dataset.view = matrix;
      }
      draw.call(this, mode, first, count);
    };
  });
  await page.goto("/#simulacao");
  const viewport = page.locator("[data-lab-viewport]");
  await viewport.scrollIntoViewIfNeeded();
  const canvas = viewport.locator("canvas");
  await expect(canvas).toHaveAttribute("data-view", /,/);
  const view = () => canvas.getAttribute("data-view");
  const box = (await canvas.boundingBox())!;
  const initial = await view();

  // Project a known 3D node with the camera matrix actually sent to WebGL.
  const { Matrix4, PerspectiveCamera, Vector3 } = await import("three");
  const { nodes } = await import("../../src/components/simulation/lab-nodes");
  const camera = new PerspectiveCamera(45, box.width / box.height, .1, 75);
  const matrix = new Matrix4().fromArray(initial!.split(",").map(Number));
  const point = new Vector3(...nodes.find(node => node.id === "0-2")!.position)
    .applyMatrix4(matrix).applyMatrix4(camera.projectionMatrix);
  const position = { x: (point.x + 1) * box.width / 2, y: (1 - point.y) * box.height / 2 };
  if (touch) await canvas.tap({ position });
  else await canvas.click({ position });
  await expect(page.getByRole("combobox", { name: "Nó selecionado" })).toHaveValue("0-2");

  const client = touch ? await page.context().newCDPSession(page) : null;
  async function swipe(dx: number, dy: number) {
    const canvasBox = (await canvas.boundingBox())!;
    const x = canvasBox.x + canvasBox.width / 2;
    const y = canvasBox.y + canvasBox.height / 2;
    await client!.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let i = 1; i <= 6; i++) {
      await client!.send("Input.dispatchTouchEvent", {
        type: "touchMove", touchPoints: [{ x: x + dx * i / 6, y: y + dy * i / 6 }],
      });
    }
    await client!.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  }
  if (touch) await swipe(80, 0);
  else {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2 + 30, { steps: 6 });
    await page.mouse.up();
  }
  await expect.poll(view).not.toEqual(initial);
  const rotated = await view();
  await page.getByRole("button", { name: "Aproximar rede" }).click();
  await expect.poll(view).not.toEqual(rotated);
  const zoomed = await view();
  await page.getByRole("button", { name: "Afastar rede" }).click();
  await expect.poll(view).not.toEqual(zoomed);
  const scrollBefore = await page.evaluate(() => window.scrollY);
  if (touch) await swipe(0, -95);
  else {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.wheel(0, 160);
  }
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(scrollBefore);
  expect(errors).toEqual([]);
});

test("laboratório funciona sem WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
      return type === "webgl2" ? null : Reflect.apply(getContext, this, [type, ...args]);
    } as typeof getContext;
  });
  await page.goto("/#simulacao");
  await page.locator("[data-lab-viewport]").scrollIntoViewIfNeeded();
  await expect(page.getByText("Visualização 3D indisponível.", { exact: false })).toBeVisible();
  await expect(page.locator("[data-lab-viewport] canvas")).toHaveCount(0);
  await page.getByRole("combobox", { name: "Nó selecionado" }).selectOption("3-1");
  await expect(page.getByRole("complementary", { name: "Informações do nó" })).toContainText("Distribuir categorias");
  await page.getByRole("button", { name: "Executar simulação" }).click();
  await expect(page.getByRole("heading", { name: "Resultado · Documentos" })).toBeVisible();
});

test("Aplicações fixa a composição, avança e retrocede com a rolagem", async ({ page }, testInfo) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  if (testInfo.project.name === "desktop") {
    await page.setViewportSize({ width: 1672, height: 941 });
  }
  await page.goto("/#aplicacoes");
  const section = page.getByRole("region", { name: /Inteligência no mundo real/ });
  const stage = section.locator("[data-scene-index]");
  await expect(stage).toHaveAttribute("data-motion", "");
  await expect(stage.locator("canvas")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const origin = await section.evaluate(element => element.getBoundingClientRect().top + window.scrollY);
  const height = page.viewportSize()!.height;
  const span = height * (testInfo.project.name === "mobile" ? 2.75 : 3.35);
  const names = ["Indústria", "Logística", "Financeiro", "Varejo", "Atendimento"];
  for (const index of [0, 1, 2, 3, 4, 2, 0]) {
    await page.evaluate(top => window.scrollTo({ top, behavior: "instant" }), origin + Math.max(2, span * index / 4 - 2));
    await expect(stage).toHaveAttribute("data-scene-index", String(index));
    await expect(section.locator("li[aria-current=step]")).toHaveText(names[index]);
    await expect(section.getByRole("heading", { level: 3 })).toBeInViewport();
    expect(Math.abs((await stage.boundingBox())!.y)).toBeLessThan(12);
    if ([0, 2, 4].includes(index)) {
      await page.screenshot({ path: testInfo.outputPath(`aplicacoes-${index + 1}.png`) });
    }
    const detailButton = section.getByRole("button", { name: "Explorar aplicação" });
    await detailButton.click();
    await expect(section.getByRole("button", { name: "Fechar aplicação" })).toHaveAttribute("aria-expanded", "true");
    await section.getByRole("button", { name: "Fechar aplicação" }).click();
  }
  const explore = section.getByRole("button", { name: "Explorar aplicação" });
  await explore.click();
  await expect(section.getByText(/sinais de vibração e temperatura/)).toBeVisible();
  await section.getByRole("button", { name: "Fechar aplicação" }).click();
  await expect(section.getByText(/sinais de vibração e temperatura/)).toBeHidden();
  await page.evaluate(top => window.scrollTo({ top, behavior: "instant" }), origin + span + height * .8);
  await expect(stage).not.toBeInViewport({ ratio: .5 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  expect(errors).toEqual([]);
});

test("Aplicações permanece acessível com movimento reduzido e sem WebGL", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
      return type === "webgl2" ? null : Reflect.apply(getContext, this, [type, ...args]);
    } as typeof getContext;
  });
  await page.goto("/#aplicacoes");
  const section = page.getByRole("region", { name: /Inteligência no mundo real/ });
  await expect(section.locator("canvas")).toHaveCount(0);
  await expect(section.locator("[data-scene-index]")).not.toHaveAttribute("data-motion", "");
  await expect(section.locator("details")).toHaveCount(5);
  await section.locator("summary").filter({ hasText: "Financeiro" }).click();
  await expect(section.getByText(/Regras e padrões de movimentação/)).toBeVisible();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(section.locator("[data-scene-index]")).toHaveAttribute("data-motion", "");
  await expect(section.locator("canvas")).toHaveCount(0);
  await expect(section.locator("[data-telemetry]")).toBeVisible();
});

test("formulário valida, informa demonstração e não transmite dados", async ({ page }, testInfo) => {
  await page.goto("/#contato");
  const outgoing: string[] = [];
  page.on("request", request => {
    if (request.method() !== "GET") outgoing.push(request.url());
  });

  const trigger = page.getByRole("button", { name: "Iniciar uma conversa" });
  if (testInfo.project.name === "desktop") {
    await trigger.focus();
    await page.keyboard.press("Enter");
  } else {
    await trigger.click();
  }
  const modal = page.getByRole("dialog", { name: "Iniciar uma conversa" });
  const name = modal.getByRole("textbox", { name: /Nome/ });
  const email = modal.getByRole("textbox", { name: /E-mail/ });
  const interest = modal.getByRole("combobox", { name: /Área de interesse/ });
  const description = modal.getByRole("textbox", { name: /Descrição do projeto/ });
  const validate = modal.getByRole("button", { name: "Validar demonstração" });
  await expect(modal).toBeVisible();
  await expect(name).toBeFocused();
  await validate.click();
  await expect(name).toBeFocused();
  await expect(modal.locator("#name-error")).toBeVisible();
  await expect(modal.locator("#interest-error")).toBeVisible();
  await name.fill("Pessoa Exemplo");
  await email.fill("e-mail-inválido");
  await interest.selectOption("Automação empresarial");
  await description.fill("Gostaria de explorar um cenário fictício de automação.");
  await validate.click();
  await expect(email).toBeFocused();
  await expect(modal.locator("#email-error")).toBeVisible();
  await email.fill("pessoa@example.com");
  await expect(modal.getByRole("textbox", { name: /Empresa/ })).toHaveValue("");
  await validate.click();
  await expect(modal.getByRole("status")).toContainText("Nenhuma mensagem foi enviada");
  await expect(modal.getByRole("status")).toBeFocused();
  expect(outgoing).toEqual([]);
  await modal.getByRole("button", { name: "Explorar o formulário novamente" }).click();
  await expect(name).toHaveValue("");
  await name.fill("Dado fictício");
  await page.keyboard.press("Escape");
  await expect(modal).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(name).toHaveValue("");
  await modal.getByRole("button", { name: "Fechar formulário" }).click();
  await expect(modal).toBeHidden();
});

test("encerramento converge, reage ao cursor e integra os links", async ({ page }, testInfo) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", entry => {
    if (entry.type() === "error") errors.push(entry.text());
  });
  if (testInfo.project.name === "desktop") await page.setViewportSize({ width: 1672, height: 941 });
  await page.goto("/#contato");
  const section = page.getByRole("region", { name: /O próximo avanço começa com uma conversa/ });
  const stage = section.locator("..");
  const canvas = stage.locator("canvas");
  const heading = section.getByRole("heading", { level: 2 });
  await expect(heading).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const origin = await section.evaluate(element => element.getBoundingClientRect().top + scrollY);
  const height = page.viewportSize()!.height;
  const seek = (top: number) => page.evaluate(top => window.scrollTo({ top, behavior: "instant" }), top);
  const brightness = async () => Number(await canvas.getAttribute("data-progress"));
  await seek(origin - height * .62);
  await expect.poll(brightness).toBeGreaterThan(.13);
  await expect.poll(brightness).toBeLessThan(.65);
  await seek(origin);
  await expect.poll(brightness).toBeGreaterThan(.94);
  await page.screenshot({ path: testInfo.outputPath("contato.png") });

  const trigger = section.getByRole("button", { name: "Iniciar uma conversa" });
  if (testInfo.project.name === "desktop") {
    const sample = () => canvas.evaluate((element: HTMLCanvasElement) => {
      const ctx = element.getContext("2d")!;
      return Array.from(ctx.getImageData(element.width / 2 - 25, element.height * .717 - 10, 50, 20).data);
    });
    const before = await sample();
    const box = (await trigger.boundingBox())!;
    await page.mouse.move(box.x + box.width * .81, box.y + box.height * .41);
    await expect.poll(sample).not.toEqual(before);
    await expect(trigger).not.toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
  }

  await trigger.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("contato-modal.png") });
  await page.keyboard.press("Escape");
  await seek(origin - height * .68);
  await expect.poll(brightness).toBeLessThan(.58);
  await seek(origin);
  await expect.poll(brightness).toBeGreaterThan(.94);

  const nav = page.getByRole("navigation", { name: "Navegação do rodapé" });
  const links = [["Soluções", "solucoes"], ["Tecnologia", "tecnologias"], ["Aplicações", "aplicacoes"], ["Contato", "contato"]];
  for (const [label, target] of links) {
    await expect(nav.getByRole("link", { name: label, exact: true })).toHaveAttribute("href", "#" + target);
    await expect(page.locator("#" + target)).toHaveCount(1);
  }
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Neura Systems, início" })).toHaveAttribute("href", "#inicio");
  await nav.getByRole("link", { name: "Aplicações" }).click();
  await expect(page).toHaveURL(/#aplicacoes$/);
  await nav.getByRole("link", { name: "Contato" }).click();
  await expect(page).toHaveURL(/#contato$/);
  await section.getByRole("link", { name: "Conheça nossas soluções" }).click();
  await expect(page).toHaveURL(/#solucoes$/);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await seek(origin - height * .35);
  await expect(canvas).toHaveAttribute("data-progress", "1.000");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  expect(errors).toEqual([]);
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
    .getByRole("button", { name: "Executar simulação", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Simulação concluída");
  expect((await audit()).violations).toEqual([]);
  await expect(
    page.getByRole("button", { name: "Pausar movimento da escultura" }),
  ).toHaveCount(0);
});

test("conteúdo permanece disponível sem JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(baseURL!);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /O futuro não precisa/ }),
  ).toBeVisible();
  await expect(page.locator(".hero-art")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Iniciar uma conversa", exact: true }),
  ).toBeDisabled();
  await expect(page.getByRole("link", { name: "Conheça nossas soluções" })).toBeVisible();
  await context.close();
});

test("câmera WebGL responde ao cursor e à rolagem", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Interação com cursor");
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.addInitScript(() => {
    // The particle shader uploads the actual camera matrix on each draw.
    const upload = WebGL2RenderingContext.prototype.uniformMatrix4fv;
    WebGL2RenderingContext.prototype.uniformMatrix4fv = function(location, transpose, data) {
      if (this.canvas instanceof HTMLCanvasElement && this.canvas.closest("[data-neural-environment]")) {
        const matrix = Array.from(data);
        if (Math.abs(matrix[14]) > 7 && Math.abs(matrix[14]) < 12) {
          this.canvas.dataset.cameraX = String(-(matrix[0] * matrix[12] + matrix[1] * matrix[13] + matrix[2] * matrix[14]));
          this.canvas.dataset.cameraZ = String(matrix[14]);
        }
      }
      upload.call(this, location, transpose, data);
    };
  });
  await page.goto("/");
  const canvas = page.locator("[data-neural-environment] canvas");
  await expect(canvas).toHaveAttribute("data-camera-x", /-?\d/);
  const width = page.viewportSize()!.width;
  const matrix = async (axis: string) => Number(await canvas.getAttribute(`data-camera-${axis}`));
  await page.mouse.move(60, 360);
  await expect.poll(() => matrix("x")).toBeLessThan(-.45);
  await page.mouse.move(width - 60, 360);
  await expect.poll(() => matrix("x")).toBeGreaterThan(.45);

  await page.mouse.move(width / 2, 400);
  await expect.poll(async () => Math.abs(await matrix("x"))).toBeLessThan(.2);
  const stillPointer = await matrix("x");
  await expect.poll(async () => Math.abs(await matrix("x") - stillPointer)).toBeGreaterThan(.025);
  await page.evaluate(() => window.scrollTo({ top: window.innerHeight * .80, behavior: "instant" }));
  await expect.poll(() => matrix("z")).toBeGreaterThan(-9.2);
  expect(errors).toEqual([]);
});

test("hero mantém a arte sem WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
      if (type === "webgl2") return null;
      return Reflect.apply(getContext, this, [type, ...args]);
    } as typeof getContext;
  });
  await page.goto("/");
  await expect(page.locator(".hero-art")).toBeVisible();
  await expect(page.locator(".hero-art")).toHaveCSS("background-image", /neural-hero\.png/);
  await expect(page.locator("[data-neural-environment] canvas")).toHaveCount(0);
  const stage = page.locator("[data-hero-handoff]");
  await expect(stage).toHaveAttribute("data-handoff-active", "");
  await page.getByRole("link", { name: /Explore nossas soluções/ }).click();
  await expect(stage).toHaveAttribute("data-handoff-progress", "1.000");
  await expect(page.locator("[data-neural-environment] canvas")).toHaveCount(0);
  await expect(page.getByRole("region", { name: /Inteligência aplicada/ })).toBeInViewport();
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
