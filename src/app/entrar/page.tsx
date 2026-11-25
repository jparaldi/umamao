import { AuthView } from '../../components/auth/AuthView';

export default async function EntrarPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; mode?: string; next?: string }>;
}) {
  const params = await searchParams;
  const initialRole = params.role === 'professional' ? 'professional' : 'customer';
  const initialMode = params.mode === 'register' ? 'register' : 'login';

  return <AuthView initialRole={initialRole} initialMode={initialMode} nextPath={params.next} />;
}
