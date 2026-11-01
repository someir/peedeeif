import type { SessionProvider, SessionUser } from "@/server/providers/types";

export function liveSession(load: () => Promise<SessionUser | null>): SessionProvider {
  return { getUser: load };
}
