import { createHmac, timingSafeEqual } from "node:crypto";
import type { H3Event } from "h3";

const COOKIE_NAME = "cinema_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw createError({
      statusCode: 500,
      statusMessage: "Не задан SESSION_SECRET в .env",
    });
  }
  return secret;
}

function sign(value: string): string {
  return createHmac("sha256", getSessionSecret())
    .update(value)
    .digest("base64url");
}

export function setUserSession(event: H3Event, userId: string): void {
  const signature = sign(userId);
  setCookie(event, COOKIE_NAME, `${userId}.${signature}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export function clearUserSession(event: H3Event): void {
  deleteCookie(event, COOKIE_NAME, { path: "/" });
}

export function getUserIdFromSession(event: H3Event): string | null {
  const raw = getCookie(event, COOKIE_NAME);
  if (!raw) {
    return null;
  }

  const dotIndex = raw.lastIndexOf(".");
  if (dotIndex <= 0) {
    return null;
  }

  const userId = raw.slice(0, dotIndex);
  const receivedSig = raw.slice(dotIndex + 1);
  const expectedSig = sign(userId);

  const receivedBuf = Buffer.from(receivedSig);
  const expectedBuf = Buffer.from(expectedSig);

  if (receivedBuf.length !== expectedBuf.length) {
    return null;
  }

  if (!timingSafeEqual(receivedBuf, expectedBuf)) {
    return null;
  }

  return userId;
}
