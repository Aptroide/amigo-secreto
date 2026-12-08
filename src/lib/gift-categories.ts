// Gift ideas as categories with generic examples: never specific products or store links.
// `id` is stored in wishlists, so never change an existing id.
export type GiftCategory = { id: string; emoji: string; title: string; examples: string };

export const GIFT_CATEGORIES: GiftCategory[] = [
  { id: "cocina", emoji: "🍳", title: "Para la cocina", examples: "Utensilios, especias, un delantal, una taza linda" },
  { id: "leer", emoji: "📚", title: "Para leer", examples: "Un libro de su tema favorito, una agenda, un cuaderno" },
  { id: "plantas", emoji: "🌱", title: "Plantas y jardín", examples: "Una planta, una maceta, semillas, herramientas pequeñas" },
  { id: "ropa", emoji: "🧣", title: "Abrigo y ropa", examples: "Bufanda, medias, guantes, pantuflas" },
  { id: "cuidado", emoji: "🧴", title: "Cuidado personal", examples: "Cremas, perfume, un set de baño" },
  { id: "dulces", emoji: "🍫", title: "Algo rico", examples: "Chocolates, un vino, dulces caseros, café o té" },
  { id: "juegos", emoji: "🎲", title: "Para jugar", examples: "Juego de mesa, cartas, rompecabezas, crucigramas" },
  { id: "recuerdos", emoji: "🖼️", title: "Recuerdos", examples: "Una foto enmarcada, un álbum, una carta escrita a mano" },
  { id: "casa", emoji: "🏠", title: "Para la casa", examples: "Una manta, velas, un portarretratos, un cojín" },
  { id: "manual", emoji: "🎨", title: "Hecho a mano", examples: "Algo que hagas tú: tejido, comida, una manualidad" },
  { id: "experiencia", emoji: "🎟️", title: "Una experiencia", examples: "Una salida juntos, una entrada, un almuerzo" },
];
