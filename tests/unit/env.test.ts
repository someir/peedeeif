import { getPublicEnv, getServerEnv } from "@/lib/env";

const ENV_KEYS = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "NEXT_PUBLIC_SITE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "GITHUB_APP_ID",
  "GITHUB_APP_CLIENT_ID",
  "GITHUB_APP_CLIENT_SECRET",
  "GITHUB_APP_PRIVATE_KEY",
  "TOKEN_ENCRYPTION_KEY",
] as const;

const snapshot = new Map<string, string | undefined>(
  ENV_KEYS.map((key) => [key, process.env[key]]),
);

function clearEnv(): void {
  for (const key of ENV_KEYS) {
    delete process.env[key];
  }
}

function setEnv(values: Record<(typeof ENV_KEYS)[number], string>): void {
  clearEnv();

  for (const [key, value] of Object.entries(values)) {
    process.env[key] = value;
  }
}

afterEach(() => {
  for (const key of ENV_KEYS) {
    const value = snapshot.get(key);

    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
});

describe("env", () => {
  it("parses public and server variables when they are valid", () => {
    setEnv({
      NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
      NEXT_PUBLIC_SITE_URL: "http://localhost:3100",
      SUPABASE_SERVICE_ROLE_KEY: "service-role-key",
      GITHUB_APP_ID: "12345",
      GITHUB_APP_CLIENT_ID: "client-id",
      GITHUB_APP_CLIENT_SECRET: "client-secret",
      GITHUB_APP_PRIVATE_KEY: "private-key",
      TOKEN_ENCRYPTION_KEY: "12345678901234567890123456789012",
    });

    expect(getPublicEnv()).toEqual({
      NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
      NEXT_PUBLIC_SITE_URL: "http://localhost:3100",
    });

    expect(getServerEnv()).toEqual({
      SUPABASE_SERVICE_ROLE_KEY: "service-role-key",
      GITHUB_APP_ID: "12345",
      GITHUB_APP_CLIENT_ID: "client-id",
      GITHUB_APP_CLIENT_SECRET: "client-secret",
      GITHUB_APP_PRIVATE_KEY: "private-key",
      TOKEN_ENCRYPTION_KEY: "12345678901234567890123456789012",
    });
  });

  it("names the variables that are missing", () => {
    clearEnv();

    expect(() => getPublicEnv()).toThrow(
      /NEXT_PUBLIC_SUPABASE_URL[\s\S]*NEXT_PUBLIC_SUPABASE_ANON_KEY[\s\S]*NEXT_PUBLIC_SITE_URL/,
    );
    expect(() => getServerEnv()).toThrow(
      /SUPABASE_SERVICE_ROLE_KEY[\s\S]*TOKEN_ENCRYPTION_KEY/,
    );
  });
});
