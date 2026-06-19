import type { Page } from "playwright";
import type { BotConfig } from "./config";
import type { Logger } from "./logger";

export type TaskContext = {
  page: Page;
  config: BotConfig;
  dryRun: boolean;
  limit?: number;
  log: Logger;
};

export type BotTask = {
  name: string;
  description: string;
  run: (context: TaskContext) => Promise<void>;
};
