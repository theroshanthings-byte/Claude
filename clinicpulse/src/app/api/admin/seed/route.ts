import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { ensureDemo } from "@/lib/demo/seed";

export const maxDuration = 120;

/** Operator-only: (re)build the demo organisation. Requires ADMIN_SEED_SECRET. Never touches non-demo clinics. */
export async function POST(req: Request) {
  const secret = process.env.ADMIN_SEED_SECRET;
  const given = req.headers.get("x-admin-secret") ?? "";
  if (!secret || given.length !== secret.length || !crypto.timingSafeEqual(Buffer.from(given), Buffer.from(secret))) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const clinicId = await ensureDemo(prisma, hashPassword);
  return NextResponse.json({ ok: true, clinicId });
}
