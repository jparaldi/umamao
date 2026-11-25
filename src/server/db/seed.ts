import { randomBytes } from 'node:crypto';
import { hashPassword } from '../auth/password';
import type { DbClient } from './client';

export const DEMO_CUSTOMER = {
  id: '00000000-0000-4000-8000-000000000001',
  name: 'Lucas Mendes (Demo)',
  email: 'cliente.demo@umamao.local',
};

export interface DemoProfessionalSeed {
  id: string;
  name: string;
  email: string;
  bio: string;
  serviceRegion: string;
  phoneWhatsapp: string;
  categories: string[];
  ratingAverage: number | null;
  ratingCount: number;
  slotOffsetsHours: Array<{ startOffsetHours: number; durationHours: number }>;
}

export const DEMO_PROFESSIONALS: readonly DemoProfessionalSeed[] = [
  {
    id: '00000000-0000-4000-8000-000000000101',
    name: 'Carla Nogueira',
    email: 'carla.demo@umamao.local',
    bio: 'Limpeza residencial detalhada, pós-obra leve e organização de ambientes. Trabalho com pontualidade e cuidado.',
    serviceRegion: 'Pinheiros, São Paulo',
    phoneWhatsapp: '5511999990101',
    categories: ['cleaning'],
    ratingAverage: 4.9,
    ratingCount: 18,
    slotOffsetsHours: [
      { startOffsetHours: 24, durationHours: 3 },
      { startOffsetHours: 48, durationHours: 3 },
    ],
  },
  {
    id: '00000000-0000-4000-8000-000000000102',
    name: 'Rafael Oliveira',
    email: 'rafael.demo@umamao.local',
    bio: 'Eletricista residencial para troca de disjuntores, tomadas, chuveiros, luminárias e revisão de quadro elétrico.',
    serviceRegion: 'Vila Mariana, São Paulo',
    phoneWhatsapp: '5511999990102',
    categories: ['electrical', 'repairs'],
    ratingAverage: 4.8,
    ratingCount: 14,
    slotOffsetsHours: [
      { startOffsetHours: 26, durationHours: 2 },
      { startOffsetHours: 52, durationHours: 2 },
    ],
  },
  {
    id: '00000000-0000-4000-8000-000000000103',
    name: 'Marcos Tavares',
    email: 'marcos.demo@umamao.local',
    bio: 'Encanador especializado em reparo de vazamentos, troca de registros, sifões e instalação de torneiras.',
    serviceRegion: 'Moema, São Paulo',
    phoneWhatsapp: '5511999990103',
    categories: ['plumbing', 'repairs'],
    ratingAverage: 4.7,
    ratingCount: 9,
    slotOffsetsHours: [
      { startOffsetHours: 28, durationHours: 2 },
      { startOffsetHours: 72, durationHours: 2 },
    ],
  },
  {
    id: '00000000-0000-4000-8000-000000000104',
    name: 'Juliana Costa',
    email: 'juliana.demo@umamao.local',
    bio: 'Montagem e desmontagem de móveis planejados e convencionais, instalação de prateleiras e suportes de TV.',
    serviceRegion: 'Perdizes, São Paulo',
    phoneWhatsapp: '5511999990104',
    categories: ['furniture', 'repairs'],
    ratingAverage: 4.6,
    ratingCount: 7,
    slotOffsetsHours: [{ startOffsetHours: 30, durationHours: 3 }],
  },
  {
    id: '00000000-0000-4000-8000-000000000105',
    name: 'Diego Ferreira',
    email: 'diego.demo@umamao.local',
    bio: 'Pintura interna e externa, massa corrida, tratamento de paredes e pequenos retoques residenciais.',
    serviceRegion: 'Santana, São Paulo',
    phoneWhatsapp: '5511999990105',
    categories: ['painting'],
    ratingAverage: null,
    ratingCount: 0,
    slotOffsetsHours: [{ startOffsetHours: 36, durationHours: 4 }],
  },
  {
    id: '00000000-0000-4000-8000-000000000106',
    name: 'Fernanda Lima',
    email: 'fernanda.demo@umamao.local',
    bio: 'Manutenção de jardins, poda ornamental, adubação e revitalização de varandas e quintais.',
    serviceRegion: 'Pinheiros, São Paulo',
    phoneWhatsapp: '5511999990106',
    categories: ['gardening'],
    ratingAverage: 4.9,
    ratingCount: 11,
    slotOffsetsHours: [{ startOffsetHours: 40, durationHours: 2 }],
  },
];

function buildFutureSlotTimestamp(base: Date, offsetHours: number): Date {
  const date = new Date(base.getTime() + offsetHours * 60 * 60 * 1000);
  date.setUTCMinutes(0, 0, 0);
  return date;
}

export async function seedDemoData(db: DbClient, now: Date = new Date()): Promise<void> {
  const existing = await db.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM users WHERE is_demo = TRUE`,
  );
  if (Number(existing.rows[0]?.count ?? '0') > 0) {
    return;
  }

  const configuredSecret = process.env.UMAMAO_DEMO_PASSWORD?.trim();
  const demoHash = hashPassword(configuredSecret || randomBytes(32).toString('hex'));

  await db.query(
    `INSERT INTO users (id, name, email, password_hash, role, is_demo)
     VALUES ($1, $2, $3, $4, 'customer', TRUE)
     ON CONFLICT (email) DO NOTHING`,
    [DEMO_CUSTOMER.id, DEMO_CUSTOMER.name, DEMO_CUSTOMER.email, demoHash],
  );

  for (let proIndex = 0; proIndex < DEMO_PROFESSIONALS.length; proIndex++) {
    const pro = DEMO_PROFESSIONALS[proIndex]!;
    await db.query(
      `INSERT INTO users (id, name, email, password_hash, role, is_demo)
       VALUES ($1, $2, $3, $4, 'professional', TRUE)
       ON CONFLICT (email) DO NOTHING`,
      [pro.id, pro.name, pro.email, demoHash],
    );

    await db.query(
      `INSERT INTO professional_profiles
        (user_id, bio, service_region, phone_whatsapp, categories, rating_average, rating_count, is_demo)
       VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE)
       ON CONFLICT (user_id) DO NOTHING`,
      [
        pro.id,
        pro.bio,
        pro.serviceRegion,
        pro.phoneWhatsapp,
        pro.categories,
        pro.ratingAverage,
        pro.ratingCount,
      ],
    );

    for (let slotIndex = 0; slotIndex < pro.slotOffsetsHours.length; slotIndex++) {
      const slot = pro.slotOffsetsHours[slotIndex]!;
      const startsAt = buildFutureSlotTimestamp(now, slot.startOffsetHours);
      const endsAt = buildFutureSlotTimestamp(now, slot.startOffsetHours + slot.durationHours);
      const slotId = `00000000-0000-4000-8000-000000010${proIndex + 1}0${slotIndex + 1}`;
      await db.query(
        `INSERT INTO availability_slots (id, professional_id, starts_at, ends_at)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (id) DO NOTHING`,
        [slotId, pro.id, startsAt.toISOString(), endsAt.toISOString()],
      );
    }
  }
}
