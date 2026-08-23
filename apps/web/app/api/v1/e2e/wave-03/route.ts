/**
 * Wave 3 Playwright fixtures. Disabled unless E2E hooks are on and this is not
 * a real production runtime. Never log tokens.
 */

export const runtime = "nodejs";

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { desc, eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";

import { getDb, user, verification } from "@apzhub/config/db";

import { inviteOrgMember, listOrgMembers } from "@/lib/iam/org-member-store";

function fixturesAllowed(): boolean {
  return (
    process.env.NEXT_PUBLIC_E2E_TEST_HOOKS === "true" &&
    process.env.NODE_ENV !== "production"
  );
}

function forbidden() {
  return NextResponse.json({ error: { code: "NOT_FOUND" } }, { status: 404 });
}

const FIXTURE_ORG = "org-wave03-invite";

function capturedTokenForEmail(email: string): string | null {
  const candidates = [
    join(process.cwd(), "apps/web/.data/auth-mail/last.json"),
    join(process.cwd(), ".data/auth-mail/last.json"),
  ];
  for (const path of candidates) {
    if (!existsSync(path)) continue;
    try {
      const parsed = JSON.parse(readFileSync(path, "utf8")) as {
        to?: string;
        url?: string;
      };
      if (parsed.to?.toLowerCase() !== email || !parsed.url) continue;
      const url = new URL(parsed.url);
      return url.searchParams.get("token");
    } catch {
      continue;
    }
  }
  return null;
}

export async function GET(request: NextRequest) {
  if (!fixturesAllowed()) return forbidden();
  const op = request.nextUrl.searchParams.get("op");
  const email = request.nextUrl.searchParams.get("email")?.trim().toLowerCase() ?? "";
  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: { code: "VALIDATION_FAILED" } }, { status: 400 });
  }

  const db = getDb();
  if (op === "user-count") {
    const rows = await db
      .select({ id: user.id })
      .from(user)
      .where(eq(user.email, email));
    return NextResponse.json({ data: { count: rows.length } });
  }

  if (op === "verification-token") {
    const captured = capturedTokenForEmail(email);
    if (captured) {
      return NextResponse.json({ data: { token: captured, expired: false } });
    }
    const rows = await db
      .select({
        value: verification.value,
        expiresAt: verification.expiresAt,
        identifier: verification.identifier,
      })
      .from(verification)
      .orderBy(desc(verification.expiresAt))
      .limit(25);
    const row = rows.find((item) => item.identifier.toLowerCase().includes(email));
    if (!row) {
      return NextResponse.json({ data: { token: null } });
    }
    return NextResponse.json({
      data: {
        token: row.value,
        expired: row.expiresAt.getTime() <= Date.now(),
      },
    });
  }

  return NextResponse.json({ error: { code: "VALIDATION_FAILED" } }, { status: 400 });
}

export async function POST(request: NextRequest) {
  if (!fixturesAllowed()) return forbidden();
  const body = (await request.json()) as {
    op?: string;
    email?: string;
    organisationId?: string;
  };
  if (body.op !== "create-invite") {
    return NextResponse.json({ error: { code: "VALIDATION_FAILED" } }, { status: 400 });
  }
  const email = body.email?.trim().toLowerCase() ?? "";
  if (!email.includes("@")) {
    return NextResponse.json({ error: { code: "VALIDATION_FAILED" } }, { status: 400 });
  }
  const organisationId = body.organisationId?.trim() || FIXTURE_ORG;
  const existing = listOrgMembers({ organisationId }).find(
    (row) => row.email === email && row.status === "invited" && row.inviteToken,
  );
  if (existing?.inviteToken) {
    return NextResponse.json({ data: { token: existing.inviteToken } });
  }
  const member = inviteOrgMember({
    organisationId,
    email,
    personaRoleId: "role-employee",
    invitedBy: "wave-03-e2e",
  });
  return NextResponse.json({ data: { token: member.inviteToken } });
}
