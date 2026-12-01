import { randomUUID } from "node:crypto";
import { readJson } from "@/lib/http";
import { parseProductInput } from "@/lib/product-input";
import { insertProduct, listAllProducts, slugOwner } from "@/lib/products";
import { studioGuard } from "@/lib/studio-auth";

export async function GET(request: Request) {
  const denied = await studioGuard(request);
  if (denied) return denied;
  const products = await listAllProducts();
  return Response.json({ products });
}

export async function POST(request: Request) {
  const denied = await studioGuard(request);
  if (denied) return denied;
  let body: unknown;
  try {
    body = await readJson(request);
  } catch {
    return Response.json({ error: "The piece could not be read." }, { status: 400 });
  }
  const parsed = parseProductInput(body);
  if (!parsed.input) return Response.json({ error: parsed.error }, { status: 400 });
  const owner = await slugOwner(parsed.input.slug);
  if (owner) {
    return Response.json({ error: "Another piece already uses that link name." }, { status: 409 });
  }
  const product = await insertProduct(randomUUID(), parsed.input);
  return Response.json({ product });
}
