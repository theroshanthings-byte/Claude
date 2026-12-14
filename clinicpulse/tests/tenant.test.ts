/**
 * Tenant isolation integration tests against a real PostgreSQL database.
 * Requires TEST_DATABASE_URL (a throwaway database with migrations applied); skipped otherwise.
 * Two organisations are created; user A must never read or change organisation B's data.
 */
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { randomBytes } from "crypto";

const state = vi.hoisted(() => {
  if (process.env.TEST_DATABASE_URL) process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  return { token: "" };
});
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
vi.mock("next/navigation", () => ({ redirect: (u: string) => { throw new Error("REDIRECT:" + u); } }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: (n: string) => (n === "cp_session" && state.token ? { value: state.token } : undefined), set: () => {}, delete: () => {} }) }));

const run = !!process.env.TEST_DATABASE_URL;
const suffix = randomBytes(4).toString("hex");

describe.skipIf(!run)("tenant isolation", async () => {
  const { prisma } = await import("@/lib/db");
  const { hashToken } = await import("@/lib/auth");
  const { getClinicContext, assertClinicAccess } = await import("@/lib/tenant");
  const { loadDataset } = await import("@/lib/dataset");
  const actions = await import("@/app/(app)/data-actions");
  const admin = await import("@/app/(app)/admin-actions");
  const { runImport } = await import("@/app/(app)/import/actions");
  const { ensurePlans } = await import("@/lib/demo/seed");

  type World = Awaited<ReturnType<typeof makeOrg>>;
  let A: World, B: World;

  async function makeOrg(tag: string) {
    const org = await prisma.organisation.create({ data: { name: `Org ${tag} ${suffix}` } });
    const user = await prisma.user.create({ data: { email: `${tag}-${suffix}@example.test`, name: `User ${tag}`, passwordHash: "x" } });
    const membership = await prisma.membership.create({ data: { userId: user.id, organisationId: org.id, role: "OWNER" } });
    const clinic = await prisma.clinic.create({ data: { organisationId: org.id, name: `Clinic ${tag}` } });
    const branch = await prisma.branch.create({ data: { clinicId: clinic.id, name: `Branch ${tag}` } });
    const service = await prisma.service.create({ data: { clinicId: clinic.id, name: `Secret Service ${tag}`, category: "General", price: "100.00" } });
    const channel = await prisma.channel.create({ data: { clinicId: clinic.id, name: `Channel ${tag}`, kind: "other" } });
    const enquiry = await prisma.enquiry.create({ data: { clinicId: clinic.id, receivedAt: new Date(), channelId: channel.id } });
    const review = await prisma.review.create({ data: { clinicId: clinic.id, platform: "google", rating: 2, date: new Date() } });
    const competitor = await prisma.competitor.create({ data: { clinicId: clinic.id, name: `Rival ${tag}` } });
    const txn = await prisma.transaction.create({ data: { clinicId: clinic.id, date: new Date(), gross: "500.00", paid: "500.00", serviceId: service.id } });
    return { org, user, membership, clinic, branch, service, channel, enquiry, review, competitor, txn };
  }
  async function loginAs(w: World, clinicId: string | null = w.clinic.id, role?: "VIEWER") {
    if (role) await prisma.membership.update({ where: { id: w.membership.id }, data: { role } });
    state.token = randomBytes(16).toString("hex");
    await prisma.session.create({ data: { tokenHash: hashToken(state.token), userId: w.user.id, organisationId: w.org.id, clinicId, expiresAt: new Date(Date.now() + 3600000) } });
  }
  const fd = (o: Record<string, string>) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f; };

  beforeAll(async () => {
    await ensurePlans(prisma);
    A = await makeOrg("a");
    B = await makeOrg("b");
  });
  afterAll(async () => {
    await prisma.organisation.deleteMany({ where: { id: { in: [A?.org.id, B?.org.id].filter(Boolean) as string[] } } });
    await prisma.user.deleteMany({ where: { email: { endsWith: `-${suffix}@example.test` } } });
    await prisma.$disconnect();
  });

  it("resolves only the user's own clinic", async () => {
    await loginAs(A);
    const { clinic } = await getClinicContext();
    expect(clinic.id).toBe(A.clinic.id);
  });

  it("a session forged to point at another organisation's clinic does not expose it", async () => {
    await loginAs(A, B.clinic.id);
    await expect(getClinicContext()).rejects.toThrow(/REDIRECT:\/onboarding/);
  });

  it("assertClinicAccess rejects foreign clinics", async () => {
    await loginAs(A);
    const { auth } = await getClinicContext();
    await expect(assertClinicAccess(auth, B.clinic.id)).rejects.toThrow();
    await expect(assertClinicAccess(auth, A.clinic.id)).resolves.toBe(A.clinic.id);
  });

  it("cannot update, delete or mark another organisation's records", async () => {
    await loginAs(A);
    await expect(actions.updateEnquiry(fd({ id: B.enquiry.id, status: "LOST" }))).rejects.toThrow();
    await actions.deleteCompetitor(fd({ id: B.competitor.id }));
    await actions.markReviewResponded(fd({ id: B.review.id }));
    await actions.updateTransaction(fd({ id: B.txn.id, paid: "0", refund: "500" })); // scoped update: silently matches nothing
    expect((await prisma.enquiry.findUnique({ where: { id: B.enquiry.id } }))!.status).toBe("NEW");
    expect(await prisma.competitor.findUnique({ where: { id: B.competitor.id } })).not.toBeNull();
    expect((await prisma.review.findUnique({ where: { id: B.review.id } }))!.responded).toBe(false);
    expect((await prisma.transaction.findUnique({ where: { id: B.txn.id } }))!.refund.toString()).toBe("0");
  });

  it("cannot attach another organisation's service, branch or channel to a new record", async () => {
    await loginAs(A);
    const before = await prisma.transaction.count({ where: { clinicId: A.clinic.id } });
    await expect(actions.addTransaction(fd({ date: "2026-12-01", gross: "100", serviceId: B.service.id }))).rejects.toThrow();
    await expect(actions.addEnquiry(fd({ receivedAt: "2026-12-01", channelId: B.channel.id }))).rejects.toThrow();
    await expect(actions.addExpense(fd({ date: "2026-12-01", category: "rent", amount: "10", paidAmount: "0", branchId: B.branch.id }))).rejects.toThrow();
    expect(await prisma.transaction.count({ where: { clinicId: A.clinic.id } })).toBe(before);
  });

  it("datasets and imports are scoped to the clinic", async () => {
    const ds = await loadDataset(prisma, A.clinic.id);
    const ids = JSON.stringify([ds.services, ds.channels, ds.enqs.map((e) => e.id), ds.txns.map((t) => t.id)]);
    for (const x of [B.service.id, B.channel.id, B.enquiry.id, B.txn.id]) expect(ids).not.toContain(x);
    await loginAs(A);
    const r = await runImport({ kind: "transactions", fileName: "t.csv", dryRun: true, mapping: { date: "d", gross: "g", service: "s" }, rows: [{ d: "2026-12-01", g: "100", s: "Secret Service b" }] });
    expect(r.valid).toBe(0);
    expect(r.errors[0].message).toMatch(/not found/);
  });

  it("cannot change roles in another organisation", async () => {
    await loginAs(A);
    await expect(admin.changeRole(fd({ id: B.membership.id, role: "VIEWER" }))).rejects.toThrow();
    await expect(admin.removeUser(fd({ id: B.membership.id }))).rejects.toThrow();
    expect(await prisma.membership.findUnique({ where: { id: B.membership.id } })).not.toBeNull();
  });

  it("role permissions are enforced: a viewer cannot edit", async () => {
    await loginAs(A, A.clinic.id, "VIEWER");
    await expect(actions.updateEnquiry(fd({ id: A.enquiry.id, status: "LOST" }))).rejects.toThrow(/permission/);
    await expect(runImport({ kind: "expenses", fileName: "x.csv", dryRun: true, mapping: {}, rows: [{}] })).rejects.toThrow(/permission/);
    await prisma.membership.update({ where: { id: A.membership.id }, data: { role: "OWNER" } });
  });

  it("a user with no session is refused", async () => {
    state.token = "";
    await expect(getClinicContext()).rejects.toThrow(/REDIRECT:\/login/);
  });
});
