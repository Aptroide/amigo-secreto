// Gift categories people can pick in their wishlist: kinds of gifts, never specific products or store links.
// `id` is stored in wishlists, so never change an existing id.
export type GiftCategory = { id: string; emoji: string; title: string };

export const GIFT_CATEGORIES: GiftCategory[] = [
  { id: "cocina", emoji: "🍳", title: "Para la cocina" },
  { id: "casa", emoji: "🏠", title: "Para la casa" },
  { id: "plantas", emoji: "🌱", title: "Plantas y jardín" },
  { id: "ropa", emoji: "🧣", title: "Abrigo y ropa" },
  { id: "cuidado", emoji: "🧴", title: "Cuidado personal" },
  { id: "leer", emoji: "📚", title: "Para leer" },
  { id: "juegos", emoji: "🎲", title: "Para jugar" },
  { id: "juguetes", emoji: "🧸", title: "Juguetes (para niños)" },
  { id: "tecnologia", emoji: "💻", title: "Tecnología" },
  { id: "herramientas", emoji: "🔧", title: "Herramientas" },
  { id: "manual", emoji: "🎨", title: "Hecho a mano" },
];
