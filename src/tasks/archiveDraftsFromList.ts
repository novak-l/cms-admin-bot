import type { Locator } from "playwright";
import { absoluteUrl } from "../config";
import type { BotConfig } from "../config";
import type { BotTask } from "../taskTypes";

export const archiveDraftsFromListTask: BotTask = {
  name: "archive-drafts-from-list",
  description: "Example task: archive each draft row found on the configured drafts page.",
  async run({ page, config, dryRun, limit, log }) {
    const draftsRoute = config.routes.drafts ?? "/admin";
    const draftsUrl = absoluteUrl(config.baseUrl, draftsRoute);
    const rowSelector = requireSelector(config, "draftRows");
    const actionsMenuSelector = requireSelector(config, "draftActionsMenu");
    const archiveActionSelector = requireSelector(config, "archiveAction");
    const titleSelector = config.selectors.draftTitle;
    const confirmArchiveSelector = config.selectors.confirmArchive;

    await page.goto(draftsUrl, { waitUntil: "domcontentloaded" });

    const rows = page.locator(rowSelector);
    const availableRows = await rows.count();
    const maxRows = Math.min(availableRows, limit ?? availableRows);

    if (availableRows === 0) {
      log.warn(`No rows matched selector "${rowSelector}" on ${draftsUrl}`);
      return;
    }

    log.info(`Found ${availableRows} draft row(s). Processing ${maxRows}.`);

    for (let index = 0; index < maxRows; index += 1) {
      const row = dryRun ? rows.nth(index) : rows.first();
      const title = titleSelector
        ? await readText(row.locator(titleSelector).first(), `draft row ${index + 1}`)
        : `draft row ${index + 1}`;

      if (dryRun) {
        log.info(`[dry-run] Would archive: ${title}`);
        continue;
      }

      log.info(`Archiving: ${title}`);
      await row.locator(actionsMenuSelector).click();
      await page.locator(archiveActionSelector).click();

      if (confirmArchiveSelector) {
        await page.locator(confirmArchiveSelector).click();
      }

      await row.waitFor({ state: "detached", timeout: 5000 }).catch(() => undefined);
      await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => undefined);
    }
  }
};

function requireSelector(config: BotConfig, key: string): string {
  const value = config.selectors[key];
  if (!value) {
    throw new Error(`Missing selectors.${key} in config/bot.config.json`);
  }

  return value;
}

async function readText(locator: Locator, fallback: string): Promise<string> {
  const text = await locator.textContent().catch(() => undefined);
  return text?.trim() || fallback;
}
