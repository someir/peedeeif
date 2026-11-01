import { siteOrigin } from "@/lib/site-origin";

describe("siteOrigin", () => {
  const previous = process.env.NEXT_PUBLIC_SITE_URL;

  afterEach(() => {
    if (previous === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = previous;
    }
  });

  it("uses a public site url and drops a trailing slash", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://example.com/";
    expect(siteOrigin()).toBe("https://example.com");
  });

  it("falls back when the variable is unset", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    expect(siteOrigin()).toBe("http://localhost:3100");
  });

  it("falls back when the value is not an http url", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "not a url";
    expect(siteOrigin()).toBe("http://localhost:3100");
  });
});
