import { readFile } from "node:fs/promises";

import { expect, test, type Page } from "@playwright/test";
import { PDFDocument } from "pdf-lib";

import { labeledPdf, TINY_PNG } from "./pdf-file";

async function addPdf(page: Page, name: string, pages = 2): Promise<void> {
  await page.locator('input[type="file"]').setInputFiles({
    name,
    mimeType: "application/pdf",
    buffer: await labeledPdf(pages),
  });
}

async function expectSavedPdf(page: Page): Promise<void> {
  await expect(page.getByRole("region", { name: "Result" })).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download" }).click();
  const download = await downloadPromise;
  const filePath = await download.path();
  expect(filePath).toBeTruthy();
  const bytes = await readFile(filePath ?? "");
  const opened = await PDFDocument.load(bytes);
  expect(opened.getPageCount()).toBeGreaterThan(0);
}

test("merge produces one PDF", async ({ page }) => {
  await page.goto("/tools/merge");
  const buffer = await labeledPdf(1);
  await page.locator('input[type="file"]').setInputFiles([
    { name: "a.pdf", mimeType: "application/pdf", buffer },
    { name: "b.pdf", mimeType: "application/pdf", buffer },
  ]);
  await page.getByRole("button", { name: "Merge" }).click();
  await expectSavedPdf(page);
});

test("split produces a PDF", async ({ page }) => {
  await page.goto("/tools/split");
  await addPdf(page, "source.pdf");
  await page.getByRole("textbox", { name: "Page ranges" }).fill("1");
  await page.getByRole("button", { name: "Split" }).click();
  await expectSavedPdf(page);
});

test("rotate produces a PDF", async ({ page }) => {
  await page.goto("/tools/rotate");
  await addPdf(page, "source.pdf");
  await page.getByRole("button", { name: "Turn left" }).click();
  await expectSavedPdf(page);
});

test("delete pages produces a PDF", async ({ page }) => {
  await page.goto("/tools/delete-pages");
  await addPdf(page, "source.pdf");
  await page.getByLabel("Or type pages").fill("1");
  await page.getByRole("button", { name: "Delete pages" }).click();
  await expectSavedPdf(page);
});

test("page numbers produces a PDF", async ({ page }) => {
  await page.goto("/tools/page-numbers");
  await addPdf(page, "source.pdf");
  await page.getByRole("button", { name: "Add page numbers" }).click();
  await expectSavedPdf(page);
});

test("watermark produces a PDF", async ({ page }) => {
  await page.goto("/tools/watermark");
  await addPdf(page, "source.pdf");
  await page.getByRole("button", { name: "Add watermark" }).click();
  await expectSavedPdf(page);
});

test("remove metadata produces a PDF", async ({ page }) => {
  await page.goto("/tools/remove-metadata");
  await addPdf(page, "source.pdf");
  await page.getByRole("button", { name: "Remove metadata" }).click();
  await expectSavedPdf(page);
});

test("image to PDF produces a PDF", async ({ page }) => {
  await page.goto("/tools/image-to-pdf");
  await page.locator('input[type="file"]').setInputFiles({
    name: "dot.png",
    mimeType: "image/png",
    buffer: TINY_PNG,
  });
  await page.getByRole("button", { name: "Create PDF" }).click();
  await expectSavedPdf(page);
});

test("PDF to image produces a PNG", async ({ page }) => {
  await page.goto("/tools/pdf-to-image");
  await addPdf(page, "source.pdf", 1);
  await page.getByRole("button", { name: "Create images" }).click();
  await expect(page.getByRole("region", { name: "Result" })).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download" }).click();
  const download = await downloadPromise;
  const bytes = await readFile((await download.path()) ?? "");
  expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
});

test("PDF to text produces a text file", async ({ page }) => {
  await page.goto("/tools/pdf-to-text");
  await addPdf(page, "source.pdf", 1);
  await page.getByRole("button", { name: "Extract text" }).click();
  await expect(page.getByRole("region", { name: "Result" })).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download" }).click();
  const download = await downloadPromise;
  const text = await readFile((await download.path()) ?? "", "utf8");
  expect(text).toContain("Page 1");
});

test("compress produces a PDF", async ({ page }) => {
  await page.goto("/tools/compress");
  await addPdf(page, "source.pdf");
  await page.getByRole("button", { name: "Compress" }).click();
  await expectSavedPdf(page);
});

test("sign produces a PDF", async ({ page }) => {
  await page.goto("/tools/sign");
  await addPdf(page, "source.pdf", 1);
  await page.getByRole("button", { name: "Type" }).click();
  await page.getByRole("button", { name: "Use typed signature" }).click();
  await page.getByRole("button", { name: "Place signature" }).click();
  await expectSavedPdf(page);
});
