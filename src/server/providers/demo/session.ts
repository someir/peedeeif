import type { SessionProvider, SessionUser } from "@/server/providers/types";

export const DEMO_USER: SessionUser = { id: "demo-user", name: "Demo user" };

export function demoSession(): SessionProvider {
  return {
    async getUser() {
      return DEMO_USER;
    },
  };
}
