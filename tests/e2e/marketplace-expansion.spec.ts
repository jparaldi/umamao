import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('professional edits profile, handles a custom request, and receives an in-app notification', async ({
  page,
}) => {
  const suffix = Date.now();
  const professionalEmail = `pro.expansion.${suffix}@umamao.test`;
  const customerEmail = `cliente.expansion.${suffix}@umamao.test`;
  const originalName = `Marina Lima ${suffix}`;
  const updatedName = `Marina Lima Atualizada ${suffix}`;

  await page.goto('/entrar?role=professional');
  await page.getByLabel('Nome completo').fill(originalName);
  await page.getByLabel('E-mail').fill(professionalEmail);
  await page.getByLabel('Senha').fill('senhaSegura123');
  await page.getByLabel('Região de atendimento (bairro ou cidade)').fill('Vila Madalena, São Paulo');
  await page.getByLabel('WhatsApp com DDD').fill('(11) 98765-4321');
  await page.getByLabel('Apresentação do seu trabalho').fill('Limpeza residencial cuidadosa e detalhada.');
  await page.getByLabel('Faxina e limpeza residencial').check();
  await page.getByRole('button', { name: 'Criar conta e continuar' }).click();
  await expect(page).toHaveURL(/\/painel/);

  await page.getByLabel('Nome completo').fill(updatedName);
  await page.getByLabel('Região de atendimento').fill('Pinheiros, São Paulo');
  await page.getByLabel('Apresentação do seu trabalho').fill('Limpeza residencial, organização e cuidado com os detalhes.');
  await page.getByRole('button', { name: 'Salvar perfil' }).click();
  await expect(page.getByText('Perfil atualizado com sucesso.')).toBeVisible();

  await page.getByRole('button', { name: 'Sair' }).click();
  await page.goto('/entrar');
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await page.getByLabel('Nome completo').fill(`Ana Cliente ${suffix}`);
  await page.getByLabel('E-mail').fill(customerEmail);
  await page.getByLabel('Senha').fill('senhaCliente123');
  await page.getByRole('button', { name: 'Criar conta e continuar' }).click();
  await expect(page).toHaveURL(/\/meus-pedidos/);

  await page.goto('/profissionais?category=cleaning&location=Pinheiros');
  await expect(page.getByText(updatedName)).toBeVisible();
  await page.locator('article', { hasText: updatedName }).getByRole('link', { name: 'Ver perfil e horários' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(updatedName);
  await expect(page.getByText('98765')).toHaveCount(0);
  await page.getByLabel('Resumo do serviço').fill('Organização de armário');
  await page.getByLabel('Descreva o que precisa').fill('Preciso de ajuda para organizar um armário e separar roupas.');
  await page.getByRole('button', { name: 'Enviar pedido personalizado' }).click();
  await expect(page.getByText('Pedido personalizado enviado. Aguarde a resposta do profissional.')).toBeVisible();
  await page.getByRole('link', { name: 'Acompanhar em Meus pedidos' }).click();
  await expect(page.getByRole('heading', { name: 'Pedidos personalizados' })).toBeVisible();
  await expect(page.getByText('Pendente', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Sair' }).click();
  await page.goto('/entrar');
  await page.getByLabel('E-mail').fill(professionalEmail);
  await page.getByLabel('Senha').fill('senhaSegura123');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL(/\/painel/);

  await page.locator('summary').filter({ hasText: 'Notificações' }).click();
  await expect(page.getByText('Novo pedido personalizado')).toBeVisible();
  await page.getByRole('button', { name: 'Marcar como lida' }).click();
  await expect(page.locator('summary').filter({ hasText: 'Notificações' })).toHaveText('Notificações');
  await page.getByRole('button', { name: 'Aceitar' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Pedido personalizado aceito.' })).toBeVisible();

  // Audit the saved state after a full page load to avoid racing the background refresh.
  await page.reload();
  const acceptedRequest = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: 'Organização de armário', exact: true }),
  });
  await expect(acceptedRequest.getByText('Aceito', { exact: true })).toBeVisible();
  await expect(page).toHaveTitle(/Umamao/);
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze())
      .violations,
  ).toEqual([]);

  await page.getByRole('button', { name: 'Sair' }).click();
  await page.goto('/entrar');
  await page.getByLabel('E-mail').fill(customerEmail);
  await page.getByLabel('Senha').fill('senhaCliente123');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByRole('heading', { name: 'Pedidos personalizados' }).waitFor();
  await expect(page.getByText('Aceito', { exact: true })).toBeVisible();
});
