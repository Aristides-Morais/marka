export const FEATURES: Record<string, string[]> = {
  restaurante: ["menu-categorias", "reservas-mesa", "takeaway", "eventos", "galeria", "horario"],
  salao: ["portfolio", "servicos-precos", "marcacoes", "pacotes", "testemunhos", "galeria-antes-depois"],
  tatuador: ["galeria-estilos", "orcamento", "agendamento-sessao", "cuidados", "instagram"],
  clinica: ["medicos", "marcacao-consulta", "faq", "horarios-emergencia", "pedir-info"],
  boutique: ["catalogo-filtros", "produto-individual", "carrinho-whatsapp", "encomenda", "novidades", "politica-entrega"],
  ortodontia: ["tratamentos", "galeria-antes-depois", "avaliacao", "marcacao", "faq"],
};

export function hasFeature(bType: string, feature: string) {
  return (FEATURES[bType] || []).includes(feature);
}