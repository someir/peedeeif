import { expect, test } from "@playwright/test";

import { labeledPdf } from "./pdf-file";

test("login, save, delete, commit, pull and versions", async ({ page }) => {
  test.setTimeout(180_000);
  page.on("dialog", (dialog) => {
    void dialog.accept();
  });
  await expect(async () => {
    await page.goto("/login");
    await page.getByRole("button", { name: "Continue as demo user" }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 8_000 });
  }).toPass();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await page.evaluate(() => fetch("/api/account/data", { method: "DELETE" }));

  await page.goto("/account");
  await page.getByLabel("New repository").fill("notes");
  await page.getByRole("button", { name: "Connect" }).click();
  await expect(page.getByRole("heading", { name: "Account" })).toBeVisible();

  const buffer = await labeledPdf(1);
  const files = [
    { name: "a.pdf", mimeType: "application/pdf" as const, buffer },
    { name: "b.pdf", mimeType: "application/pdf" as const, buffer },
  ];
  await expect(async () => {
    await page.goto("/tools/merge");
    await page.locator('input[type="file"]').setInputFiles(files);
    await expect(page.getByRole("button", { name: "Merge" })).toBeEnabled({ timeout: 8_000 });
  }).toPass({ timeout: 30_000 });
  await page.getByRole("button", { name: "Merge" }).click();
  await expect(page.getByRole("region", { name: "Result" })).toBeVisible();
  await page.getByRole("button", { name: "Save to my account" }).click();
  await expect(page.getByText("Saved to your account.")).toBeVisible();

  await expect(async () => {
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible({ timeout: 5_000 });
    await expect(page.getByRole("button", { name: "Delete" })).toHaveCount(1, { timeout: 5_000 });
  }).toPass({ timeout: 40_000 });
  const deleteButtons = page.getByRole("button", { name: "Delete" });
  const deleted = page.waitForResponse(
    (response) => response.url().includes("/api/documents") && response.request().method() === "DELETE",
  );
  await deleteButtons.first().click();
  expect((await deleted).status()).toBe(200);
  await page.reload();
  await expect(page.getByText("No saved documents yet.")).toBeVisible();

  await expect(async () => {
    await page.goto("/tools/merge");
    await page.locator('input[type="file"]').setInputFiles(files);
    await expect(page.getByRole("button", { name: "Merge" })).toBeEnabled({ timeout: 8_000 });
  }).toPass({ timeout: 30_000 });
  await page.getByRole("button", { name: "Merge" }).click();
  await page.getByRole("button", { name: "Commit to GitHub" }).click();
  const fileName = `note-${Date.now()}.pdf`;
  await page.getByLabel("Repository").fill("notes");
  await page.getByLabel("File name").fill(fileName);
  const pending = page.waitForResponse((response) => response.url().includes("/api/github/commit"));
  await page.getByRole("button", { name: "Commit", exact: true }).click();
  const response = await pending;
  expect(response.status(), await response.text()).toBe(200);
  await expect(page.getByText(/[0-9a-f]{40}/)).toBeVisible();

  await page.goto("/account");
  const repo = page.locator("select");
  await repo.selectOption("");
  await repo.selectOption("notes");
  await page.getByRole("button", { name: fileName }).click();
  await expect(page.getByRole("link", { name: "Download" })).toBeVisible();
  await page.getByRole("button", { name: "Use this version" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await expect(page.locator(".font-mono").first()).toBeVisible();
});
