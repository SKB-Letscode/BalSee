import { randomUUID } from "node:crypto";
import { clientKey, rateLimit, readJson } from "@/lib/http";
import { insertOrder } from "@/lib/orders";
import { getById } from "@/lib/products";

type IncomingItem = { productId?: unknown; size?: unknown; qty?: unknown };

export async function POST(request: Request) {
  if (!rateLimit(`order:${clientKey(request)}`, 8, 60 * 60 * 1000)) {
    return Response.json({ error: "Too many reserves from this connection. Try again later." }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await readJson(request);
  } catch {
    return Response.json({ error: "The reserve could not be read." }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return Response.json({ error: "The reserve could not be read." }, { status: 400 });
  }
  const row = body as Record<string, unknown>;
  const buyerName = clean(row.name, 2, 80);
  const phone = clean(row.phone, 8, 20);
  const city = clean(row.city, 2, 60);
  const email = typeof row.email === "string" ? row.email.trim() : "";
  const note = typeof row.note === "string" ? row.note.trim().slice(0, 400) : "";
  if (!buyerName) return Response.json({ error: "Add the name for the reserve." }, { status: 400 });
  if (!phone || phone.replace(/\D/g, "").length < 8 || phone.replace(/\D/g, "").length > 15) {
    return Response.json({ error: "Add a phone number we can reach." }, { status: 400 });
  }
  if (!city) return Response.json({ error: "Add the city for the reserve." }, { status: 400 });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "That email does not look complete." }, { status: 400 });
  }
  if (!Array.isArray(row.items) || row.items.length < 1 || row.items.length > 8) {
    return Response.json({ error: "Add between one and eight pieces." }, { status: 400 });
  }

  const items = [];
  let totalInr = 0;
  for (const item of row.items as IncomingItem[]) {
    if (typeof item.productId !== "string" || typeof item.size !== "string") {
      return Response.json({ error: "A piece in the bag is incomplete." }, { status: 400 });
    }
    const qty = typeof item.qty === "number" ? item.qty : Number(item.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > 4) {
      return Response.json({ error: "Each piece can be reserved in a quantity from 1 to 4." }, { status: 400 });
    }
    const product = await getById(item.productId);
    if (!product || product.status !== "published") {
      return Response.json({ error: "One piece is no longer on the floor." }, { status: 400 });
    }
    if (!product.sizes.includes(item.size)) {
      return Response.json({ error: `${product.name} is not offered in that size.` }, { status: 400 });
    }
    totalInr += product.priceInr * qty;
    items.push({
      productId: product.id,
      name: product.name,
      size: item.size,
      qty,
      priceInr: product.priceInr,
    });
  }

  const order = await insertOrder({
    id: randomUUID(),
    buyerName,
    email,
    phone,
    city,
    note,
    items,
    totalInr,
  });

  return Response.json({
    id: order.id,
    totalInr: order.totalInr,
    buyerName: order.buyerName,
    city: order.city,
  });
}

function clean(value: unknown, min: number, max: number) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (trimmed.length < min || trimmed.length > max) return null;
  return trimmed;
}
