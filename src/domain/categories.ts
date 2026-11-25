export interface ServiceCategory {
  id: string;
  name: string;
  icon: string;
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

export function findCategoryById(id: string): ServiceCategory | undefined {
  return INITIAL_CATEGORIES.find((cat) => cat.id === id.trim().toLowerCase());
}
