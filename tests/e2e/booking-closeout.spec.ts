import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { closeoutCustomer, closeoutPassword, closeoutProfessional } from './fixtures/booking-closeout';

async function signIn(page: Page, email: string) {
  const response = await page.request.post('/api/auth/login', {
    data: { email, password: closeoutPassword },
  });
  expect(response.ok()).toBe(true);
}

test('professional reports work and customer confirms it across two sessions', async ({ page: professional, browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 320, height: 720 },
  });
  const customer = await context.newPage();
  try {
    await signIn(professional, closeoutProfessional);
    await signIn(customer, closeoutCustomer);
    await professional.goto('/painel');
    await customer.goto('/meus-pedidos');
    const draft = customer.getByRole('link', { name: 'Abrir WhatsApp para combinar detalhes' });
    const waiting = 'Aguardando confirmação da conclusão';
    const report = professional.getByRole('button', { name: 'Informar que o serviço foi realizado' });
    const confirm = customer.getByRole('button', { name: 'Confirmar que o serviço foi realizado' });
    await expect(report).toHaveCount(0);
    await expect(draft).toHaveCount(0);
    await professional.getByRole('link', { name: 'Próxima página' }).click();
    await customer.getByRole('link', { name: 'Próxima página' }).click();
    await expect(professional).toHaveURL(/pagina=2/);
    await expect(customer).toHaveURL(/pagina=2/);
    await expect(draft).toBeVisible();
    await expect(confirm).toHaveCount(0);

    await report.focus();
    await expect(report).toBeFocused();
    await professional.keyboard.press('Enter');
    await expect(professional.getByText(waiting)).toBeVisible();

    await customer.reload();
    await customer.getByRole('button', { name: 'Confirmados (1)' }).click();
    await expect(customer.getByText(waiting)).toBeVisible();
    await expect(draft).toBeVisible();
    await expect(confirm).toBeVisible();
    expect(await customer.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    expect(
      (await new AxeBuilder({ page: customer }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations,
    ).toEqual([]);

    await confirm.focus();
    await expect(confirm).toBeFocused();
    await customer.keyboard.press('Enter');
    await expect(customer.getByRole('status').filter({ hasText: 'Serviço concluído.' })).toBeVisible();

    await customer.reload();
    await customer.getByRole('button', { name: 'Encerrados (1)' }).click();
    await expect(customer.getByText('Concluído', { exact: true })).toBeVisible();
    await expect(draft).toHaveCount(0);
    await professional.reload();
    await expect(professional.getByText('Concluído', { exact: true })).toBeVisible();
    await expect(report).toHaveCount(0);
  } finally {
    await context.close();
  }
});
