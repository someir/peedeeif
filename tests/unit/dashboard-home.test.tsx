/**
 * @vitest-environment jsdom
 */
import { render } from "@testing-library/react";

import { DashboardHome } from "@/components/dashboard/dashboard-home";

describe("DashboardHome", () => {
  it("shows an empty state when nothing is saved", () => {
    const view = render(<DashboardHome documents={[]} history={[]} />);
    expect(view.container.textContent).toContain("No saved documents yet.");
    expect(view.container.textContent).toContain("No activity yet.");
  });

  it("lists a saved document", () => {
    const view = render(
      <DashboardHome
        documents={[
          {
            id: "11111111-1111-4111-8111-111111111111",
            userId: "demo-user",
            name: "notes.pdf",
            size: 3,
            checksum: "abc",
            storagePath: "demo-user/notes.pdf",
            createdAt: "2026-11-01T00:00:00.000Z",
          },
        ]}
        history={[]}
      />,
    );
    expect(view.container.textContent).toContain("notes.pdf");
  });
});
