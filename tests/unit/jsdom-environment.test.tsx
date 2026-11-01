// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";

function Probe() {
  return <p>Processed on your device</p>;
}

describe("jsdom component tests", () => {
  it("renders a component in jsdom", () => {
    render(<Probe />);
    expect(screen.getByText("Processed on your device").textContent).toBe(
      "Processed on your device",
    );
  });
});
