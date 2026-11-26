export interface ValidatedCustomServiceRequest {
  title: string;
  details: string;
}

export function validateCustomServiceRequest(
  input: Record<string, unknown>,
):
  | { ok: true; value: ValidatedCustomServiceRequest }
  | { ok: false; error: string } {
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const details = typeof input.details === 'string' ? input.details.trim() : '';

  if (title.length < 4 || title.length > 100) {
    return { ok: false, error: 'O título precisa ter entre 4 e 100 caracteres.' };
  }
  if (details.length < 10 || details.length > 1000) {
    return { ok: false, error: 'Descreva o serviço em até 1000 caracteres (mínimo 10).' };
  }
  return { ok: true, value: { title, details } };
}
