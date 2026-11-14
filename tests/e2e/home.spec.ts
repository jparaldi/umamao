import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const width of [320, 390, 768, 1440]) {
  test(`home layout and original assets at ${width}px`, async ({ page }, testInfo) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({ width, height: width === 1440 ? 980 : 950 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Precisou de uma mão?');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const expected = width < 768
      ? { logo: [22, 29.04], cleaning: [18, 22], electrical: [18, 16], repairs: [20, 21], gardening: [20, 20] }
      : { logo: [27, 35.64], cleaning: [21, 26], electrical: [21, 19], repairs: [24, 25], gardening: [24, 24] };
    for (const [name, [w, h]] of Object.entries(expected)) {
      const img = page.locator(`picture img[src*="/${name}-"]`);
      await expect(img).toBeVisible();
      const size = await img.evaluate((element: HTMLImageElement) => ({ loaded: element.complete && element.naturalWidth > 0, src: element.currentSrc, width: element.getBoundingClientRect().width, height: element.getBoundingClientRect().height }));
      expect(size.loaded).toBe(true);
      expect(size.src).toContain(`${name}-${width < 768 ? 'mobile' : 'desktop'}.svg`);
      expect(size.width).toBeCloseTo(w, 0);
      expect(size.height).toBeCloseTo(h, 0);
    }
    const papaya = page.locator('img[src="/figma/papaya.svg"]');
    if (width >= 768) {
      await expect(papaya).toBeVisible();
      const bounds = await papaya.boundingBox();
      expect(bounds?.width).toBeCloseTo(145, 0);
      expect(bounds?.height).toBeCloseTo(191.4, 0);
    } else await expect(papaya).toBeHidden();
    expect(errors).toEqual([]);
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
    await page.screenshot({ path: testInfo.outputPath(`home-${width}.png`), fullPage: true });
  });
}

test('keyboard selection, validation, native modal containment and return focus', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Pular para o conteúdo' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  const category = page.getByRole('combobox', { name: 'Tipo' });
  const location = page.getByRole('textbox', { name: 'Local' });
  const submit = page.getByRole('button', { name: 'Buscar profissionais' });
  await submit.click();
  await expect(category).toBeFocused();
  await category.selectOption('cleaning');
  await location.fill('   ');
  await submit.click();
  await expect(location).toBeFocused();
  await location.fill('Belo Horizonte');
  await submit.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Busca em preparação' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('Faxina e limpeza residencial em Belo Horizonte');
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.querySelector('dialog')?.contains(document.activeElement) || document.activeElement === document.body)).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(submit).toBeFocused();
  await expect(location).toHaveValue('Belo Horizonte');
  await submit.click();
  await page.getByRole('button', { name: 'Voltar ao início' }).click();
  await expect(submit).toBeFocused();
});

test('mobile account access, dialog accessibility and text enlargement', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 950 });
  await page.goto('/');
  const enter = page.getByRole('button', { name: 'Entrar', exact: true });
  await enter.click();
  await page.getByRole('button', { name: 'Conhecer a área profissional' }).click();
  await expect(page.getByRole('dialog')).toContainText('publique seus serviços');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(enter).toBeFocused();
  // Exercise text-only enlargement independently of viewport reflow.
  await page.evaluate(() => {
    const elements = [...document.querySelectorAll<HTMLElement>('h1, h2, p, button, label > span, input, select, a > span')];
    const sizes = elements.map(element => parseFloat(getComputedStyle(element).fontSize));
    elements.forEach((element, index) => { element.style.fontSize = `${sizes[index] * 2}px`; element.style.lineHeight = '1.4'; });
  });
  const overflowing = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('body *')].filter(el => el.getBoundingClientRect().right > innerWidth && getComputedStyle(el).display !== 'none').map(el => ({ tag: el.tagName, text: el.textContent?.slice(0, 50), right: el.getBoundingClientRect().right })));
  expect(overflowing).toEqual([]);
});
