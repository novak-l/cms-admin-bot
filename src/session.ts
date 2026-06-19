import { mkdirSync } from "node:fs";
import path from "node:path";
import { stdin as input, stdout as output } from "node:process";
import readline from "node:readline/promises";
import type { BotConfig } from "./config";
import { launchBot } from "./browser";
import type { Logger } from "./logger";

export async function saveLoginSession(config: BotConfig, log: Logger): Promise<void> {
  const headedConfig = { ...config, headless: false };
  const { browser, context, page } = await launchBot(headedConfig);
  const rl = readline.createInterface({ input, output });

  try {
    log.info(`Opening ${config.loginUrl}`);
    await page.goto(config.loginUrl, { waitUntil: "domcontentloaded" });
    log.info("Log in to the CMS in the browser window. Complete MFA if your CMS asks for it.");
    await rl.question("Press Enter here after the CMS admin is fully loaded...");

    mkdirSync(path.dirname(config.storageStatePath), { recursive: true });
    await context.storageState({ path: config.storageStatePath });
    log.info(`Saved authenticated browser state to ${config.storageStatePath}`);
  } finally {
    rl.close();
    await browser.close();
  }
}
