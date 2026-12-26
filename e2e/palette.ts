import { expect, type Page } from '@playwright/test';

/** Opens the command palette. The shortcut only works once the page's scripts have started, so press until it answers. */
export async function openPalette(page: Page) {
  const palette = page.getByTestId('command-palette');
  await expect(async () => {
    if (!(await palette.isVisible())) await page.keyboard.press('Control+k');
    await expect(palette.getByRole('combobox')).toBeFocused({ timeout: 1000 });
  }).toPass();
  return palette;
}
