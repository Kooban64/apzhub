import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@apzhub/platform-identity/server", () => ({
  listPlatformTenants: vi.fn(async () => [
    {
      tenantId: "org-named",
      slug: "named",
      name: "Northwind",
      status: "active",
      metadata: {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ]),
}));

import { lookupCommerceInvitePublic } from "./commerce-invite";
import {
  acceptOrgMemberInvite,
  inviteOrgMember,
  resetOrgMemberStoreForTests,
} from "@/lib/iam/org-member-store";

describe("commerce invite public lookup", () => {
  afterEach(() => {
    resetOrgMemberStoreForTests();
  });

  it("omits organisation and RBAC identifiers from the public payload", async () => {
    const member = inviteOrgMember({
      organisationId: "org-named",
      email: "alex@example.com",
      personaRoleId: "role-org-admin",
      invitedBy: "owner-1",
    });
    const publicInvite = await lookupCommerceInvitePublic(member.inviteToken ?? "");
    expect(publicInvite).toMatchObject({
      email: "alex@example.com",
      organisationName: "Northwind",
      status: "invited",
    });
    expect(publicInvite).not.toHaveProperty("organisationId");
    expect(publicInvite).not.toHaveProperty("personaRoleId");
  });

  it("returns null for invalid tokens without leaking records", async () => {
    expect(await lookupCommerceInvitePublic("inv_does_not_exist")).toBeNull();
  });

  it("binds an existing user id on accept and consumes the token", () => {
    const member = inviteOrgMember({
      organisationId: "org-named",
      email: "existing@example.com",
      personaRoleId: "role-employee",
      invitedBy: "owner-1",
    });
    const accepted = acceptOrgMemberInvite({
      inviteToken: member.inviteToken ?? "",
      userId: "user-already-there",
      email: "existing@example.com",
    });
    expect(accepted.userId).toBe("user-already-there");
    expect(accepted.status).toBe("active");
    expect(accepted.inviteToken).toBeUndefined();
  });
});
