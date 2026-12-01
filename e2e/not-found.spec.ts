import { expect, test } from '@playwright/test';

test('shows 404 for an unknown route', async ({ page }) => {
  await page.goto('/unknown-route');

  await expect(page.getByRole('heading', { name: /404 — page not found/iu })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Back to Character Catalog' })).toBeVisible();
});
