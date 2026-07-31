import { expect, test } from '@playwright/test';

async function openEditor(page: import('@playwright/test').Page) {
  await page.goto('/');
  await page.getByRole('button', { name: /正文编辑/ }).click();
  await expect(page.getByTestId('export-png-button')).toBeVisible();
  await expect(page.getByTestId('export-pdf-button')).toBeVisible();
}

test('PNG export triggers a real browser download', async ({ page }) => {
  await openEditor(page);

  const downloadPromise = page.waitForEvent('download');
  await page.getByTestId('export-png-button').click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toMatch(/\.png$/);
  const path = await download.path();
  expect(path).toBeTruthy();

  const fs = await import('node:fs/promises');
  const file = await fs.readFile(path!);
  expect(file.byteLength).toBeGreaterThan(50_000);
  expect(file.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
});

test('PDF export triggers a real browser download', async ({ page }) => {
  await openEditor(page);

  const downloadPromise = page.waitForEvent('download');
  await page.getByTestId('export-pdf-button').click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toMatch(/\.pdf$/);
  const path = await download.path();
  expect(path).toBeTruthy();

  const fs = await import('node:fs/promises');
  const file = await fs.readFile(path!);
  expect(file.byteLength).toBeGreaterThan(50_000);
  expect(file.subarray(0, 5).toString()).toBe('%PDF-');
});
