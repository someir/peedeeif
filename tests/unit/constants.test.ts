import { TOOLS } from "@/lib/constants";

describe("TOOLS", () => {
  it("lists twelve tools with unique ids and /tools/ hrefs", () => {
    expect(TOOLS).toHaveLength(12);

    const ids = TOOLS.map((tool) => tool.id);
    expect(new Set(ids).size).toBe(TOOLS.length);

    for (const tool of TOOLS) {
      expect(tool.href.startsWith("/tools/")).toBe(true);
      expect(tool.howItWorks).toHaveLength(3);
      expect(tool.faq).toHaveLength(3);
    }
  });
});
