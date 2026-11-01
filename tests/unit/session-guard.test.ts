import { hasDemoSession, requiresSession } from "@/server/session-guard";

describe("session guard", () => {
  it("asks a visitor to sign in before the dashboard or account", () => {
    expect(requiresSession("/dashboard", false)).toBe(true);
    expect(requiresSession("/account/repos", false)).toBe(true);
  });

  it("lets a signed-in visitor through", () => {
    expect(requiresSession("/dashboard", true)).toBe(false);
    expect(requiresSession("/account", true)).toBe(false);
  });

  it("does not guard tool pages", () => {
    expect(requiresSession("/tools/merge", false)).toBe(false);
  });

  it("accepts only the demo cookie value 1", () => {
    expect(hasDemoSession("1")).toBe(true);
    expect(hasDemoSession("0")).toBe(false);
    expect(hasDemoSession(undefined)).toBe(false);
  });
});
