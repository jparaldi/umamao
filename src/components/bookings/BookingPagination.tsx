import Link from 'next/link';
import shared from '../shared/page.module.css';

export function BookingPagination({ path, page, hasNextPage }: {
  path: '/meus-pedidos' | '/painel';
  page: number;
  hasNextPage: boolean;
}) {
  if (page === 1 && !hasNextPage) return null;
  return (
    <nav className={shared.row} aria-label="Páginas de solicitações">
      {page > 2 && <Link className={shared.secondaryBtn} href={path}>Primeira página</Link>}
      {page > 1 && (
        <Link className={shared.secondaryBtn} href={page === 2 ? path : `${path}?pagina=${page - 1}`}>
          Página anterior
        </Link>
      )}
      <span className={shared.muted}>Página {page}</span>
      {hasNextPage && <Link className={shared.secondaryBtn} href={`${path}?pagina=${page + 1}`}>Próxima página</Link>}
    </nav>
  );
}
