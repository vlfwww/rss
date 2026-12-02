import { expect, test } from '@playwright/test';

test('paginates the character catalog', async ({ page }) => {
  await page.route('https://rickandmortyapi.com/api/character/**', async (route) => {
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        info: { pages: 3 },
        results: [
          {
            id: 42,
            name: 'Rick',
            status: 'Alive',
            species: 'Human',
            image: '',
            location: { name: 'Earth' },
          },
        ],
      }),
    });
  });

  await page.goto('/characters?page=1');
  await expect(page.getByRole('heading', { name: /character catalog/iu })).toBeVisible();
  await expect(page.getByText(/page 1 of 3/iu)).toBeVisible();

  await page.getByRole('button', { name: 'Next' }).click();

  await expect(page).toHaveURL(/page=2/u);
  await expect(page.getByText(/page 2 of 3/iu)).toBeVisible();
});
