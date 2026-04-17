import { expect, test } from "@playwright/test";

test.describe("ChallengeForge smoke", () => {
  test("loads home and can generate a mock challenge", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("ChallengeForge")).toBeVisible();
    await page.getByRole("button", { name: "Generate Challenge" }).click();
    await expect(page.getByRole("article").first()).toBeVisible({ timeout: 30_000 });
  });
});
