import { expect, test } from '@playwright/test';

test('searches characters and resets pagination', async ({ page }) => {
  await page.route('https://rickandmortyapi.com/api/character/**', async (route) => {
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        info: { pages: 2 },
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

  await page.goto('/characters?page=3');
  await page.getByRole('textbox', { name: 'Search characters' }).fill('rick');

  await expect(page).toHaveURL(/search=rick/u);
  await expect(page).toHaveURL(/page=1/u);
});
