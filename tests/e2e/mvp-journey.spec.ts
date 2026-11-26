import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('end-to-end MVP journey: discovery -> pending request -> professional acceptance -> WhatsApp handoff + refusal', async ({
  page,
}) => {
  const uniqueId = Date.now();
  const proEmail = `pro.${uniqueId}@umamao.test`;
  const customerEmail = `cliente.${uniqueId}@umamao.test`;
  const proName = `Marina Eletricista ${uniqueId}`;
  const customerName = `João Cliente ${uniqueId}`;

  // 1. Register a new professional and publish two future slots
  await page.goto('/entrar?role=professional');
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze())
      .violations,
  ).toEqual([]);

  await page.getByLabel('Nome completo').fill(proName);
  await page.getByLabel('E-mail').fill(proEmail);
  await page.getByLabel('Senha').fill('senhaSegura123');
  await page.getByLabel('Região de atendimento (bairro ou cidade)').fill('Vila Madalena, São Paulo');
  await page.getByLabel('WhatsApp com DDD').fill('(11) 98765-4321');
  await page
    .getByLabel('Apresentação do seu trabalho')
    .fill('Serviços elétricos residenciais com atendimento pontual.');
  await page.getByLabel('Serviços elétricos').check();
  await page.getByRole('button', { name: 'Criar conta e continuar' }).click();

  await expect(page).toHaveURL(/\/painel/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Painel profissional');

  // Publish two future slots (year 2027 so always in the future)
  await page.getByLabel('Data').fill('2027-03-10');
  await page.getByLabel('Início (Brasília)').fill('09:00');
  await page.getByLabel('Término (Brasília)').fill('11:00');
  await page.getByRole('button', { name: 'Publicar horário' }).click();
  await expect(page.getByText('Horário publicado com sucesso.')).toBeVisible();
  await expect(
    page.locator('article').filter({ hasText: 'Horários livres' }).getByText('1', { exact: true }),
  ).toBeVisible();

  await page.getByLabel('Data').fill('2027-03-11');
  await page.getByLabel('Início (Brasília)').fill('14:00');
  await page.getByLabel('Término (Brasília)').fill('16:00');
  await page.getByRole('button', { name: 'Publicar horário' }).click();
  await expect(page.getByText('11/03/2027 14:00')).toBeVisible();
  await expect(
    page.locator('article').filter({ hasText: 'Horários livres' }).getByText('2', { exact: true }),
  ).toBeVisible();

  // Log out professional
  await page.getByRole('button', { name: 'Sair' }).click();
  await expect(page).toHaveURL(/\/$/);

  // 2. Discover the professional from Home -> /profissionais
  await page.getByRole('combobox', { name: 'Tipo' }).selectOption('electrical');
  await page.getByRole('textbox', { name: 'Local' }).fill('Vila Madalena');
  await page.getByRole('button', { name: 'Buscar profissionais' }).click();

  await expect(page).toHaveURL(/\/profissionais\?category=electrical&location=Vila\+Madalena/);
  await expect(page.getByText(proName)).toBeVisible();
  // Privacy: phone number must never appear publicly
  await expect(page.getByText('98765')).toHaveCount(0);
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze())
      .violations,
  ).toEqual([]);

  // Open public profile for this test's professional
  await page
    .locator('article', { hasText: proName })
    .getByRole('link', { name: 'Ver perfil e horários' })
    .click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(proName);
  await expect(page.getByText('98765')).toHaveCount(0);
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze())
      .violations,
  ).toEqual([]);

  // 3. Sign up as customer via return-URL link
  await page.getByRole('link', { name: 'Entrar para solicitar horário' }).click();
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await page.getByLabel('Nome completo').fill(customerName);
  await page.getByLabel('E-mail').fill(customerEmail);
  await page.getByLabel('Senha').fill('senhaCliente123');
  await page.getByRole('button', { name: 'Criar conta e continuar' }).click();

  // Returned to profile; submit two booking requests (one to accept, one to refuse)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(proName);
  await page.getByLabel('Serviço desejado').selectOption('electrical');
  await page.getByLabel('Observações (opcional)').fill('Instalar luminária na sala');
  await page.getByRole('button', { name: 'Solicitar agendamento' }).click();
  await expect(page.getByText(/Solicitação enviada como/i)).toBeVisible();

  // Request second slot as well
  await page.reload();
  await page.getByLabel('Serviço desejado').selectOption('electrical');
  await page.getByRole('radio').nth(1).check();
  await page.getByRole('button', { name: 'Solicitar agendamento' }).click();
  await expect(page.getByText(/Solicitação enviada como/i)).toBeVisible();

  // Check Meus pedidos: both are pending, NO WhatsApp link yet
  await page.getByRole('link', { name: 'Acompanhar em Meus pedidos' }).click();
  await expect(page).toHaveURL(/\/meus-pedidos/);
  await expect(page.getByText('Pendente', { exact: true })).toHaveCount(2);
  await expect(page.getByRole('link', { name: 'Abrir WhatsApp para combinar detalhes' })).toHaveCount(0);
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze())
      .violations,
  ).toEqual([]);

  // Unauthorized check: customer cannot open /painel
  await page.goto('/painel');
  await expect(page).toHaveURL(/\/meus-pedidos/);

  // 4. Professional logs in, accepts first request and refuses second request
  await page.getByRole('button', { name: 'Sair' }).click();
  await page.goto('/entrar');
  await page.getByLabel('E-mail').fill(proEmail);
  await page.getByLabel('Senha').fill('senhaSegura123');
  await page.getByRole('button', { name: 'Entrar' }).click();

  await expect(page).toHaveURL(/\/painel/);
  await expect(page.getByText(customerName)).toHaveCount(2);
  await expect(
    page
      .locator('article')
      .filter({ hasText: 'Solicitações pendentes' })
      .getByText('2', { exact: true }),
  ).toBeVisible();
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze())
      .violations,
  ).toEqual([]);

  await page.getByRole('button', { name: 'Aceitar' }).first().click();
  await expect(page.getByText(/Solicitação confirmada/i)).toBeVisible();
  const acceptedCard = page.locator('article').filter({ has: page.getByText('Confirmado', { exact: true }) });
  const acceptedDate = (await acceptedCard.getByText(/\/03\/2027/).innerText()).split(' até ')[0];

  await page.getByRole('button', { name: 'Recusar' }).first().click();
  await expect(page.getByText('Solicitação recusada.')).toBeVisible();
  await expect(
    page
      .locator('article')
      .filter({ hasText: 'Solicitações pendentes' })
      .getByText('0', { exact: true }),
  ).toBeVisible();
  await expect(
    page
      .locator('article')
      .filter({ hasText: 'Agendamentos confirmados' })
      .getByText('1', { exact: true }),
  ).toBeVisible();

  await page.reload();
  await expect(acceptedCard.getByText('O cliente inicia a conversa pelo WhatsApp.')).toBeVisible();

  // 5. Customer returns to Meus pedidos: sees 1 Confirmed with WhatsApp link + 1 Refused without WhatsApp
  await page.getByRole('button', { name: 'Sair' }).click();
  await page.goto('/entrar');
  await page.getByLabel('E-mail').fill(customerEmail);
  await page.getByLabel('Senha').fill('senhaCliente123');
  await page.getByRole('button', { name: 'Entrar' }).click();

  await expect(page).toHaveURL(/\/meus-pedidos/);
  await expect(page.getByText('Confirmado', { exact: true })).toHaveCount(1);
  await expect(page.getByText('Recusado', { exact: true })).toHaveCount(1);
  const waLink = page.getByRole('link', { name: 'Abrir WhatsApp para combinar detalhes' });
  await expect(waLink).toHaveCount(1);
  await expect(waLink).toHaveAttribute('href', /^https:\/\/wa\.me\/5511987654321\?text=/);
  const draft = new URL((await waLink.getAttribute('href'))!).searchParams.get('text');
  expect(draft).toContain(`Serviços elétricos para ${acceptedDate}`);

  await page.getByRole('button', { name: 'Confirmados (1)' }).click();
  await expect(page.getByText('Recusado', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Abrir WhatsApp para combinar detalhes' })).toHaveCount(1);
  await page.getByRole('button', { name: 'Encerrados (1)' }).click();
  await expect(page.getByText('Recusado', { exact: true })).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'Abrir WhatsApp para combinar detalhes' })).toHaveCount(0);
});
