import { listPublished } from "@/lib/products";

export async function GET() {
  const products = await listPublished();
  return Response.json({ products });
}
