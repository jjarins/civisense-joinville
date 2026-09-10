async (page) => {
  page.setDefaultTimeout(15000);
  const origin = await page.evaluate(() => location.origin);
  if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(origin)) throw new Error("Execute somente em um banco local de teste.");
  await page.evaluate(() => localStorage.removeItem("civisense-e2e-results"));
  const results = [];
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const check = (condition, label) => {
    if (!condition) throw new Error(label);
    results.push(label);
  };
  const loaded = () => page.waitForFunction(() => document.querySelector("#occurrence-list")?.getAttribute("aria-busy") === "false");
  const login = async (email, password) => {
    await page.goto(`${origin}/login`);
    await page.getByRole("textbox", { name: "E-mail", exact: true }).fill(email);
    await page.getByRole("textbox", { name: "Senha", exact: true }).fill(password);
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await page.waitForURL(`${origin}/`);
    await loaded();
  };
  await page.context().clearCookies();
  await page.goto(origin);
  await loaded();
  const baseline = await page.locator(".occurrence-item").count();
  check(baseline > 0, "Lista pública carregada");
  const filters = page.locator("#filter-form");
  await filters.getByRole("combobox", { name: "Bairro", exact: true }).selectOption("Centro");
  await page.waitForFunction(() => {
    const items = [...document.querySelectorAll(".occurrence-item")];
    return items.length > 0 && items.every((item) => item.textContent.includes("Centro ·"));
  });
  check(Number(await page.locator('[data-summary="total"]').innerText()) === await page.locator(".occurrence-item").count(), "Filtro por bairro e resumo consistentes");
  await filters.getByRole("searchbox", { name: "Buscar" }).fill("nenhum-resultado-e2e");
  await page.waitForFunction(() => document.querySelector("#result-count")?.textContent === "0 ocorrências");
  check(await page.getByText("Nenhuma ocorrência corresponde aos filtros.").isVisible(), "Estado vazio dos filtros");
  await page.getByRole("button", { name: "Limpar", exact: true }).click();
  await page.waitForFunction((total) => document.querySelectorAll(".occurrence-item").length === total, baseline);

  for (const width of [375, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Sem transbordamento em ${width}px`);
    await page.screenshot({ path: `output/playwright/dashboard-${width}.png`, fullPage: true });
  }

  await login("morador@civisense.local", "Morador2026!");
  const denied = await page.goto(`${origin}/admin`);
  check(denied.status() === 403, "Morador sem acesso à administração");
  await page.goto(origin);
  await loaded();
  await page.getByRole("button", { name: "Registrar ocorrência", exact: true }).click();
  const form = page.locator("#create-form");
  const title = `Revisão E2E ${Date.now()} <b>teste</b>`;
  await form.getByLabel("Resumo").fill(title);
  await form.getByLabel("Descrição").fill("Registro temporário para verificar cadastro, filtros, moderação e exclusão.");
  await form.getByLabel("Categoria").selectOption("lighting");
  await form.getByLabel("Gravidade").selectOption("high");
  await form.getByLabel("Bairro").selectOption("Centro");
  await form.getByLabel("Quando ocorreu").fill("2026-09-10T09:30");
  await form.getByLabel("Endereço ou referência").fill("Rua do Príncipe, Centro");
  await page.locator("#picker-map").click({ position: { x: 180, y: 160 } });
  check(Number(await form.getByLabel("Latitude", { exact: true }).inputValue()) < -25, "Seleção de coordenadas no mapa");
  const createdResponse = page.waitForResponse((response) => response.url().endsWith("/api/occurrences") && response.request().method() === "POST");
  await form.getByRole("button", { name: "Registrar ocorrência", exact: true }).click();
  const created = await createdResponse;
  check(created.status() === 201, "Cadastro pelo formulário persiste no banco");
  const record = (await created.json()).data;
  await page.locator("#detail-dialog[open] .history-list").waitFor();
  check((await page.locator("#detail-content").innerText()).includes("09:30"), "Horário local e histórico no detalhe");
  await page.getByRole("button", { name: "Fechar detalhes" }).click();
  await filters.getByRole("searchbox", { name: "Buscar" }).fill(title);
  await page.waitForFunction(() => document.querySelector("#result-count")?.textContent === "1 ocorrência");
  await page.locator("#occurrence-map .leaflet-interactive").hover();
  check((await page.locator(".leaflet-tooltip").innerText()).includes("<b>teste</b>"), "Tooltip trata conteúdo do usuário como texto");
  check(await page.locator(".leaflet-tooltip b").count() === 0, "Sem interpretação de HTML no mapa");

  const downloadEvent = page.waitForEvent("download");
  await page.getByRole("link", { name: "Baixar relatório offline" }).click();
  const download = await downloadEvent;
  await download.saveAs("output/playwright/relatorio.html");
  const standalonePath = `${await download.path()}.html`;
  await download.saveAs(standalonePath);
  const exported = await page.context().newPage();
  await exported.goto(`file:///${standalonePath.replaceAll("\\", "/")}`);
  check((await exported.locator("#local-count").innerText()) === "1 registro", "Exportação preserva os filtros");
  await exported.locator("#local-search").fill("sem-correspondencia");
  check(await exported.locator("#records-body tr:visible").count() === 0, "Busca funciona no HTML baixado");
  await exported.locator("#local-search").fill("");
  await exported.locator("#local-status").selectOption("resolved");
  check(await exported.locator("#records-body tr:visible").count() === 0, "Filtro de status funciona no HTML baixado");
  await exported.close();

  await page.getByRole("button", { name: "Sair", exact: true }).click();
  await login("admin@civisense.local", "CiviSense2026!");
  await page.getByRole("link", { name: "Administração", exact: true }).click();
  const row = page.getByRole("row").filter({ hasText: title });
  await row.getByRole("button", { name: "Editar", exact: true }).click();
  const edit = page.locator("#edit-form");
  check(await edit.getByLabel("Data observada").inputValue() === "2026-09-10T09:30", "Edição preenche o horário correto");
  await edit.getByRole("combobox", { name: "Status", exact: true }).selectOption("resolved");
  await edit.getByLabel("Nota da mudança").fill("Revisão confirmada no teste de moderação.");
  const updatedResponse = page.waitForResponse((response) => response.url().endsWith(record.id) && response.request().method() === "PUT");
  await edit.getByRole("button", { name: "Salvar alterações" }).click();
  const updated = (await (await updatedResponse).json()).data;
  check(updated.status === "resolved" && updated.happened_at === record.happened_at, "Moderação preserva data e hora");
  check(updated.history.length === 2 && updated.history[0].note === "Revisão confirmada no teste de moderação.", "Histórico de status persistido");
  await page.locator("#edit-dialog").waitFor({ state: "hidden" });
  page.once("dialog", (dialog) => dialog.accept());
  const deletedResponse = page.waitForResponse((response) => response.url().endsWith(record.id) && response.request().method() === "DELETE");
  await row.getByRole("button", { name: "Excluir", exact: true }).click();
  check((await deletedResponse).status() === 204, "Exclusão administrativa concluída");
  await row.waitFor({ state: "detached" });

  await page.evaluate(() => navigator.serviceWorker.ready);
  const cachePaths = await page.evaluate(async () => {
    const cache = await caches.open("civisense-v2");
    return (await cache.keys()).map((entry) => new URL(entry.url).pathname);
  });
  check(!cachePaths.includes("/") && !cachePaths.includes("/admin") && !cachePaths.includes("/login"), "Cache não armazena páginas autenticadas");
  await page.context().setOffline(true);
  await page.goto(`${origin}/admin`);
  check(await page.getByRole("heading", { name: "Você está sem conexão." }).isVisible(), "Fallback offline sem dados privados");
  await page.context().setOffline(false);
  await page.goto(origin);
  await loaded();
  await page.getByRole("button", { name: "Sair", exact: true }).click();
  check(await page.getByRole("link", { name: "Entrar", exact: true }).isVisible(), "Logout encerra a sessão");
  check(errors.length === 0, `Sem exceções JavaScript: ${errors.join("; ")}`);
  await page.evaluate((report) => localStorage.setItem("civisense-e2e-results", JSON.stringify(report)), { passed: results.length, results });
}
