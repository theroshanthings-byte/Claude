import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "./db";
import type { Role } from "@prisma/client";

export const SESSION_COOKIE = "cp_session";
const SESSION_DAYS = 7;

export function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function hashPassword(pw: string) {
  return bcrypt.hash(pw, 12);
}

export async function verifyPassword(pw: string, hash: string) {
  return bcrypt.compare(pw, hash);
}

/** Password policy: 10+ chars with a letter and a number. */
export function passwordProblem(pw: string): string | null {
  if (pw.length < 10) return "Use at least 10 characters.";
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return "Include at least one letter and one number.";
  return null;
}

export async function createSession(userId: string, organisationId: string, clinicId: string | null) {
  const token = crypto.randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400000);
  await prisma.session.create({ data: { tokenHash: hashToken(token), userId, organisationId, clinicId, expiresAt } });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires: expiresAt });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  jar.delete(SESSION_COOKIE);
}

export type AuthContext = {
  sessionId: string;
  user: { id: string; name: string; email: string };
  organisationId: string;
  role: Role;
  clinicId: string | null;
};

export async function getAuth(): Promise<AuthContext | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const s = await prisma.session.findUnique({ where: { tokenHash: hashToken(token) }, include: { user: true } });
  if (!s || s.expiresAt < new Date()) return null;
  const m = await prisma.membership.findUnique({ where: { userId_organisationId: { userId: s.userId, organisationId: s.organisationId } } });
  if (!m) return null;
  return { sessionId: s.id, user: { id: s.user.id, name: s.user.name, email: s.user.email }, organisationId: s.organisationId, role: m.role, clinicId: s.clinicId };
}

export async function requireAuth(): Promise<AuthContext> {
  const a = await getAuth();
  if (!a) redirect("/login");
  return a;
}
