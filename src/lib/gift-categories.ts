// Gift categories and their subcategories: kinds of gifts, never specific products, brands or store links.
// People pick subcategories in their wishlist; ids are stored, so never change an existing id.
export type GiftItem = { id: string; title: string };
export type GiftCategory = { id: string; emoji: string; title: string; items: GiftItem[] };

const category = (id: string, emoji: string, title: string, items: [string, string][]): GiftCategory => ({
  id,
  emoji,
  title,
  items: items.map(([slug, itemTitle]) => ({ id: `${id}-${slug}`, title: itemTitle })),
});

export const GIFT_CATEGORIES: GiftCategory[] = [
  category("cocina", "🍳", "Para la cocina", [
    ["utensilios", "Utensilios"],
    ["tazas", "Tazas o vasos"],
    ["especias", "Especias"],
    ["recipientes", "Recipientes"],
    ["delantal", "Delantal o manteles"],
    ["electro", "Pequeño electrodoméstico"],
  ]),
  category("casa", "🏠", "Para la casa", [
    ["velas", "Velas y aromas"],
    ["mantas", "Mantas o cojines"],
    ["portarretratos", "Portarretratos"],
    ["adornos", "Adornos"],
    ["organizadores", "Organizadores"],
    ["toallas", "Toallas"],
  ]),
  category("plantas", "🌱", "Plantas y jardín", [
    ["interior", "Planta de interior"],
    ["suculentas", "Suculentas o cactus"],
    ["macetas", "Macetas"],
    ["semillas", "Semillas"],
    ["herramientas", "Herramientas de jardín"],
  ]),
  category("ropa", "🧣", "Abrigo y ropa", [
    ["bufanda", "Bufanda"],
    ["medias", "Medias"],
    ["pijama", "Pijama"],
    ["gorra", "Gorra o sombrero"],
    ["guantes", "Guantes"],
    ["pantuflas", "Pantuflas"],
    ["camiseta", "Camiseta"],
  ]),
  category("cuidado", "🧴", "Cuidado personal", [
    ["cremas", "Cremas"],
    ["perfume", "Perfume"],
    ["bano", "Set de baño"],
    ["maquillaje", "Maquillaje"],
    ["cabello", "Cuidado del cabello"],
    ["afeitado", "Afeitado"],
  ]),
  category("leer", "📚", "Para leer", [
    ["novela", "Novela"],
    ["recetas", "Libro de cocina"],
    ["historia", "Historia o biografía"],
    ["ninos", "Libro para niños"],
    ["agenda", "Agenda o cuaderno"],
    ["crucigramas", "Crucigramas o revistas"],
  ]),
  category("juegos", "🎲", "Para jugar", [
    ["mesa", "Juego de mesa"],
    ["cartas", "Cartas"],
    ["rompecabezas", "Rompecabezas"],
    ["domino", "Dominó"],
    ["sopa", "Sopa de letras"],
  ]),
  category("juguetes", "🧸", "Juguetes (para niños)", [
    ["munecas", "Muñecas"],
    ["carritos", "Carritos"],
    ["peluches", "Peluches"],
    ["bloques", "Bloques para armar"],
    ["didacticos", "Juegos didácticos"],
    ["pelota", "Pelota"],
  ]),
  category("tecnologia", "💻", "Tecnología", [
    ["audifonos", "Audífonos"],
    ["mouse", "Mouse"],
    ["mousepad", "Mouse pad"],
    ["cargador", "Cargador o cable"],
    ["parlante", "Parlante bluetooth"],
    ["bateria", "Batería portátil"],
    ["funda", "Funda de celular"],
  ]),
  category("herramientas", "🔧", "Herramientas", [
    ["destornilladores", "Destornilladores"],
    ["linterna", "Linterna"],
    ["cinta", "Cinta métrica"],
    ["llaves", "Juego de llaves"],
    ["caja", "Caja de herramientas"],
    ["auto", "Para el auto"],
  ]),
  category("manual", "🎨", "Hecho a mano", [
    ["tejido", "Tejido"],
    ["comida", "Comida casera"],
    ["manualidad", "Manualidad"],
    ["dibujo", "Dibujo o pintura"],
    ["artesanal", "Jabones o velas artesanales"],
  ]),
];

/** Every subcategory in catalog order, with its category's emoji (for display). */
export const GIFT_ITEMS = GIFT_CATEGORIES.flatMap((c) => c.items.map((item) => ({ ...item, emoji: c.emoji })));
