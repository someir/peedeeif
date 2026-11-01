import { z } from "zod";

const modeSchema = z.enum(["demo", "live"]);

export type AppMode = z.infer<typeof modeSchema>;

export function getAppMode(
  env: Record<string, string | undefined> = process.env,
): AppMode {
  const nodeEnv = env.NODE_ENV;
  const fallback = nodeEnv === "production" ? "live" : "demo";
  const parsed = modeSchema.safeParse(env.PEEDEEIF_MODE ?? fallback);

  if (!parsed.success) {
    throw new Error("PEEDEEIF_MODE must be demo or live.");
  }

  if (parsed.data === "demo" && nodeEnv === "production") {
    throw new Error("Demo mode cannot run when NODE_ENV is production.");
  }

  return parsed.data;
}
