import "server-only";
import { sql } from "@/lib/db";

export type OrderItem = {
  productId: string;
  name: string;
  size: string;
  qty: number;
  priceInr: number;
};

export type OrderRecord = {
  id: string;
  buyerName: string;
  email: string;
  phone: string;
  city: string;
  note: string;
  items: OrderItem[];
  totalInr: number;
  createdAt: string;
};

type OrderRow = {
  id: string;
  buyer_name: string;
  email: string;
  phone: string;
  city: string;
  note: string;
  items: unknown;
  total_inr: number;
  created_at: Date | string;
};

function asItems(value: unknown): OrderItem[] {
  const source = typeof value === "string" ? safeParse(value) : value;
  if (!Array.isArray(source)) return [];
  return source.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const row = item as Record<string, unknown>;
    if (
      typeof row.productId !== "string" ||
      typeof row.name !== "string" ||
      typeof row.size !== "string" ||
      typeof row.qty !== "number" ||
      typeof row.priceInr !== "number"
    ) {
      return [];
    }
    return [
      {
        productId: row.productId,
        name: row.name,
        size: row.size,
        qty: row.qty,
        priceInr: row.priceInr,
      },
    ];
  });
}

function safeParse(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
}

function asIso(value: Date | string) {
  if (value instanceof Date) return value.toISOString();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date(0).toISOString() : parsed.toISOString();
}

function toOrder(row: OrderRow): OrderRecord {
  return {
    id: row.id,
    buyerName: row.buyer_name,
    email: row.email,
    phone: row.phone,
    city: row.city,
    note: row.note,
    items: asItems(row.items),
    totalInr: Number(row.total_inr),
    createdAt: asIso(row.created_at),
  };
}

export async function insertOrder(input: {
  id: string;
  buyerName: string;
  email: string;
  phone: string;
  city: string;
  note: string;
  items: OrderItem[];
  totalInr: number;
}) {
  const rows = await sql<OrderRow>(
    `insert into orders (id, buyer_name, email, phone, city, note, items, total_inr)
     values ($1, $2, $3, $4, $5, $6, $7::jsonb, $8)
     returning id, buyer_name, email, phone, city, note, items, total_inr, created_at`,
    [
      input.id,
      input.buyerName,
      input.email,
      input.phone,
      input.city,
      input.note,
      JSON.stringify(input.items),
      input.totalInr,
    ],
  );
  return toOrder(rows[0]);
}

export async function listOrders() {
  const rows = await sql<OrderRow>(
    `select id, buyer_name, email, phone, city, note, items, total_inr, created_at
     from orders order by created_at desc limit 100`,
  );
  return rows.map(toOrder);
}
