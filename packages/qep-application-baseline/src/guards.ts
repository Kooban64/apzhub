import type {
  ApplicationBaselineVersion,
  DocumentationConflict,
  DocumentationItem,
  DocumentationSet,
  ProvenanceRecord,
} from "./models";
import type {
  RecordHumanAcceptanceCommand,
  RecordHumanAcceptanceOfDocumentationCommand,
  RecordHumanAcceptanceOfIntentCommand,
  RecordHumanAcceptanceOfQualityContextCommand,
} from "./commands";
import type { QualityContextRef } from "./models";
import type { DocumentationLocator } from "./locators";
import type {
  ActorKind,
  ApplicationEnvironmentCategory,
  AuthorityState,
  ConditionState,
  EnvironmentSafetyClass,
  ProvenanceKind,
} from "./vocabulary";

export function assertDistinctConditionAndAuthority(
  condition: ConditionState,
  authority: AuthorityState,
): void {
  if ((condition as string) === (authority as string)) {
    throw new Error("application_baseline.condition_authority_collision");
  }
}

export function assertAcceptedPartialIsValid(
  authority: AuthorityState,
  condition: ConditionState,
): void {
  if (authority === "accepted" && condition === "partial") return;
  if (authority === "provisional" && condition === "complete") return;
  if (authority !== "accepted" || condition !== "complete") return;
}

export function assertActorMayEstablishAccepted(input: {
  readonly actorKind: ActorKind;
  readonly permission?: string;
}): void {
  if (input.actorKind !== "human") {
    throw new Error("application_baseline.accepted.human_only");
  }
  if (input.permission && input.permission !== "qep.baseline.accept") {
    throw new Error("application_baseline.accepted.permission_required");
  }
}

export function assertHumanAcceptanceCommand(
  command: RecordHumanAcceptanceCommand,
): void {
  if (command.actorKind !== "human") {
    throw new Error("application_baseline.accepted.human_only");
  }
}

export function assertHumanAcceptanceOfIntentCommand(
  command: RecordHumanAcceptanceOfIntentCommand,
): void {
  if (command.actorKind !== "human") {
    throw new Error("application_baseline.accepted.human_only");
  }
}

export function assertHumanAcceptanceOfDocumentationCommand(
  command: RecordHumanAcceptanceOfDocumentationCommand,
): void {
  if (command.actorKind !== "human") {
    throw new Error("application_baseline.accepted.human_only");
  }
}

export function assertHumanAcceptanceOfQualityContextCommand(
  command: RecordHumanAcceptanceOfQualityContextCommand,
): void {
  if (command.actorKind !== "human") {
    throw new Error("application_baseline.accepted.human_only");
  }
}

export function assertAllFiveHumanAcceptanceRetired(): never {
  throw new Error("application_baseline.human_acceptance.retired");
}

export function assertNamedFacetNotAlreadyAccepted(
  authority: AuthorityState,
  facet: "documentation" | "quality_context",
): void {
  if (authority === "accepted") {
    throw new Error(`application_baseline.${facet}.already_accepted`);
  }
}

export function assertDocumentationSetMayBeHumanAccepted(
  set: DocumentationSet | undefined,
): DocumentationSet {
  if (!set || set.members.length === 0) {
    throw new Error("application_baseline.documentation.members_required");
  }
  assertSetHistoryPinned(set);
  return set;
}

export function assertQualityContextMayBeHumanAccepted(
  objects: readonly QualityContextRef[],
): void {
  if (objects.length === 0) {
    throw new Error("application_baseline.quality_context.objects_required");
  }
}

export function assertAcceptedFacetPayloadImmutable(authority: AuthorityState): void {
  if (authority === "accepted") {
    throw new Error("application_baseline.facet.accepted_immutable");
  }
}

export function assertProvenanceNotErased(
  existing: readonly ProvenanceRecord[],
  next: readonly ProvenanceRecord[],
): void {
  for (const record of existing) {
    const preserved = next.some(
      (candidate) =>
        candidate.kind === record.kind &&
        candidate.recordedAt === record.recordedAt &&
        candidate.actorId === record.actorId,
    );
    if (!preserved) {
      throw new Error("application_baseline.provenance.erased");
    }
  }
}

export function appendHumanAcceptanceProvenance(
  existing: readonly ProvenanceRecord[],
  recordedAt: string,
  actorId: string,
): readonly ProvenanceRecord[] {
  return [
    ...existing,
    { kind: "HUMAN-ACCEPTED", recordedAt, actorId, actorKind: "human" },
  ];
}

export function assertLocatorDoesNotEstablishAcceptance(
  locator: DocumentationLocator,
  authority: AuthorityState,
): void {
  if (locator.kind === "source_discovered" && authority === "accepted") {
    throw new Error("application_baseline.discovery_is_not_acceptance");
  }
}

export function assertCreateItemDoesNotAccept(
  authority: AuthorityState | undefined,
): void {
  if (authority === "accepted") {
    throw new Error("application_baseline.ingest_is_not_acceptance");
  }
}

export function assertAiProposalDoesNotAccept(
  provenanceKind: ProvenanceKind,
  authority: AuthorityState,
): void {
  if (provenanceKind === "AI-PROPOSED" && authority === "accepted") {
    throw new Error("application_baseline.ai_proposal_is_not_acceptance");
  }
}

export function assertMembershipMutationAllowed(
  status: ApplicationBaselineVersion["status"],
): void {
  if (status === "accepted" || status === "superseded") {
    throw new Error("application_baseline.membership.immutable_after_accept");
  }
}

export function mayRepresentOverallApplicationQualityPosition(
  version: Pick<ApplicationBaselineVersion, "status" | "current" | "facets">,
): boolean {
  return (
    version.status === "accepted" &&
    version.current &&
    version.facets.intent.authority === "accepted"
  );
}

export function safetyClassForEnvironmentCategory(
  category: ApplicationEnvironmentCategory,
): EnvironmentSafetyClass | null {
  if (category === "development") return "DEVELOPMENT";
  if (category === "staging") return "STAGING";
  if (category === "production") return "PRODUCTION";
  return null;
}

export function assertEnvironmentCannotImpersonateProduction(
  category: ApplicationEnvironmentCategory,
): void {
  if (category === "test" || category === "custom") {
    const impersonating = safetyClassForEnvironmentCategory(category);
    if (impersonating === "PRODUCTION") {
      throw new Error("application_baseline.environment.production_impersonation");
    }
  }
}

export function assertConflictNotMerged(conflict: DocumentationConflict): void {
  if (conflict.itemIdA === conflict.itemIdB) {
    throw new Error("application_baseline.conflict.requires_two_items");
  }
}

export function assertItemNotSilentlyAccepted(item: DocumentationItem): void {
  assertLocatorDoesNotEstablishAcceptance(item.locator, item.authority);
  const latest = item.provenance[item.provenance.length - 1];
  if (latest) {
    assertAiProposalDoesNotAccept(latest.kind, item.authority);
  }
}

export function assertSetHistoryPinned(set: DocumentationSet): void {
  for (const member of set.members) {
    if (!member.pin.revisionIdentity || !member.pin.pinnedAt) {
      throw new Error("application_baseline.set.pin_required");
    }
    if (
      member.pin.locator.kind === "platform_document" &&
      !("versionId" in member.pin.locator)
    ) {
      throw new Error("application_baseline.pin.must_not_live_follow");
    }
    assertLocatorDoesNotLiveFollow(member.pin.locator);
  }
}

export function assertLocatorDoesNotLiveFollow(locator: DocumentationLocator): void {
  const record = locator as DocumentationLocator & {
    readonly currentVersionId?: string;
  };
  if (record.currentVersionId !== undefined) {
    throw new Error("application_baseline.pin.must_not_live_follow");
  }
  if (locator.kind === "platform_document" && !locator.versionId) {
    throw new Error("application_baseline.pin.must_not_live_follow");
  }
}
