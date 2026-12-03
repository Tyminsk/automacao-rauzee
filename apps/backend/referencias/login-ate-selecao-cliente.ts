
import { chromium } from "playwright";

async function main() {
  console.log("Iniciando automação...");

  const browser = await chromium.launch({
    headless: false
  });

  const page = await browser.newPage();

  await page.goto(
    "https://app.rauzee.com/bancario/acessar?to=/bancario/processos"
  );

  console.log("Fazendo login...");

await page.getByTestId("email").fill(
  process.env.RAUZEE_EMAIL!
);

await page.getByTestId("password").fill(
  process.env.RAUZEE_PASSWORD!
);

await page.getByTestId("submit").click();

await page.waitForURL("**/bancario/processos**");

console.log("Login realizado!");

  const fechar = page.getByRole("button", {
    name: "Fechar"
  });

  if (await fechar.isVisible().catch(() => false)) {
    await fechar.click();
  }

  console.log("Abrindo criação de proposta...");

  await page.getByTestId("btn-create-loan").click();

  await page.getByRole("button", {
    name: /Fluxo padrão/
  }).click();

  await page.getByRole("button", {
    name: "ESTEIRA FLUXO BANCO PRIVADO A"
  }).click();

  console.log("Chegamos à seleção do cliente!");

  await page.pause();
}

main().catch(console.error);
