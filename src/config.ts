import "dotenv/config";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export type BotConfig = {
  projectRoot: string;
  baseUrl: string;
  loginUrl: string;
  headless: boolean;
  slowMoMs: number;
  defaultTimeoutMs: number;
  storageStatePath: string;
  routes: Record<string, string>;
  selectors: Record<string, string>;
};

type FileConfig = {
  baseUrl?: string;
  loginUrl?: string;
  routes?: Record<string, string>;
  selectors?: Record<string, string>;
};

type ConfigOverrides = {
  headless?: boolean;
  slowMoMs?: number;
  defaultTimeoutMs?: number;
};

const projectRoot = path.resolve(__dirname, "..");

export function loadConfig(overrides: ConfigOverrides = {}): BotConfig {
  const configPath = resolveFromRoot(process.env.BOT_CONFIG ?? "config/bot.config.json");
  const fileConfig = readFileConfig(configPath);
  const baseUrl = normalizeBaseUrl(process.env.CMS_BASE_URL ?? fileConfig.baseUrl);
  const loginUrl = process.env.CMS_LOGIN_URL ?? fileConfig.loginUrl ?? baseUrl;

  return {
    projectRoot,
    baseUrl,
    loginUrl: absoluteUrl(baseUrl, loginUrl),
    headless: overrides.headless ?? readBooleanEnv("BOT_HEADLESS", true),
    slowMoMs: overrides.slowMoMs ?? readNumberEnv("BOT_SLOW_MO_MS", 0),
    defaultTimeoutMs: overrides.defaultTimeoutMs ?? readNumberEnv("BOT_TIMEOUT_MS", 15000),
    storageStatePath: resolveFromRoot(process.env.BOT_STORAGE_STATE ?? ".auth/cms-storage-state.json"),
    routes: fileConfig.routes ?? {},
    selectors: fileConfig.selectors ?? {}
  };
}

export function absoluteUrl(baseUrl: string, pathOrUrl: string): string {
  try {
    return new URL(pathOrUrl).toString();
  } catch {
    const base = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
    return new URL(pathOrUrl, base).toString();
  }
}

function readFileConfig(configPath: string): FileConfig {
  if (!existsSync(configPath)) {
    return {};
  }

  try {
    return JSON.parse(readFileSync(configPath, "utf8")) as FileConfig;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Could not read ${configPath}: ${message}`);
  }
}

function normalizeBaseUrl(rawBaseUrl: string | undefined): string {
  if (!rawBaseUrl) {
    throw new Error("Set CMS_BASE_URL in .env before running login or tasks.");
  }

  try {
    const url = new URL(rawBaseUrl);
    const pathname = url.pathname === "/" ? "" : url.pathname.replace(/\/$/, "");
    return `${url.origin}${pathname}`;
  } catch {
    throw new Error(`CMS_BASE_URL must be an absolute URL. Received: ${rawBaseUrl}`);
  }
}

function readBooleanEnv(name: string, fallback: boolean): boolean {
  const value = process.env[name];
  if (value === undefined) {
    return fallback;
  }

  return ["1", "true", "yes", "on"].includes(value.toLowerCase());
}

function readNumberEnv(name: string, fallback: number): number {
  const value = process.env[name];
  if (value === undefined || value.trim() === "") {
    return fallback;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new Error(`${name} must be a number. Received: ${value}`);
  }

  return parsed;
}

function resolveFromRoot(filePath: string): string {
  return path.isAbsolute(filePath) ? filePath : path.resolve(projectRoot, filePath);
}
