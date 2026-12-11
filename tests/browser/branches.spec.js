import { expect, test } from "@playwright/test";

test("branch catalog follows a deep link, filters evidence, and restores context on back", async ({ page }) => {
  await page.goto("/branches.html?branch=spatial");
  const detail = page.locator("#branch-detail");
  await expect(detail.getByRole("heading", { name: "Spatial formation & echo geometry" })).toBeVisible();
  await expect(detail.getByRole("link", { name: "Adjust receiver geometry in Oculus" }))
    .toHaveAttribute("href", "/labs.html#arbor-oculus");
  await page.getByLabel("Theme", { exact: true }).selectOption("harmonics");
  await page.getByLabel("Evidence type", { exact: true }).selectOption("synthesized");
  await page.getByRole("searchbox", { name: "Search branches" }).fill("π–111");
  await expect(page.getByRole("status")).toHaveText("1 branch shown");
  await expect(detail.getByRole("heading", { name: "π–111 & the difference lattice" })).toBeVisible();
  await expect(detail.getByRole("link", { name: "Explore the difference lattice" }))
    .toHaveAttribute("href", "/labs.html#difference-explorer");

  await detail.getByRole("link", { name: "Genesis & proportional triads" }).click();
  await expect(page).toHaveURL(/branch=genesis#branch-detail$/);
  await expect(detail.getByRole("heading", { name: "Genesis & proportional triads" })).toBeFocused();
  await page.goBack();
  await expect(page.getByRole("searchbox")).toHaveValue("π–111");
  await expect(detail.getByRole("heading", { name: "π–111 & the difference lattice" })).toBeVisible();

  await page.getByRole("searchbox").fill("xyzzy");
  await expect(page.getByRole("status")).toContainText("No branches match");
  await expect(detail).toBeHidden();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByRole("status")).toHaveText("16 branches shown");
  await expect(page.getByRole("searchbox")).toBeFocused();
  const jump = page.getByRole("link", { name: "Jump to selected branch" });
  if (await jump.isVisible()) {
    await jump.click();
    await expect(detail.getByRole("heading", { level: 3 })).toBeFocused();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => window.innerWidth));
});
