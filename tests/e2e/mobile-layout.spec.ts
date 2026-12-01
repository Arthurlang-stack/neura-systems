import { expect, test } from "@playwright/test";

test("mobile mantém a posição ao alternar painéis de Soluções", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile");
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 430, height: 932 });
  await page.goto("/#solucoes");
  const stage = page.locator("[data-hero-handoff]");
  await expect(stage).toHaveAttribute("data-handoff-progress", "1.000");
  const cards = page.locator(".solution-card");
  for (const index of [0, 1, 2, 0]) {
    const button = cards.nth(index).getByRole("button");
    await button.scrollIntoViewIfNeeded();
    for (const open of [true, false]) {
      const bounds = (await button.boundingBox())!;
      const before = await button.evaluate(node => ({ top: node.getBoundingClientRect().top, y: scrollY }));
      await page.touchscreen.tap(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
      await expect(button).toHaveAttribute("aria-expanded", String(open));
      const samples = await button.evaluate(async (node, original) => {
        const readings: number[] = [];
        const gaps: number[] = [];
        const solutions = document.querySelector("[data-handoff-solutions]")!;
        const lab = document.getElementById("simulacao")!;
        const until = performance.now() + 650;
        do {
          readings.push(Math.abs(node.getBoundingClientRect().top - original.top));
          gaps.push(lab.getBoundingClientRect().top - solutions.getBoundingClientRect().bottom);
          await new Promise(requestAnimationFrame);
        } while (performance.now() < until);
        return { drift: Math.max(...readings), scroll: Math.abs(scrollY - original.y), gap: Math.max(...gaps.map(Math.abs)) };
      }, before);
      expect(samples.drift, `painel ${index + 1}, aberto=${open}: ${JSON.stringify(samples)}`).toBeLessThan(12);
      expect(samples.scroll).toBeLessThan(12);
      expect(samples.gap, "distância entre Soluções e Laboratório").toBeLessThan(12);
      await expect(stage).toHaveAttribute("data-handoff-progress", "1.000");
    }
  }
});

for (const width of [360, 390, 430]) {
  test(`auditoria mobile em ${width}px`, async ({ page }, info) => {
    test.skip(info.project.name !== "mobile");
    test.setTimeout(80_000);
    const height = width === 430 ? 932 : width === 390 ? 844 : 800;
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const fullWidth = () => page.evaluate(() => document.documentElement.scrollWidth);
    const scrollTo = (top: number) => page.evaluate(top => window.scrollTo({ top, behavior: "instant" }), top);
    await page.getByRole("button", { name: "Abrir menu" }).tap();
    const menu = page.getByRole("navigation", { name: "Navegação móvel" });
    await expect(menu).toBeVisible();
    await menu.getByRole("link", { name: "Soluções" }).tap();
    await expect(menu).toBeHidden();
    await expect(page.locator("[data-hero-handoff]")).toHaveAttribute("data-handoff-progress", "1.000");
    const buttons = page.locator(".solution-card .solution-expand");
    const boundary = await page.evaluate(() => {
      const anchor = document.getElementById("solucoes")!;
      return Math.ceil(anchor.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop));
    });
    for (const button of await buttons.all()) {
      const target = await button.evaluate(node => node.getBoundingClientRect().top + scrollY - innerHeight * .46);
      await scrollTo(Math.max(boundary + 2, target));
      const bounds = (await button.boundingBox())!;
      const tap = () => page.touchscreen.tap(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
      await tap();
      await expect(button).toHaveAttribute("aria-expanded", "true");
      await tap();
      await button.locator("xpath=../..").locator(".solution-card-details").evaluate(node =>
        Promise.allSettled(node.getAnimations().map(animation => animation.finished)));
      await expect(button).toHaveAttribute("aria-expanded", "false");
      await expect.poll(fullWidth).toBeLessThanOrEqual(width);
    }
    const lab = page.locator("[data-lab-viewport]");
    await lab.scrollIntoViewIfNeeded();
    await expect(lab.locator("canvas")).toBeVisible();
    await page.getByRole("button", { name: "Aproximar rede" }).tap();
    await page.getByRole("button", { name: "Restaurar vista da rede" }).tap();

    const applications = page.locator("#aplicacoes");
    const stage = applications.locator("[data-scene-index]");
    await applications.scrollIntoViewIfNeeded();
    await expect(stage).toHaveAttribute("data-motion", "");
    const origin = await applications.evaluate(node => node.getBoundingClientRect().top + scrollY);
    for (const index of [0, 1, 2, 3, 4, 2]) {
      await scrollTo(origin + Math.max(2, height * 2.75 * index / 4 - 3));
      await expect(stage).toHaveAttribute("data-scene-index", String(index));
      const explore = applications.getByRole("button", { name: "Explorar aplicação" });
      await expect(explore).toBeInViewport();
      await explore.tap();
      await expect(applications.getByRole("button", { name: "Fechar aplicação" })).toHaveAttribute("aria-expanded", "true");
      await applications.getByRole("button", { name: "Fechar aplicação" }).tap();
      await expect.poll(fullWidth).toBeLessThanOrEqual(width);
    }
    await page.locator("#approach-title").scrollIntoViewIfNeeded();
    await expect(page.getByRole("list", { name: "Etapas da metodologia" })).toBeVisible();
    await page.getByRole("button", { name: "Iniciar uma conversa" }).tap();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeInViewport();
    await dialog.getByRole("button", { name: "Validar demonstração" }).tap();
    await expect(dialog.getByRole("textbox", { name: /^Nome/ })).toBeFocused();
    await dialog.getByRole("button", { name: "Fechar formulário" }).tap();
    await expect(dialog).toBeHidden();
    expect(errors).toEqual([]);
  });
}
