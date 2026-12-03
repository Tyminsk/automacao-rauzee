import { chromium } from "playwright";

async function main() {
  const browser = await chromium.launch({
    headless: false
  });

  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto("https://app.rauzee.com/bancario/processos?filter%5Bsort_order%5D=desc&filter%5Btags%5D=2832");

  console.log("Faça login na Rauzee.");

  await page.pause();

  console.log("URL atual:", page.url());
  console.log("Título:", await page.title());

  const campos = await page.locator("input").evaluateAll(inputs =>
    inputs.map(input => ({
      tipo: (input as HTMLInputElement).type,
      nome: (input as HTMLInputElement).name,
      placeholder: (input as HTMLInputElement).placeholder
    }))
  );

  console.log("Campos encontrados:", campos);

  await browser.close();
}

main().catch(console.error);