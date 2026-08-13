type RawEnv = Record<string, string | boolean | undefined>;

const env: RawEnv = {
  ...((globalThis as { process?: { env?: RawEnv } }).process?.env ?? {}),
  ...((import.meta.env ?? {}) as RawEnv),
};

function str(key: string, fallback: string): string {
  const value = env[key];
  return typeof value === "string" && value.length > 0 ? value : fallback;
}

function bool(key: string, fallback: boolean): boolean {
  const value = env[key];
  if (value === undefined) return fallback;
  return value === true || value === "true" || value === "1";
}

function num(key: string, fallback: number): number {
  const parsed = Number(env[key]);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const config = {
  apiUrl: str("VITE_API_URL", "/api").replace(/\/$/, ""),

  enableMocks: bool("VITE_ENABLE_MOCKS", true),

  mockLatency: num("VITE_MOCK_LATENCY", 350),

  authMode: str("VITE_AUTH_MODE", "token") as "token" | "sanctum",

  publicSiteUrl: str("VITE_PUBLIC_SITE_URL", "http://localhost:5175"),
} as const;

export const isMockMode = config.enableMocks;
