import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Request, Response } from "express";
import { ENV } from "./_core/env";

export const OWNER_SESSION_COOKIE = "yv_owner_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12;
const PASSWORD_PREFIX = "scrypt";

type OwnerSession = { username: string; exp: number };

function base64url(value: string | Buffer) {
  return Buffer.from(value).toString("base64url");
}

let localSecret: string | null = null;

function getSessionSecret() {
  const secret = ENV.cookieSecret || process.env.JWT_SECRET;
  if (secret) return secret;
  if (!localSecret) {
    const secretFile = path.resolve(process.cwd(), "data", "session-secret");
    try {
      localSecret = readFileSync(secretFile, "utf8").trim();
    } catch {
      localSecret = randomBytes(32).toString("hex");
      try {
        mkdirSync(path.dirname(secretFile), { recursive: true });
        writeFileSync(secretFile, localSecret, { flag: "wx" });
      } catch {
        // Another local process may have created the file first.
      }
    }
  }
  return localSecret;
}

export function hashOwnerPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${PASSWORD_PREFIX}$${salt}$${hash}`;
}

export function validateOwnerPassword(password: string, storedHash: string) {
  const [prefix, salt, expectedHex] = storedHash.split("$");
  if (prefix !== PASSWORD_PREFIX || !salt || !expectedHex) return false;
  try {
    const actual = scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export function getOwnerBootstrapCredentials() {
  const username = process.env.OWNER_USERNAME?.trim() || "YVbrothers";
  const initialPassword = process.env.OWNER_INITIAL_PASSWORD || "0330@96";
  return {
    username,
    initialPassword,
    initialPasswordHash: hashOwnerPassword(initialPassword),
  };
}

function signSession(payload: OwnerSession) {
  const body = base64url(JSON.stringify(payload));
  const signature = createHmac("sha256", getSessionSecret()).update(body).digest("base64url");
  return `${body}.${signature}`;
}

function verifySession(value: string | undefined): OwnerSession | null {
  if (!value) return null;
  const [body, signature] = value.split(".");
  if (!body || !signature) return null;
  const expected = createHmac("sha256", getSessionSecret()).update(body).digest("base64url");
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (actualBuffer.length !== expectedBuffer.length || !timingSafeEqual(actualBuffer, expectedBuffer)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as OwnerSession;
    if (!payload.username || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

function readCookie(req: Request, name: string) {
  const raw = req.headers.cookie ?? "";
  const pair = raw.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return pair ? decodeURIComponent(pair.slice(name.length + 1)) : undefined;
}

export function getOwnerSession(req: Request) {
  return verifySession(readCookie(req, OWNER_SESSION_COOKIE));
}

export function setOwnerSession(res: Response, username: string) {
  const value = signSession({ username, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS });
  res.cookie(OWNER_SESSION_COOKIE, value, {
    httpOnly: true,
    secure: ENV.isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS * 1000,
  });
}

export function clearOwnerSession(res: Response) {
  res.clearCookie(OWNER_SESSION_COOKIE, {
    httpOnly: true,
    secure: ENV.isProduction,
    sameSite: "lax",
    path: "/",
  });
}

export function hashForTest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}
