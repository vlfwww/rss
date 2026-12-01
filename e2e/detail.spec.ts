import { expect, test } from '@playwright/test';

test('opens and closes character details', async ({ page }) => {
  await page.route('https://rickandmortyapi.com/api/character/**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('/42')) {
      await route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({
          id: 42,
          name: 'Rick',
          status: 'Alive',
          species: 'Human',
          image: '',
          location: { name: 'Earth' },
        }),
      });
      return;
    }

    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        info: { pages: 1 },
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
  await page.getByRole('link', { name: 'View Rick' }).click();
  await expect(page).toHaveURL(/\/characters\/42\?page=1/u);
  await expect(page.getByRole('region', { name: 'Character detail' })).toContainText('Rick');

  await page.getByRole('link', { name: 'Close details' }).click();
  await expect(page).toHaveURL(/\/characters\?page=1/u);
  await expect(page.getByRole('region', { name: 'Character detail' })).toBeHidden();
});
