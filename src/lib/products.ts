import "server-only";
import { sql } from "@/lib/db";
import {
  MOTIFS,
  type Audience,
  type Kind,
  type Motif,
  type Product,
  type Status,
} from "@/lib/wardrobe";

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  price_inr: number;
  audience: Audience;
  kind: Kind;
  silhouette: string;
  fabric: string;
  colors: unknown;
  sizes: unknown;
  motif: string;
  featured: boolean;
  status: Status;
  created_at: Date | string;
  updated_at: Date | string;
};

function asStringArray(value: unknown) {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === "string");
  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === "string");
      }
    } catch {
      return [];
    }
  }
  return [];
}

function asIso(value: Date | string) {
  if (value instanceof Date) return value.toISOString();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date(0).toISOString() : parsed.toISOString();
}

function asMotif(value: string): Motif {
  return value in MOTIFS ? (value as Motif) : "ivory";
}

export function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    summary: row.summary,
    description: row.description,
    priceInr: Number(row.price_inr),
    audience: row.audience,
    kind: row.kind,
    silhouette: row.silhouette,
    fabric: row.fabric,
    colors: asStringArray(row.colors),
    sizes: asStringArray(row.sizes),
    motif: asMotif(row.motif),
    featured: Boolean(row.featured),
    status: row.status,
    createdAt: asIso(row.created_at),
    updatedAt: asIso(row.updated_at),
  };
}

const columns = `id, slug, name, summary, description, price_inr, audience, kind, silhouette, fabric, colors, sizes, motif, featured, status, created_at, updated_at`;

export async function listPublished() {
  const rows = await sql<ProductRow>(
    `select ${columns} from products where status = 'published' order by featured desc, name asc limit 300`,
  );
  return rows.map(toProduct);
}

export async function listAllProducts() {
  const rows = await sql<ProductRow>(
    `select ${columns} from products order by updated_at desc limit 300`,
  );
  return rows.map(toProduct);
}

export async function getPublishedBySlug(slug: string) {
  const rows = await sql<ProductRow>(
    `select ${columns} from products where slug = $1 and status = 'published' limit 1`,
    [slug],
  );
  return rows[0] ? toProduct(rows[0]) : null;
}

export async function getById(id: string) {
  const rows = await sql<ProductRow>(
    `select ${columns} from products where id = $1 limit 1`,
    [id],
  );
  return rows[0] ? toProduct(rows[0]) : null;
}

export type ProductInput = {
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
};

export async function insertProduct(id: string, input: ProductInput) {
  const rows = await sql<ProductRow>(
    `insert into products (
      id, slug, name, summary, description, price_inr, audience, kind, silhouette, fabric, colors, sizes, motif, featured, status
    ) values (
      $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12::jsonb, $13, $14, $15
    ) returning ${columns}`,
    [
      id,
      input.slug,
      input.name,
      input.summary,
      input.description,
      input.priceInr,
      input.audience,
      input.kind,
      input.silhouette,
      input.fabric,
      JSON.stringify(input.colors),
      JSON.stringify(input.sizes),
      input.motif,
      input.featured,
      input.status,
    ],
  );
  return toProduct(rows[0]);
}

export async function updateProduct(id: string, input: ProductInput) {
  const rows = await sql<ProductRow>(
    `update products set
      slug = $2,
      name = $3,
      summary = $4,
      description = $5,
      price_inr = $6,
      audience = $7,
      kind = $8,
      silhouette = $9,
      fabric = $10,
      colors = $11::jsonb,
      sizes = $12::jsonb,
      motif = $13,
      featured = $14,
      status = $15,
      updated_at = now()
    where id = $1
    returning ${columns}`,
    [
      id,
      input.slug,
      input.name,
      input.summary,
      input.description,
      input.priceInr,
      input.audience,
      input.kind,
      input.silhouette,
      input.fabric,
      JSON.stringify(input.colors),
      JSON.stringify(input.sizes),
      input.motif,
      input.featured,
      input.status,
    ],
  );
  return rows[0] ? toProduct(rows[0]) : null;
}

export async function deleteProduct(id: string) {
  const rows = await sql<{ id: string }>(`delete from products where id = $1 returning id`, [id]);
  return rows.length > 0;
}

export async function slugOwner(slug: string) {
  const rows = await sql<{ id: string }>(`select id from products where slug = $1 limit 1`, [slug]);
  return rows[0]?.id ?? null;
}
