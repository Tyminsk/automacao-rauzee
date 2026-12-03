console.log("TESTE TYPESCRIPT FUNCIONANDO!");

import { chromium } from "playwright";

async function main() {
    console.log("Iniciando navegador...");

    const browser = await chromium.launch({
        headless: false
    });

    console.log("Navegador aberto!");

    const page = await browser.newPage();

    await page.goto("https://example.com");

    console.log("Página aberta:", await page.title());

    await browser.close();
}

main().catch(console.error);