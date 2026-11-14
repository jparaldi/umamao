import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Umamao — Precisou de uma mão?',
  description: 'Encontre profissionais para os serviços do dia a dia, perto de você.',
  icons: { icon: '/figma/logo-desktop.svg' },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
