// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import HomePage from '../../src/components/home/HomePage';
import { INITIAL_CATEGORIES } from '../../src/domain/categories';

const pushMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock }),
}));

afterEach(() => {
  cleanup();
  pushMock.mockReset();
});

function setup() {
  render(<HomePage />);
  return {
    user: userEvent.setup(),
    category: screen.getByRole('combobox', { name: 'Tipo' }),
    location: screen.getByRole('textbox', { name: 'Local' }),
  };
}

describe('HomePage', () => {
  it('presents the identity, process and all seven existing services', () => {
    const { category } = setup();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Precisou de uma mão?');
    expect(screen.getByText('Você escolhe o horário. O profissional responde ao pedido.')).toBeVisible();
    for (const item of INITIAL_CATEGORIES) {
      expect(within(category).getByRole('option', { name: item.name })).toHaveValue(item.id);
    }
  });

  it('uses the official brand logo and organized category icons without legacy figma paths', () => {
    const { container } = render(<HomePage />);
    const brandImages = container.querySelectorAll('img[src="/brand/umamao-logo.webp"]');
    expect(brandImages).toHaveLength(2);
    expect(container.querySelector('img[src*="/figma/"]')).toBeNull();
    expect(container.querySelectorAll('picture source[srcset^="/icons/categories/"]')).toHaveLength(4);
  });

  it.each([
    ['Limpeza', 'cleaning'],
    ['Elétrica', 'electrical'],
    ['Reparos', 'repairs'],
    ['Jardinagem', 'gardening'],
  ])('selects %s and focuses the location', async (label, id) => {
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
    expect(pushMock).not.toHaveBeenCalled();
  });

  it('rejects whitespace and preserves the selected category', async () => {
    const { user, category, location } = setup();
    await user.selectOptions(category, 'plumbing');
    await user.type(location, '   ');
    await user.click(screen.getByRole('button', { name: 'Buscar profissionais' }));
    expect(location).toHaveFocus();
    expect(location).toHaveAttribute('aria-invalid', 'true');
    expect(category).toHaveValue('plumbing');
    expect(pushMock).not.toHaveBeenCalled();
  });

  it('clears field errors reactively when corrected', async () => {
    const { user, category, location } = setup();
    await user.click(screen.getByRole('button', { name: 'Buscar profissionais' }));
    await user.selectOptions(category, 'plumbing');
    expect(category).toHaveAttribute('aria-invalid', 'false');
    expect(location).toHaveAttribute('aria-invalid', 'true');
    await user.type(location, 'Centro');
    expect(location).toHaveAttribute('aria-invalid', 'false');
    await user.clear(location);
    expect(location).toHaveAttribute('aria-invalid', 'true');
  });

  it('bounds location input, including programmatic overlength values', async () => {
    const { user, category, location } = setup();
    expect(location).toHaveAttribute('maxlength', '100');
    await user.selectOptions(category, 'cleaning');
    fireEvent.change(location, { target: { value: 'a'.repeat(101) } });
    await user.click(screen.getByRole('button', { name: 'Buscar profissionais' }));
    expect(location).toHaveAccessibleDescription('Use até 100 caracteres para o local.');
    expect(pushMock).not.toHaveBeenCalled();
  });

  it('navigates to /profissionais with encoded category and trimmed location on valid submit', async () => {
    const { user, category, location } = setup();
    await user.selectOptions(category, 'cleaning');
    await user.type(location, '  Pinheiros, São Paulo  ');
    await user.click(screen.getByRole('button', { name: 'Buscar profissionais' }));
    expect(pushMock).toHaveBeenCalledWith(
      '/profissionais?category=cleaning&location=Pinheiros%2C+S%C3%A3o+Paulo',
    );
  });

  it('links account entries to /entrar and /entrar?role=professional', () => {
    setup();
    expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/entrar');
    expect(screen.getByRole('link', { name: 'Para profissionais' })).toHaveAttribute(
      'href',
      '/entrar?role=professional',
    );
  });
});
