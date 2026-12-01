export const MOTIFS = {
  dune: { ground: "#e7d7be", cloth: "#f6ecda", stitch: "#5c4030", thread: "#c9b08a" },
  indigo: { ground: "#1d2b4a", cloth: "#314772", stitch: "#e6e0d2", thread: "#4d6494" },
  clay: { ground: "#b85b40", cloth: "#e09376", stitch: "#3a1c14", thread: "#e7b39a" },
  olive: { ground: "#2f3b31", cloth: "#526350", stitch: "#e6e1d4", thread: "#6e806c" },
  brass: { ground: "#c6a15b", cloth: "#ead29a", stitch: "#3a2a12", thread: "#f3e6c4" },
  ivory: { ground: "#f3efe6", cloth: "#fffcf7", stitch: "#2c261f", thread: "#ddd3c3" },
  monsoon: { ground: "#24383c", cloth: "#3e5c5a", stitch: "#e5f0ea", thread: "#6d8e88" },
  saffron: { ground: "#e09a32", cloth: "#f3c56e", stitch: "#3d2208", thread: "#f8dfb0" },
} as const;

export type Motif = keyof typeof MOTIFS;
export type Audience = "unisex" | "men" | "women";
export type Kind = "harem-pants" | "top";
export type Status = "draft" | "published";

export const PANT_CUTS = [
  "Drop crotch",
  "Tapered cuff",
  "Wide sail",
  "Cropped",
  "High rise",
  "Pleated",
] as const;

export const TOP_CUTS = ["Tank", "Camp shirt", "Boxy", "Wrap", "Tunic"] as const;

export const SUGGESTED_FABRICS = [
  "Handloom cotton",
  "Stonewashed linen",
  "Fluid viscose",
  "Khadi cotton",
  "Cupro",
  "Cotton jersey",
] as const;

export const SIZE_GUIDE = [
  { size: "XS", waist: "66–71 cm" },
  { size: "S", waist: "71–76 cm" },
  { size: "M", waist: "76–84 cm" },
  { size: "L", waist: "84–92 cm" },
  { size: "XL", waist: "92–102 cm" },
  { size: "XXL", waist: "102–114 cm" },
] as const;

export const SWATCHES: Record<string, string> = {
  Sand: "#d9c4a3",
  Stone: "#b7ab9d",
  Ivory: "#f4efe4",
  Ink: "#1d2b4a",
  Clay: "#b85b40",
  Olive: "#3e4f3c",
  Brass: "#c6a15b",
  Saffron: "#e09a32",
  Monsoon: "#3e5c5a",
  Black: "#1c1915",
  Undyed: "#efe6d6",
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  priceInr: number;
  audience: Audience;
  kind: Kind;
  silhouette: string;
  fabric: string;
  colors: string[];
  sizes: string[];
  motif: Motif;
  featured: boolean;
  status: Status;
  createdAt: string;
  updatedAt: string;
};

export function formatInr(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function audienceLabel(audience: Audience) {
  if (audience === "unisex") return "Unisex";
  if (audience === "men") return "Men";
  return "Women";
}

export function kindLabel(kind: Kind) {
  return kind === "harem-pants" ? "Harem pants" : "Top";
}

export function searchProducts(products: Product[], query: string) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return products;
  return products
    .map((product) => {
      const name = product.name.toLowerCase();
      const haystack = [
        name,
        product.summary,
        product.fabric,
        product.silhouette,
        product.audience,
        kindLabel(product.kind),
        product.colors.join(" "),
      ]
        .join(" ")
        .toLowerCase();
      let score = 0;
      for (const term of terms) {
        if (name.includes(term)) score += 5;
        else if (haystack.includes(term)) score += 2;
        else return { product, score: 0 };
      }
      if (product.featured) score += 1;
      return { product, score };
    })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name))
    .map((row) => row.product);
}

export type ShopFilters = {
  q?: string;
  who?: string;
  kind?: string;
  cut?: string;
  fabric?: string;
  only?: string;
  sort?: string;
};

export function filterProducts(products: Product[], filters: ShopFilters) {
  let list = products.filter((product) => product.status === "published");
  if (filters.who === "unisex") list = list.filter((product) => product.audience === "unisex");
  if (filters.who === "men" || filters.who === "women") {
    list = list.filter(
      (product) =>
        product.audience === filters.who || (filters.only !== "1" && product.audience === "unisex"),
    );
  }
  if (filters.kind === "harem-pants" || filters.kind === "top") {
    list = list.filter((product) => product.kind === filters.kind);
  }
  if (filters.cut) list = list.filter((product) => product.silhouette === filters.cut);
  if (filters.fabric) list = list.filter((product) => product.fabric === filters.fabric);
  if (filters.q) list = searchProducts(list, filters.q);
  if (filters.sort === "price-asc") list = [...list].sort((a, b) => a.priceInr - b.priceInr);
  else if (filters.sort === "price-desc") list = [...list].sort((a, b) => b.priceInr - a.priceInr);
  else if (filters.sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  else list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name));
  return list;
}

export function shopTitle(filters: ShopFilters) {
  if (filters.q) return `Results for “${filters.q.trim()}”`;
  if (filters.cut && filters.kind === "top") return filters.cut;
  if (filters.cut) return `${filters.cut} harem`;
  if (filters.fabric) return filters.fabric;
  if (filters.kind === "top" && filters.who === "men") return "Tops for men";
  if (filters.kind === "top" && filters.who === "women") return "Tops for women";
  if (filters.kind === "top") return "Tops";
  if (filters.who === "men" && filters.kind === "harem-pants") return "Harem for men";
  if (filters.who === "women" && filters.kind === "harem-pants") return "Harem for women";
  if (filters.who === "men") return "For men";
  if (filters.who === "women") return "For women";
  if (filters.who === "unisex" && filters.kind === "harem-pants") return "Unisex harem";
  if (filters.who === "unisex") return "Unisex";
  if (filters.kind === "harem-pants") return "Harem pants";
  return "The drop";
}
