import AxeBuilder from "@axe-core/playwright";
import { chromium } from "@playwright/test";

const baseUrl = process.env.CIVISENSE_AUDIT_URL ?? "http://127.0.0.1:3000";
const browser = await chromium.launch({ headless: true });
let violationCount = 0;

try {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
  });
  const page = await context.newPage();
  await page.goto(baseUrl, { waitUntil: "networkidle" });

  const audit = async (label) => {
    const result = await new AxeBuilder({ page }).analyze();
    violationCount += result.violations.length;
    console.log(`${label}: ${result.violations.length} violação(ões)`);
    for (const violation of result.violations) {
      console.error(
        `- ${violation.id} [${violation.impact ?? "impacto desconhecido"}]: ${violation.help} (${violation.nodes.length} nó(s))`,
      );
      for (const node of violation.nodes) {
        console.error(
          `  ${node.target.join(" ")}: ${node.failureSummary ?? "sem detalhes"}`,
        );
      }
    }
  };

  await audit("Página principal");
  await page.getByRole("button", { name: "Registrar", exact: true }).click();
  await page.getByRole("dialog").waitFor();
  await audit("Diálogo de cadastro");
} finally {
  await browser.close();
}

if (violationCount > 0) {
  process.exitCode = 1;
}
