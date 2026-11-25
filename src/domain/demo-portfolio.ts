export interface DemoPortfolioWork {
  title: string;
  categoryId: string;
  description: string;
}

const DEMO_PORTFOLIO: Record<string, readonly DemoPortfolioWork[]> = {
  '00000000-0000-4000-8000-000000000101': [
    {
      title: 'Cozinha e sala organizadas',
      categoryId: 'cleaning',
      description: 'Exemplo ilustrativo de organização e limpeza residencial.',
    },
    {
      title: 'Limpeza pós-obra leve',
      categoryId: 'cleaning',
      description: 'Exemplo ilustrativo de cuidado com ambientes após pequenos reparos.',
    },
  ],
  '00000000-0000-4000-8000-000000000102': [
    {
      title: 'Instalação de luminária',
      categoryId: 'electrical',
      description: 'Exemplo ilustrativo de troca segura de iluminação residencial.',
    },
  ],
  '00000000-0000-4000-8000-000000000103': [
    {
      title: 'Reparo de torneira',
      categoryId: 'plumbing',
      description: 'Exemplo ilustrativo de manutenção hidráulica doméstica.',
    },
  ],
  '00000000-0000-4000-8000-000000000104': [
    {
      title: 'Montagem de estante',
      categoryId: 'furniture',
      description: 'Exemplo ilustrativo de montagem e organização de móveis.',
    },
  ],
  '00000000-0000-4000-8000-000000000105': [
    {
      title: 'Renovação de parede',
      categoryId: 'painting',
      description: 'Exemplo ilustrativo de preparação e pintura de ambiente interno.',
    },
  ],
  '00000000-0000-4000-8000-000000000106': [
    {
      title: 'Jardim de varanda',
      categoryId: 'gardening',
      description: 'Exemplo ilustrativo de cuidado com plantas em pequenos espaços.',
    },
  ],
};

export function getDemoPortfolio(
  professionalId: string,
  isDemo: boolean,
): readonly DemoPortfolioWork[] {
  return isDemo ? (DEMO_PORTFOLIO[professionalId] ?? []) : [];
}
