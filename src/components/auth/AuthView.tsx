'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import type { UserRole } from '../../domain/auth';
import { INITIAL_CATEGORIES } from '../../domain/categories';
import { SiteHeader } from '../layout/SiteHeader';
import shared from '../shared/page.module.css';

interface AuthViewProps {
  initialRole?: UserRole;
  initialMode?: 'login' | 'register';
  nextPath?: string;
}

function getSafeNextPath(nextPath: string | undefined, role: UserRole): string {
  if (nextPath && nextPath.startsWith('/') && !nextPath.startsWith('//')) {
    return nextPath;
  }
  return role === 'professional' ? '/painel' : '/meus-pedidos';
}

export function AuthView({
  initialRole = 'customer',
  initialMode = 'login',
  nextPath,
}: AuthViewProps) {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>(
    initialRole === 'professional' ? 'register' : initialMode,
  );
  const [role, setRole] = useState<UserRole>(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [serviceRegion, setServiceRegion] = useState('');
  const [phoneWhatsapp, setPhoneWhatsapp] = useState('');
  const [bio, setBio] = useState('');
  const [categories, setCategories] = useState<string[]>(['cleaning']);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function toggleCategory(id: string) {
    setCategories((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login'
          ? { email, password }
          : role === 'customer'
            ? { name, email, password, role: 'customer' }
            : {
                name,
                email,
                password,
                role: 'professional',
                serviceRegion,
                phoneWhatsapp,
                bio,
                categories,
              };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        user?: { role: UserRole };
        error?: string;
      };

      if (!res.ok || !data.user) {
        setError(data.error ?? 'Não foi possível concluir o acesso.');
        return;
      }

      router.push(getSafeNextPath(nextPath, data.user.role));
      router.refresh();
    } catch {
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={shared.shell}>
      <SiteHeader />
      <main id="conteudo" tabIndex={-1} style={{ maxWidth: 560, margin: '0 auto' }}>
        <div className={shared.pageHeader}>
          <h1>{mode === 'login' ? 'Entrar no Umamao' : 'Criar sua conta'}</h1>
          <p className={shared.subtitle}>
            {mode === 'login'
              ? 'Acesse seus pedidos ou seu painel profissional.'
              : 'Escolha como deseja usar a plataforma.'}
          </p>
        </div>

        <div className={shared.row} style={{ marginBottom: 20 }}>
          <button
            type="button"
            className={mode === 'login' ? shared.primaryBtn : shared.secondaryBtn}
            aria-pressed={mode === 'login'}
            onClick={() => {
              setMode('login');
              setError(null);
            }}
          >
            Já tenho conta
          </button>
          <button
            type="button"
            className={mode === 'register' ? shared.primaryBtn : shared.secondaryBtn}
            aria-pressed={mode === 'register'}
            onClick={() => {
              setMode('register');
              setError(null);
            }}
          >
            Criar conta
          </button>
        </div>

        <form className={`${shared.card} ${shared.stack}`} onSubmit={handleSubmit} noValidate>
          {mode === 'register' && (
            <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
              <legend style={{ fontWeight: 600, marginBottom: 8 }}>Tipo de conta</legend>
              <div className={shared.row}>
                <label className={shared.row} style={{ gap: 6, cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="role"
                    value="customer"
                    checked={role === 'customer'}
                    onChange={() => setRole('customer')}
                  />
                  <span>Sou cliente</span>
                </label>
                <label className={shared.row} style={{ gap: 6, cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="role"
                    value="professional"
                    checked={role === 'professional'}
                    onChange={() => setRole('professional')}
                  />
                  <span>Sou profissional</span>
                </label>
              </div>
            </fieldset>
          )}

          {mode === 'register' && (
            <div className={shared.field}>
              <label htmlFor="auth-name">Nome completo</label>
              <input
                id="auth-name"
                className={shared.input}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
              />
            </div>
          )}

          <div className={shared.field}>
            <label htmlFor="auth-email">E-mail</label>
            <input
              id="auth-email"
              type="email"
              className={shared.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className={shared.field}>
            <label htmlFor="auth-password">Senha</label>
            <input
              id="auth-password"
              type="password"
              className={shared.input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </div>

          {mode === 'register' && role === 'professional' && (
            <>
              <div className={shared.field}>
                <label htmlFor="auth-region">Região de atendimento (bairro ou cidade)</label>
                <input
                  id="auth-region"
                  className={shared.input}
                  value={serviceRegion}
                  onChange={(e) => setServiceRegion(e.target.value)}
                  placeholder="Ex.: Pinheiros, São Paulo"
                  maxLength={100}
                  required
                />
              </div>

              <div className={shared.field}>
                <label htmlFor="auth-phone">WhatsApp com DDD</label>
                <input
                  id="auth-phone"
                  className={shared.input}
                  value={phoneWhatsapp}
                  onChange={(e) => setPhoneWhatsapp(e.target.value)}
                  placeholder="Ex.: (11) 99999-8888"
                  required
                />
                <span className={shared.muted}>
                  Seu número não aparece no perfil público e só é usado após você confirmar um agendamento.
                </span>
              </div>

              <div className={shared.field}>
                <label htmlFor="auth-bio">Apresentação do seu trabalho</label>
                <textarea
                  id="auth-bio"
                  className={shared.textarea}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Conte sua experiência e os serviços que você realiza."
                  maxLength={500}
                  required
                />
              </div>

              <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
                <legend style={{ fontWeight: 600, marginBottom: 8 }}>Categorias atendidas</legend>
                <div className={shared.stack} style={{ gap: 8 }}>
                  {INITIAL_CATEGORIES.map((cat) => (
                    <label
                      key={cat.id}
                      className={shared.row}
                      style={{ gap: 8, cursor: 'pointer' }}
                    >
                      <input
                        type="checkbox"
                        checked={categories.includes(cat.id)}
                        onChange={() => toggleCategory(cat.id)}
                      />
                      <span>{cat.name}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </>
          )}

          {error && (
            <p className={shared.alertError} role="alert">
              {error}
            </p>
          )}

          <button type="submit" className={shared.primaryBtn} disabled={submitting}>
            {submitting
              ? 'Enviando...'
              : mode === 'login'
                ? 'Entrar'
                : 'Criar conta e continuar'}
          </button>
        </form>

        <section className={shared.card} style={{ marginTop: 20 }} aria-label="Ambiente de demonstração">
          <div className={shared.row} style={{ marginBottom: 8 }}>
            <span className={`${shared.badge} ${shared.badgeDemo}`}>Demonstração</span>
            <strong>Acesso ao MVP</strong>
          </div>
          <p className={shared.muted} style={{ margin: 0 }}>
            Crie sua conta de cliente ou profissional diretamente acima para testar o fluxo completo.
            Para habilitar login nas contas demonstrativas semeadas, defina{' '}
            <code>UMAMAO_DEMO_PASSWORD</code> no ambiente local.
          </p>
        </section>
      </main>
    </div>
  );
}
