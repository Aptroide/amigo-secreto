// Gift ideas as categories with generic examples: never specific products or store links.
export type GiftCategory = { emoji: string; title: string; examples: string };

export const GIFT_CATEGORIES: GiftCategory[] = [
  { emoji: "🍳", title: "Para la cocina", examples: "Utensilios, especias, un delantal, una taza linda" },
  { emoji: "📚", title: "Para leer", examples: "Un libro de su tema favorito, una agenda, un cuaderno" },
  { emoji: "🌱", title: "Plantas y jardín", examples: "Una planta, una maceta, semillas, herramientas chicas" },
  { emoji: "🧣", title: "Abrigo y ropa", examples: "Bufanda, medias, guantes, pantuflas" },
  { emoji: "🧴", title: "Cuidado personal", examples: "Cremas, perfume, un set de baño" },
  { emoji: "🍫", title: "Algo rico", examples: "Chocolates, un vino, dulces caseros, café o té" },
  { emoji: "🎲", title: "Para jugar", examples: "Juego de mesa, cartas, rompecabezas, crucigramas" },
  { emoji: "🖼️", title: "Recuerdos", examples: "Una foto enmarcada, un álbum, una carta escrita a mano" },
  { emoji: "🏠", title: "Para la casa", examples: "Una manta, velas, un portarretratos, un almohadón" },
  { emoji: "🎨", title: "Hecho a mano", examples: "Algo que hagas vos: tejido, comida, una manualidad" },
  { emoji: "🎟️", title: "Una experiencia", examples: "Una salida juntos, una entrada, un almuerzo" },
];
