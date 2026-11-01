// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { FileDropzone, messageForRejection } from "@/components/tools/file-dropzone";
import { FILE_TOO_LARGE_MESSAGE, NOT_A_PDF_MESSAGE } from "@/lib/files/limits";

describe("FileDropzone limits", () => {
  it("names the size and type errors", () => {
    expect(messageForRejection("file-too-large", "pdf")).toBe(FILE_TOO_LARGE_MESSAGE);
    expect(messageForRejection("file-invalid-type", "pdf")).toBe(NOT_A_PDF_MESSAGE);
  });

  it("shows an alert when a PDF is over 50 MB", async () => {
    const user = userEvent.setup();
    render(<FileDropzone accept="pdf" multiple={false} onFiles={() => {}} />);
    const input = document.querySelector("input[type='file']");
    if (!(input instanceof HTMLInputElement)) {
      throw new Error("The drop zone has no file input.");
    }
    const file = new File([new Uint8Array([1])], "big.pdf", { type: "application/pdf" });
    Object.defineProperty(file, "size", { value: 51 * 1024 * 1024 });
    await user.upload(input, file);
    expect(screen.getByRole("alert").textContent).toBe(FILE_TOO_LARGE_MESSAGE);
  });
});
