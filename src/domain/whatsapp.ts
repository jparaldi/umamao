export { INITIAL_CATEGORIES, findCategoryById, type ServiceCategory } from './categories';

export interface WhatsAppBookingInput {
  professionalPhone: string;
  professionalName: string;
  serviceName: string;
  scheduledDate: string;
  status: 'pending' | 'confirmed' | 'rejected' | 'completed' | 'cancelled';
}

export class InvalidWhatsAppPhoneError extends Error {}

// Mantem apenas digitos e garante DDI 55 (Brasil)
export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  if (digits.startsWith('55') && (digits.length === 12 || digits.length === 13)) return digits;
  throw new InvalidWhatsAppPhoneError('Telefone inválido');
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
