import { expect, type Page } from '@playwright/test';

/** The font files Chrome really drew each element with, not the CSS list. System fallbacks are reported as such. */
export async function renderedFonts(page: Page, selector: string) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
  const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector });
  expect(nodeIds.length, selector).toBeGreaterThan(0);
  const names = new Set<string>();
  for (const nodeId of nodeIds) {
    const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
    fonts.forEach((f) => names.add(f.isCustomFont ? f.familyName : `system: ${f.familyName}`));
  }
  await cdp.detach();
  return [...names].sort();
}

/** Elements with Arabic text of their own whose letter-spacing would pull the letters apart in Safari. */
export function spacedArabic(page: Page) {
  return page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const spaced: string[] = [];
    while (walker.nextNode()) {
      const text = walker.currentNode.textContent ?? '';
      if (!/[\u0621-\u064a]/.test(text) || walker.currentNode.parentElement!.closest('script, style')) continue;
      const { letterSpacing } = getComputedStyle(walker.currentNode.parentElement!);
      if (letterSpacing !== 'normal' && parseFloat(letterSpacing) !== 0) spaced.push(`${letterSpacing}: ${text.trim()}`);
    }
    return spaced;
  });
}
