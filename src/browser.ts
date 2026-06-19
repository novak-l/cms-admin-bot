import { existsSync } from "node:fs";
import { chromium, type Browser, type BrowserContext, type Page } from "playwright";
import type { BotConfig } from "./config";

export type BotBrowser = {
  browser: Browser;
  context: BrowserContext;
  page: Page;
};

export async function launchBot(config: BotConfig): Promise<BotBrowser> {
  const browser = await chromium.launch({
    headless: config.headless,
    slowMo: config.slowMoMs
  });

  const context = await browser.newContext({
    storageState: existsSync(config.storageStatePath) ? config.storageStatePath : undefined
  });

  context.setDefaultTimeout(config.defaultTimeoutMs);
  const page = await context.newPage();

  return { browser, context, page };
}
