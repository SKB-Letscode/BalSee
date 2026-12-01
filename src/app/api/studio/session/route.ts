import { clientKey, rateLimit, readJson } from "@/lib/http";
import {
  clearStudioCookie,
  isStudioRequest,
  keysMatch,
  setStudioCookie,
  studioConfigured,
} from "@/lib/studio-auth";

export async function GET(request: Request) {
  return Response.json({
    configured: studioConfigured(),
    signedIn: await isStudioRequest(request),
  });
}

export async function POST(request: Request) {
  if (request.headers.get("x-balsee-studio") !== "1") {
    return Response.json({ error: "Forbidden." }, { status: 403 });
  }
  if (!studioConfigured()) {
    return Response.json({ error: "The studio key is not configured yet." }, { status: 503 });
  }
  if (!rateLimit(`studio-login:${clientKey(request)}`, 8, 15 * 60 * 1000)) {
    return Response.json({ error: "Too many attempts. Wait a few minutes." }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await readJson(request);
  } catch {
    return Response.json({ error: "The studio key could not be read." }, { status: 400 });
  }
  const key = body && typeof body === "object" && typeof (body as { key?: unknown }).key === "string"
    ? (body as { key: string }).key
    : "";
  if (!keysMatch(key)) {
    return Response.json({ error: "That key does not match." }, { status: 401 });
  }
  await setStudioCookie();
  return Response.json({ signedIn: true });
}

export async function DELETE(request: Request) {
  if (request.headers.get("x-balsee-studio") !== "1") {
    return Response.json({ error: "Forbidden." }, { status: 403 });
  }
  await clearStudioCookie();
  return Response.json({ signedIn: false });
}
