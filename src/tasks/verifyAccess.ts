import { mkdirSync } from "node:fs";
import path from "node:path";
import { absoluteUrl } from "../config";
import type { BotTask } from "../taskTypes";

export const verifyAccessTask: BotTask = {
  name: "verify-access",
  description: "Open the CMS dashboard with the saved session and save a screenshot.",
  async run({ page, config, log }) {
    const dashboardRoute = config.routes.dashboard ?? "/";
    const dashboardUrl = absoluteUrl(config.baseUrl, dashboardRoute);
    const screenshotPath = path.join(config.projectRoot, "artifacts", "verify-access.png");

    await page.goto(dashboardUrl, { waitUntil: "domcontentloaded" });
    mkdirSync(path.dirname(screenshotPath), { recursive: true });
    await page.screenshot({ path: screenshotPath, fullPage: true });

    log.info(`Opened ${dashboardUrl}`);
    log.info(`Page title: ${await page.title()}`);
    log.info(`Saved screenshot to ${screenshotPath}`);
  }
};
