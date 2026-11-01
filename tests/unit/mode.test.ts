import { getAppMode } from "@/lib/mode";

describe("getAppMode", () => {
  it("uses demo outside production when the variable is unset", () => {
    expect(getAppMode({ NODE_ENV: "development" })).toBe("demo");
  });

  it("uses live in production when the variable is unset", () => {
    expect(getAppMode({ NODE_ENV: "production" })).toBe("live");
  });

  it("refuses demo when NODE_ENV is production", () => {
    expect(() =>
      getAppMode({ NODE_ENV: "production", PEEDEEIF_MODE: "demo" }),
    ).toThrow(/production/);
  });

  it("refuses a value that is not demo or live", () => {
    expect(() => getAppMode({ NODE_ENV: "test", PEEDEEIF_MODE: "staging" })).toThrow(
      /demo or live/,
    );
  });
});
