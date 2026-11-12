export interface ServiceCategory {
  id: string;
  name: string;
  icon: string;
}

export interface WhatsAppBookingInput {
  professionalPhone: string;
  professionalName: string;
  serviceName: string;
  scheduledDate: string;
  status: 'pending' | 'confirmed' | 'rejected' | 'completed' | 'cancelled';
}

// Categorias iniciais definidas no RFC
export const INITIAL_CATEGORIES: readonly ServiceCategory[] = [
  { id: 'cleaning', name: 'Faxina e limpeza residencial', icon: 'cleaning_services' },
  { id: 'electrical', name: 'Serviços elétricos', icon: 'electrical_services' },
  { id: 'plumbing', name: 'Serviços hidráulicos (encanador)', icon: 'plumbing' },
  { id: 'furniture', name: 'Montagem de móveis', icon: 'handyman' },
  { id: 'painting', name: 'Pintura', icon: 'format_paint' },
  { id: 'gardening', name: 'Jardinagem', icon: 'yard' },
  { id: 'repairs', name: 'Pequenos reparos domésticos', icon: 'home_repair_service' },
];

// Mantem apenas digitos e garante DDI 55 (Brasil)
export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 13) {
    throw new Error('Telefone inválido');
  }
  return digits.startsWith('55') && digits.length >= 12 ? digits : `55${digits}`;
}

// Gera link wa.me apenas para agendamentos confirmados
export function buildWhatsAppBookingUrl(input: WhatsAppBookingInput): string {
  if (input.status !== 'confirmed') {
    throw new Error('O link do WhatsApp só está disponível após a confirmação do agendamento');
  }

  if (!input.serviceName.trim() || !input.scheduledDate.trim()) {
    throw new Error('Serviço e data são obrigatórios');
  }

  const cleanPhone = normalizePhone(input.professionalPhone);
  const message = `Olá, ${input.professionalName.trim()}! Meu agendamento de ${input.serviceName.trim()} para ${input.scheduledDate.trim()} foi confirmado pelo Umamao.`;

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function findCategoryById(id: string): ServiceCategory | undefined {
  return INITIAL_CATEGORIES.find((cat) => cat.id === id.trim().toLowerCase());
}