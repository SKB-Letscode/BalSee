import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "balsee_studio";

function secret() {
  return process.env.STUDIO_KEY?.trim() ?? "";
}

export function studioConfigured() {
  return secret().length >= 12;
}

function sessionToken() {
  return createHmac("sha256", secret()).update("balsee-studio-session-v1").digest("hex");
}

function tokensMatch(received: string, expected: string) {
  const left = Buffer.from(received);
  const right = Buffer.from(expected);
  if (left.length !== right.length) {
    timingSafeEqual(right, right);
    return false;
  }
  return timingSafeEqual(left, right);
}

export function keysMatch(input: string) {
  const expected = secret();
  const left = Buffer.from(input);
  const right = Buffer.from(expected);
  if (left.length !== right.length) {
    timingSafeEqual(right, right);
    return false;
  }
  return timingSafeEqual(left, right);
}

export async function isStudioRequest(request: Request) {
  if (request.headers.get("x-balsee-studio") !== "1") return false;
  if (!studioConfigured()) return false;
  const jar = await cookies();
  const value = jar.get(COOKIE)?.value ?? "";
  return tokensMatch(value, sessionToken());
}

export async function setStudioCookie() {
  const jar = await cookies();
  jar.set(COOKIE, sessionToken(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearStudioCookie() {
  const jar = await cookies();
  jar.set(COOKIE, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function studioGuard(request: Request) {
  if (!studioConfigured()) {
    return Response.json(
      { error: "The studio key is not configured yet." },
      { status: 503 },
    );
  }
  if (!(await isStudioRequest(request))) {
    return Response.json({ error: "Enter the studio key to continue." }, { status: 401 });
  }
  return null;
}
