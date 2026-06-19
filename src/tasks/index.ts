import type { BotTask } from "../taskTypes";
import { archiveDraftsFromListTask } from "./archiveDraftsFromList";
import { verifyAccessTask } from "./verifyAccess";

const tasks = [verifyAccessTask, archiveDraftsFromListTask];

export function listTasks(): BotTask[] {
  return tasks;
}

export function getTask(name: string): BotTask | undefined {
  return tasks.find((task) => task.name === name);
}
