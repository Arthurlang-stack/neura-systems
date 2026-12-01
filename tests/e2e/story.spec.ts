import { expect, test } from "@playwright/test";

test.use({ video: { mode: "on", size: { width: 1024, height: 640 } } });

test("passagens reversíveis, âncoras e redimensionamento", async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  const desktop = testInfo.project.name === "desktop";
  await page.goto("/#inicio");
  await page.evaluate(() => document.fonts.ready);
  const scroll = (top: number, behavior: ScrollBehavior = "instant") =>
    page.evaluate(({ top, behavior }) => window.scrollTo({ top, behavior }), { top, behavior });
  const topOf = (selector: string) => page.locator(selector).evaluate(node => node.getBoundingClientRect().top + window.scrollY);
  const height = () => page.evaluate(() => window.innerHeight);
  const capture = (name: string) => page.screenshot({ path: testInfo.outputPath(name + ".png") });

  const stage = page.locator("[data-hero-handoff]");
  await expect(stage).toHaveAttribute("data-handoff-active", "");
  await page.locator(".hero-copy").evaluate(element =>
    Promise.allSettled(element.getAnimations().map(animation => animation.finished)));
  const distance = (await height()) * (desktop ? 2.1 : 1.65);
  await scroll(distance * .18);
  await expect.poll(() => stage.getAttribute("data-handoff-progress").then(Number)).toBeGreaterThan(.15);
  await capture("01-hero-solucoes");
  await scroll(0);

  const follow = async (tone: string, selector: string) => {
    await scroll(await topOf(selector) - (await height()) * .48, "smooth");
    const seam = page.locator(`[data-story-seam="${tone}"]`);
    const arrival = () => seam.evaluate(node => Number((node as HTMLElement).style.getPropertyValue("--arrival")));
    await expect.poll(arrival).toBeGreaterThan(.33);
    await expect.poll(arrival).toBeLessThan(.75);
  };
  await follow("laboratory", "#simulacao");
  await expect(page.locator("#simulation-title")).toBeInViewport();
  await capture("02-solucoes-tecnologia");

  const applicationStage = page.locator("#aplicacoes [data-scene-index]");
  await scroll(await topOf("#aplicacoes") - (await height()) * .72);
  await expect(applicationStage).toHaveAttribute("data-motion", "");
  await follow("applications", "#aplicacoes");
  await expect(applicationStage).toHaveAttribute("data-scene-index", "0");
  await expect(page.getByText("Dados demonstrativos", { exact: true })).toBeVisible();
  await capture("03-tecnologia-aplicacoes");

  await scroll(await topOf("#aplicacoes") + (await height()) * (desktop ? 3.35 : 2.75) - 4);
  await expect(applicationStage).toHaveAttribute("data-scene-index", "4");
  await follow("method", "#abordagem");
  await expect(page.locator("#approach-title")).toBeInViewport();
  await capture("04-aplicacoes-metodologia");

  const route = page.getByRole("list", { name: "Etapas da metodologia" });
  const routeProgress = () => route.evaluate(node => Number((node as HTMLElement).style.getPropertyValue("--route-progress")));
  const routeTop = await route.evaluate(node => node.getBoundingClientRect().top + window.scrollY);
  await scroll(routeTop - (await height()) * .64, "smooth");
  await expect.poll(routeProgress).toBeGreaterThan(.2);
  await expect(route.getByRole("heading")).toHaveText(["Imersão", "Experimentação", "Integração", "Evolução"]);

  await follow("contact", "#contato");
  await capture("05-metodologia-contato");
  await scroll(await topOf("#contato"));
  await expect(page.getByRole("button", { name: "Iniciar uma conversa" })).toBeInViewport();
  await expect(page.getByRole("contentinfo")).toBeVisible();
  await scroll(routeTop - (await height()) * .86);
  await expect.poll(routeProgress).toBeLessThan(.45);

  if (desktop) {
    await page.setViewportSize({ width: 820, height: 1080 });
    await scroll(await topOf("#simulacao") - 80);
    await expect(page.locator("#simulation-title")).toBeInViewport();
    await capture("tablet-tecnologia");
  } else {
    await page.setViewportSize({ width: 360, height: 740 });
  }
  // ScrollTrigger remeasures its pin after the browser settles the new viewport.
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  await page.goto("/#aplicacoes");
  await expect(applicationStage).toHaveAttribute("data-motion", "");
  await expect(applicationStage).toHaveAttribute("data-scene-index", "0");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(applicationStage).not.toHaveAttribute("data-motion", "");
  await expect(page.locator("#approach-title")).toBeVisible();
  await expect(page.locator("#hero-title")).toHaveCSS("opacity", "1");
  expect(errors).toEqual([]);
});
