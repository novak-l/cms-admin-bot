import { existsSync } from "node:fs";
import { launchBot } from "./browser";
import { loadConfig } from "./config";
import { createLogger } from "./logger";
import { saveLoginSession } from "./session";
import { getTask, listTasks } from "./tasks";

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const command = args[0] ?? "help";
  const verbose = hasFlag(args, "--verbose");
  const log = createLogger(verbose);

  if (command === "help" || hasFlag(args, "--help")) {
    printHelp();
    return;
  }

  if (command === "list") {
    for (const task of listTasks()) {
      console.log(`${task.name} - ${task.description}`);
    }
    return;
  }

  if (command === "login") {
    const config = loadConfig({ headless: false });
    await saveLoginSession(config, log);
    return;
  }

  if (command === "run") {
    const taskName = args.find((arg, index) => index > 0 && !arg.startsWith("--"));
    if (!taskName) {
      throw new Error("Choose a task name. Run `npm run list` to see available tasks.");
    }

    const task = getTask(taskName);
    if (!task) {
      throw new Error(`Unknown task "${taskName}". Run ` + "`npm run list` to see available tasks.");
    }

    const config = loadConfig({
      headless: hasFlag(args, "--headed") ? false : undefined,
      slowMoMs: readNumberFlag(args, "--slow-mo"),
      defaultTimeoutMs: readNumberFlag(args, "--timeout")
    });
    const dryRun = !hasFlag(args, "--commit");
    const limit = readNumberFlag(args, "--limit");

    if (!existsSync(config.storageStatePath)) {
      log.warn(`No saved session found at ${config.storageStatePath}. Run \`npm run login\` first.`);
    }

    if (dryRun) {
      log.info("Running in dry-run mode. Add --commit to allow real CMS changes.");
    }

    const { browser, page } = await launchBot(config);
    try {
      await task.run({ page, config, dryRun, limit, log });
    } finally {
      await browser.close();
    }
    return;
  }

  throw new Error(`Unknown command "${command}". Run ` + "`npm run bot -- --help`.");
}

function hasFlag(args: string[], flag: string): boolean {
  return args.includes(flag);
}

function readNumberFlag(args: string[], flag: string): number | undefined {
  const index = args.indexOf(flag);
  if (index === -1) {
    return undefined;
  }

  const value = args[index + 1];
  const parsed = Number(value);
  if (!value || !Number.isFinite(parsed)) {
    throw new Error(`${flag} expects a number.`);
  }

  return parsed;
}

function printHelp(): void {
  console.log(`CMS Admin Bot

Commands:
  npm run list
  npm run login
  npm run task -- <task-name> [--commit] [--headed] [--limit 5]

Examples:
  npm run task -- verify-access
  npm run task -- archive-drafts-from-list --limit 3
  npm run task -- archive-drafts-from-list --commit --limit 3
`);
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});
