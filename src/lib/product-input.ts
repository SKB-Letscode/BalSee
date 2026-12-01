import type { ProductInput } from "@/lib/products";
import { MOTIFS, type Audience, type Kind, type Motif } from "@/lib/wardrobe";

const audiences = new Set<Audience>(["unisex", "men", "women"]);
const kinds = new Set<Kind>(["harem-pants", "top"]);
const motifs = new Set<Motif>(Object.keys(MOTIFS) as Motif[]);
const sizesAllowed = new Set(["XS", "S", "M", "L", "XL", "XXL"]);

function text(value: unknown, min: number, max: number) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (trimmed.length < min || trimmed.length > max) return null;
  return trimmed;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function parseProductInput(body: unknown): { input: ProductInput; error?: undefined } | { input?: undefined; error: string } {
  if (!body || typeof body !== "object") return { error: "The piece could not be read." };
  const row = body as Record<string, unknown>;
  const name = text(row.name, 2, 80);
  if (!name) return { error: "Give the piece a name, up to 80 characters." };
  const requestedSlug = typeof row.slug === "string" && row.slug.trim() ? slugify(row.slug) : slugify(name);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(requestedSlug)) {
    return { error: "The link name needs letters or numbers." };
  }
  const summary = text(row.summary, 10, 180);
  if (!summary) return { error: "Add a short summary, between 10 and 180 characters." };
  const description = typeof row.description === "string" ? row.description.trim() : "";
  if (description.length < 20 || description.length > 2000) {
    return { error: "The description should be between 20 and 2000 characters." };
  }
  const priceInr = typeof row.priceInr === "number" ? row.priceInr : Number(row.priceInr);
  if (!Number.isInteger(priceInr) || priceInr < 500 || priceInr > 80000) {
    return { error: "Price should be a whole rupee amount from ₹500 to ₹80,000." };
  }
  if (!audiences.has(row.audience as Audience)) return { error: "Choose unisex, men, or women." };
  if (!kinds.has(row.kind as Kind)) return { error: "Choose harem pants or a top." };
  const silhouette = text(row.silhouette, 2, 32);
  if (!silhouette) return { error: "Name the cut, up to 32 characters." };
  const fabric = text(row.fabric, 2, 40);
  if (!fabric) return { error: "Name the cloth, up to 40 characters." };
  if (!Array.isArray(row.colors) || row.colors.length < 1 || row.colors.length > 6) {
    return { error: "Add between one and six colours." };
  }
  const colors: string[] = [];
  for (const color of row.colors) {
    const next = text(color, 2, 24);
    if (!next) return { error: "Each colour needs 2 to 24 characters." };
    colors.push(next);
  }
  if (!Array.isArray(row.sizes) || row.sizes.length < 1 || row.sizes.length > 6) {
    return { error: "Choose at least one size." };
  }
  const sizes: string[] = [];
  for (const size of row.sizes) {
    if (typeof size !== "string" || !sizesAllowed.has(size) || sizes.includes(size)) {
      return { error: "Sizes should be chosen from XS to XXL." };
    }
    sizes.push(size);
  }
  if (!motifs.has(row.motif as Motif)) return { error: "Choose a cloth study for the portrait." };
  if (row.status !== "draft" && row.status !== "published") {
    return { error: "Save as a draft or publish it." };
  }
  return {
    input: {
      slug: requestedSlug,
      name,
      summary,
      description,
      priceInr,
      audience: row.audience as Audience,
      kind: row.kind as Kind,
      silhouette,
      fabric,
      colors,
      sizes,
      motif: row.motif as Motif,
      featured: row.featured === true,
      status: row.status,
    },
  };
}

export { slugify };
