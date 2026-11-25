import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('customer can sort professionals, save a favorite, and remove it later', async ({ page }) => {
  const uniqueId = Date.now();

  await page.goto('/entrar');
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await page.getByLabel('Nome completo').fill(`Ana Favoritos ${uniqueId}`);
  await page.getByLabel('E-mail').fill(`ana.favoritos.${uniqueId}@umamao.test`);
  await page.getByLabel('Senha').fill('senhaSegura123');
  await page.getByRole('button', { name: 'Criar conta e continuar' }).click();

  await page.goto('/profissionais');
  await page.getByLabel('Ordenar por').selectOption('name');
  await page.getByRole('button', { name: 'Aplicar filtros' }).click();
  await expect(page).toHaveURL(/\/profissionais\?sort=name/);
  const firstProfessional = page.locator('section[aria-label="Lista de profissionais"] article').first();
  await expect(firstProfessional.getByRole('heading', { level: 2 })).toHaveText('Carla Nogueira');
  await firstProfessional.getByRole('button', { name: 'Salvar nos favoritos' }).click();
  await expect(
    firstProfessional.getByRole('button', { name: 'Remover dos favoritos' }),
  ).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('link', { name: 'Favoritos' }).click();
  await expect(page).toHaveURL(/\/favoritos/);
  await expect(page.getByRole('heading', { name: 'Meus favoritos' })).toBeVisible();
  await expect(page.getByText('Carla Nogueira')).toBeVisible();
  await expect(page.getByText('Demonstração')).toBeVisible();
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze())
      .violations,
  ).toEqual([]);

  await page.getByRole('button', { name: 'Remover dos favoritos' }).click();
  await expect(page.getByText(/Você ainda não salvou profissionais/i)).toBeVisible();
});
