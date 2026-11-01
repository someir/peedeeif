import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

describe("SQL row level security", () => {
  const dir = path.join(process.cwd(), "supabase", "migrations");
  const sql = readdirSync(dir)
    .filter((name) => name.endsWith(".sql"))
    .map((name) => readFileSync(path.join(dir, name), "utf8"))
    .join("\n");
  const lowered = sql.toLowerCase();

  it("enables RLS on every created table", () => {
    const tables = [...sql.matchAll(/create table (public\.[a-z_]+)/gi)].map((match) => match[1] ?? "");
    expect(tables.length).toBeGreaterThan(0);
    for (const table of tables) {
      expect(lowered).toContain(`alter table ${table.toLowerCase()} enable row level security`);
    }
  });

  it("references auth.uid or the service role in every policy", () => {
    const policies = [...sql.matchAll(/create policy [\s\S]*?;/gi)].map((match) => match[0] ?? "");
    expect(policies.length).toBeGreaterThan(0);
    for (const policy of policies) {
      const text = policy.toLowerCase();
      expect(text.includes("auth.uid()") || text.includes("service_role")).toBe(true);
    }
  });

  it("defines a cleanup for files older than 24 hours", () => {
    expect(lowered).toContain("cleanup_temp_files");
    expect(lowered).toContain("interval '24 hours'");
  });
});
