import { readJson } from "@/lib/http";
import { parseProductInput } from "@/lib/product-input";
import { deleteProduct, slugOwner, updateProduct } from "@/lib/products";
import { studioGuard } from "@/lib/studio-auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await studioGuard(request);
  if (denied) return denied;
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return Response.json({ error: "That piece was not found." }, { status: 404 });
  }
  let body: unknown;
  try {
    body = await readJson(request);
  } catch {
    return Response.json({ error: "The piece could not be read." }, { status: 400 });
  }
  const parsed = parseProductInput(body);
  if (!parsed.input) return Response.json({ error: parsed.error }, { status: 400 });
  const owner = await slugOwner(parsed.input.slug);
  if (owner && owner !== id) {
    return Response.json({ error: "Another piece already uses that link name." }, { status: 409 });
  }
  const product = await updateProduct(id, parsed.input);
  if (!product) return Response.json({ error: "That piece was not found." }, { status: 404 });
  return Response.json({ product });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await studioGuard(request);
  if (denied) return denied;
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return Response.json({ error: "That piece was not found." }, { status: 404 });
  }
  const removed = await deleteProduct(id);
  if (!removed) return Response.json({ error: "That piece was not found." }, { status: 404 });
  return Response.json({ ok: true });
}
