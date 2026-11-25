'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BrandLogo } from '../brand/BrandLogo';
import styles from './SiteHeader.module.css';

export interface HeaderUser {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'professional';
  isDemo: boolean;
}

export function SiteHeader({ initialUser }: { initialUser?: HeaderUser | null }) {
  const router = useRouter();
  const [fetchedUser, setFetchedUser] = useState<HeaderUser | null>(null);
  const [loggedOut, setLoggedOut] = useState(false);

  useEffect(() => {
    if (initialUser !== undefined) {
      return;
    }
    let active = true;
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data: { user?: HeaderUser | null }) => {
        if (active) {
          setFetchedUser(data.user ?? null);
        }
      })
      .catch(() => {
        if (active) setFetchedUser(null);
      });
    return () => {
      active = false;
    };
  }, [initialUser]);

  const user = loggedOut ? null : initialUser !== undefined ? initialUser : fetchedUser;

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setLoggedOut(true);
    setFetchedUser(null);
    router.push('/');
    router.refresh();
  }

  return (
    <>
      <a className={styles.skip} href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="Umamao — início">
          <BrandLogo variant="header" />
          <span>umamao</span>
        </Link>
        <nav aria-label="Navegação principal" className={styles.nav}>
          <Link href="/profissionais" className={styles.navLink}>
            Profissionais
          </Link>
          {user?.role === 'customer' && (
            <Link href="/meus-pedidos" className={styles.navLink}>
              Meus pedidos
            </Link>
          )}
          {user?.role === 'customer' && (
            <Link href="/favoritos" className={styles.navLink}>
              Favoritos
            </Link>
          )}
          {user?.role === 'professional' && (
            <Link href="/painel" className={styles.navLink}>
              Painel profissional
            </Link>
          )}
          {user ? (
            <>
              <span className={styles.userTag}>{user.name}</span>
              <button type="button" className={styles.logoutBtn} onClick={handleLogout}>
                Sair
              </button>
            </>
          ) : (
            <>
              <Link href="/entrar?role=professional" className={styles.navLink}>
                Para profissionais
              </Link>
              <Link href="/entrar" className={styles.primaryLink}>
                Entrar
              </Link>
            </>
          )}
        </nav>
      </header>
    </>
  );
}
