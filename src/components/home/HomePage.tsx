'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';
import { INITIAL_CATEGORIES } from '../../domain/categories';
import { BrandLogo } from '../brand/BrandLogo';
import styles from './HomePage.module.css';

const featured = [
  { id: 'cleaning', label: 'Limpeza' },
  { id: 'electrical', label: 'Elétrica' },
  { id: 'repairs', label: 'Reparos' },
  { id: 'gardening', label: 'Jardinagem' },
];

function CategoryIcon({ name }: { name: string }) {
  return (
    <picture>
      <source media="(max-width: 767px)" srcSet={`/icons/categories/${name}-mobile.svg`} />
      <img src={`/icons/categories/${name}-desktop.svg`} alt="" />
    </picture>
  );
}

/**
 * Renders the responsive Umamao home screen with category discovery,
 * location validation, and navigation to real search and account flows.
 */
export default function HomePage() {
  const router = useRouter();
  const [categoryId, setCategoryId] = useState('');
  const [location, setLocation] = useState('');
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const categoryRef = useRef<HTMLSelectElement>(null);
  const locationRef = useRef<HTMLInputElement>(null);
  const category = INITIAL_CATEGORIES.find((item) => item.id === categoryId);
  const nextErrors = {
    category: category ? undefined : 'Escolha uma categoria.',
    location: !location.trim()
      ? 'Informe um bairro ou uma cidade.'
      : location.length > 100
        ? 'Use até 100 caracteres para o local.'
        : undefined,
  };
  const errors: { category?: string; location?: string } = hasSubmitted ? nextErrors : {};

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasSubmitted(true);
    if (!category) {
      categoryRef.current?.focus();
      return;
    }
    if (nextErrors.location) {
      locationRef.current?.focus();
      return;
    }
    const params = new URLSearchParams({
      category: category.id,
      location: location.trim(),
    });
    router.push(`/profissionais?${params.toString()}`);
  }

  return (
    <div className={styles.shell}>
      <a className={styles.skip} href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="Umamao — início">
          <BrandLogo variant="header" />
          <span>umamao</span>
        </Link>
        <nav aria-label="Acesso à conta" className={styles.navigation}>
          <Link href="/entrar?role=professional" className={styles.professional}>
            Para profissionais
          </Link>
          <Link href="/entrar" className={styles.signIn}>
            Entrar
          </Link>
        </nav>
      </header>
      <main id="conteudo" tabIndex={-1}>
        <section className={styles.hero} aria-labelledby="titulo">
          <div className={styles.introduction}>
            <h1 id="titulo">
              Precisou de <span>uma mão?</span>
            </h1>
            <p className={styles.description}>
              Encontre profissionais para os serviços do dia a dia, perto de você.
            </p>
            <form className={styles.form} noValidate onSubmit={search}>
              <div>
                <label className={styles.field} htmlFor="categoria">
                  <span>Tipo</span>
                  <select
                    id="categoria"
                    ref={categoryRef}
                    value={categoryId}
                    onChange={(event) => setCategoryId(event.target.value)}
                    required
                    aria-invalid={Boolean(errors.category)}
                    aria-describedby={errors.category ? 'erro-categoria' : undefined}
                  >
                    <option value="" disabled>
                      Escolha uma categoria
                    </option>
                    {INITIAL_CATEGORIES.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>
                {errors.category && (
                  <p id="erro-categoria" className={styles.error} role="alert">
                    {errors.category}
                  </p>
                )}
              </div>
              <div>
                <label className={styles.field} htmlFor="local">
                  <span>Local</span>
                  <input
                    id="local"
                    ref={locationRef}
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder="Informe bairro ou cidade"
                    maxLength={100}
                    required
                    aria-invalid={Boolean(errors.location)}
                    aria-describedby={errors.location ? 'erro-local' : undefined}
                  />
                </label>
                {errors.location && (
                  <p id="erro-local" className={styles.error} role="alert">
                    {errors.location}
                  </p>
                )}
              </div>
              <div className={styles.submitRow}>
                <button type="submit" className={styles.primary}>
                  Buscar profissionais
                </button>
              </div>
            </form>
            <p className={styles.process}>
              Você escolhe o horário. O profissional responde ao pedido.
            </p>
          </div>
          <aside className={styles.signature} aria-label="Para cada tarefa, uma mão">
            <h2>
              O cuidado começa
              <br />
              com uma boa
              <br />
              conexão.
            </h2>
            <p>Para cada tarefa, uma mão.</p>
            <BrandLogo variant="hero" className={styles.papaya} />
            <span>UMAMAO</span>
          </aside>
        </section>
        <section className={styles.categories} aria-labelledby="categorias">
          <h2 id="categorias">Por onde começamos?</h2>
          <p>
            <span className={styles.desktopCopy}>Escolha o tipo de serviço que você procura.</span>
            <span className={styles.mobileCopy}>Escolha um tipo de serviço.</span>
          </p>
          <div className={styles.cards}>
            {featured.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={categoryId === item.id}
                onClick={() => {
                  setCategoryId(item.id);
                  locationRef.current?.focus();
                }}
              >
                <CategoryIcon name={item.id} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
