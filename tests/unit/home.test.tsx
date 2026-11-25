// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import HomePage from '../../src/components/home/HomePage';
import { INITIAL_CATEGORIES } from '../../src/domain/categories';

beforeAll(() => {
  // jsdom has no native modal implementation; focus containment is tested in Chromium.
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
});
afterEach(cleanup);

function setup() {
  render(<HomePage />);
  return { user: userEvent.setup(), category: screen.getByRole('combobox', { name: 'Tipo' }), location: screen.getByRole('textbox', { name: 'Local' }) };
}

describe('initial home', () => {
  it('presents the identity, process and all seven existing services', () => {
    const { category } = setup();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Precisou de uma mão?');
    expect(screen.getByText('Você escolhe o horário. O profissional responde ao pedido.')).toBeVisible();
    for (const item of INITIAL_CATEGORIES) expect(within(category).getByRole('option', { name: item.name })).toHaveValue(item.id);
  });

  it('uses the new brand logo and organized category icons without legacy figma brand paths', () => {
    const { container } = render(<HomePage />);
    const brandImages = container.querySelectorAll('img[src="/brand/umamao-logo.webp"]');
    expect(brandImages).toHaveLength(2);
    expect(container.querySelector('img[src*="/figma/"]')).toBeNull();
    expect(container.querySelectorAll('picture source[srcset^="/icons/categories/"]')).toHaveLength(4);
  });

  it.each([['Limpeza', 'cleaning'], ['Elétrica', 'electrical'], ['Reparos', 'repairs'], ['Jardinagem', 'gardening']])('selects %s and focuses the location', async (label, id) => {
    const { user, category, location } = setup();
    await user.click(screen.getByRole('button', { name: 'Buscar profissionais' }));
    await user.click(screen.getByRole('button', { name: label }));
    expect(category).toHaveValue(id);
    expect(location).toHaveFocus();
    expect(category).toHaveAttribute('aria-invalid', 'false');
    expect(category).not.toHaveAttribute('aria-describedby');
    expect(screen.queryByText('Escolha uma categoria.')).not.toBeInTheDocument();
    expect(location).toHaveAttribute('aria-invalid', 'true');
    expect(location).toHaveAccessibleDescription('Informe um bairro ou uma cidade.');
  });

  it('associates required errors and focuses the first invalid field', async () => {
    const { user, category, location } = setup();
    await user.click(screen.getByRole('button', { name: 'Buscar profissionais' }));
    expect(category).toHaveAccessibleDescription('Escolha uma categoria.');
    expect(location).toHaveAccessibleDescription('Informe um bairro ou uma cidade.');
    expect(category).toHaveFocus();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('rejects whitespace and preserves the selected category', async () => {
    const { user, category, location } = setup();
    await user.selectOptions(category, 'plumbing');
    await user.type(location, '   ');
    await user.click(screen.getByRole('button', { name: 'Buscar profissionais' }));
    expect(location).toHaveFocus();
    expect(location).toHaveAttribute('aria-invalid', 'true');
    expect(category).toHaveValue('plumbing');
  });

  it('clears the category error on selection without clearing the location error', async () => {
    const { user, category, location } = setup();
    await user.click(screen.getByRole('button', { name: 'Buscar profissionais' }));
    await user.selectOptions(category, 'plumbing');
    expect(category).toHaveAttribute('aria-invalid', 'false');
    expect(category).not.toHaveAttribute('aria-describedby');
    expect(screen.queryByText('Escolha uma categoria.')).not.toBeInTheDocument();
    expect(location).toHaveAttribute('aria-invalid', 'true');
    expect(location).toHaveAccessibleDescription('Informe um bairro ou uma cidade.');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('clears the location error only when valid without clearing the category error', async () => {
    const { user, category, location } = setup();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Buscar profissionais' }));
    await user.type(location, '   ');
    expect(location).toHaveAttribute('aria-invalid', 'true');
    expect(location).toHaveAccessibleDescription('Informe um bairro ou uma cidade.');
    await user.type(location, 'Centro');
    expect(location).toHaveAttribute('aria-invalid', 'false');
    expect(location).not.toHaveAttribute('aria-describedby');
    expect(screen.queryByText('Informe um bairro ou uma cidade.')).not.toBeInTheDocument();
    expect(category).toHaveAttribute('aria-invalid', 'true');
    expect(category).toHaveAccessibleDescription('Escolha uma categoria.');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.clear(location);
    expect(location).toHaveAttribute('aria-invalid', 'true');
    expect(location).toHaveAccessibleDescription('Informe um bairro ou uma cidade.');
  });

  it('bounds location input, including programmatic overlength values', async () => {
    const { user, category, location } = setup();
    expect(location).toHaveAttribute('maxlength', '100');
    await user.selectOptions(category, 'cleaning');
    fireEvent.change(location, { target: { value: 'a'.repeat(101) } });
    await user.click(screen.getByRole('button', { name: 'Buscar profissionais' }));
    expect(location).toHaveAccessibleDescription('Use até 100 caracteres para o local.');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    fireEvent.change(location, { target: { value: 'a'.repeat(100) } });
    expect(location).toHaveAttribute('aria-invalid', 'false');
    expect(location).not.toHaveAttribute('aria-describedby');
    expect(screen.queryByText('Use até 100 caracteres para o local.')).not.toBeInTheDocument();
  });

  it('explains unavailable search, safely displays input and preserves it on close', async () => {
    const { user, category, location } = setup();
    await user.click(screen.getByRole('button', { name: 'Buscar profissionais' }));
    await user.selectOptions(category, 'painting');
    await user.type(location, '  <img src=x onerror=alert(1)>  ');
    await user.click(screen.getByRole('button', { name: 'Buscar profissionais' }));
    const dialog = screen.getByRole('dialog', { name: 'Busca em preparação' });
    expect(dialog).toHaveTextContent('Pintura em <img src=x onerror=alert(1)>');
    expect(dialog.querySelector('img')).toBeNull();
    expect(dialog).toHaveTextContent('Nenhuma solicitação foi enviada.');
    expect(location).not.toHaveAttribute('aria-invalid', 'true');
    await user.click(within(dialog).getByRole('button', { name: 'Voltar ao início' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(location).toHaveValue('  <img src=x onerror=alert(1)>  ');
  });

  it('explains both account entries without collecting credentials', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    let dialog = screen.getByRole('dialog', { name: 'Sua conta no Umamao' });
    expect(within(dialog).queryByRole('textbox')).not.toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Conhecer a área profissional' }));
    expect(dialog).toHaveTextContent('publique seus serviços');
    await user.click(within(dialog).getByRole('button', { name: 'Voltar ao início' }));
    await user.click(screen.getByRole('button', { name: 'Para profissionais' }));
    dialog = screen.getByRole('dialog', { name: 'Uma mão para o seu trabalho' });
    expect(dialog).toHaveTextContent('ainda está em desenvolvimento');
  });
});
