"use client";

import type { SidebarItem } from "@apzhub/ui";
import { useMemo, useState, type ReactNode } from "react";

import { QepWorkspaceNav } from "@/components/shell/qep-workspace-nav";
import {
  resolveWorkspaceNavPresentation,
  type WorkspaceNavPresentation,
} from "@/lib/workbench/workspace-nav-presentation";

type NavEntry =
  | { readonly kind: "section"; readonly id: string; readonly label: string }
  | {
      readonly kind: "link";
      readonly id: string;
      readonly label: string;
      readonly active: boolean;
      readonly sectionId: string | null;
    };

function toEntries(items: readonly SidebarItem[]): readonly NavEntry[] {
  const entries: NavEntry[] = [];
  let sectionId: string | null = null;
  for (const item of items) {
    if (item.kind === "separator") continue;
    if (item.kind === "section") {
      sectionId = item.id;
      entries.push({ kind: "section", id: item.id, label: item.label });
      continue;
    }
    entries.push({
      kind: "link",
      id: item.id,
      label: item.label,
      active: item.active === true,
      sectionId,
    });
  }
  return entries;
}

function NavLink({
  item,
  onSelect,
  testIdPrefix,
}: {
  readonly item: Extract<NavEntry, { kind: "link" }>;
  readonly onSelect?: (id: string) => void;
  readonly testIdPrefix: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(item.id)}
      aria-current={item.active ? "page" : undefined}
      data-testid={`${testIdPrefix}-${item.id}`}
      data-implemented="true"
      className={
        item.active
          ? "rounded-md bg-[#0F172A] px-3 py-1.5 text-sm font-medium text-white"
          : "rounded-md px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100"
      }
    >
      {item.label}
    </button>
  );
}

function TabsNav({
  entries,
  onSelect,
  testIdPrefix,
}: {
  readonly entries: readonly NavEntry[];
  readonly onSelect?: (id: string) => void;
  readonly testIdPrefix: string;
}) {
  return (
    <nav
      className="flex flex-wrap gap-1"
      aria-label="Product"
      data-testid={testIdPrefix}
      data-presentation="tabs"
    >
      {entries
        .filter(
          (entry): entry is Extract<NavEntry, { kind: "link" }> =>
            entry.kind === "link",
        )
        .map((entry) => (
          <NavLink
            key={entry.id}
            item={entry}
            onSelect={onSelect}
            testIdPrefix={testIdPrefix}
          />
        ))}
    </nav>
  );
}

function GroupedNav({
  entries,
  onSelect,
  testIdPrefix,
}: {
  readonly entries: readonly NavEntry[];
  readonly onSelect?: (id: string) => void;
  readonly testIdPrefix: string;
}) {
  const groups = useMemo(() => {
    const result: {
      readonly id: string;
      readonly label: string;
      readonly links: readonly Extract<NavEntry, { kind: "link" }>[];
    }[] = [];
    let current: {
      id: string;
      label: string;
      links: Extract<NavEntry, { kind: "link" }>[];
    } | null = null;
    for (const entry of entries) {
      if (entry.kind === "section") {
        current = { id: entry.id, label: entry.label, links: [] };
        result.push(current);
        continue;
      }
      if (!current) {
        current = { id: "workspace", label: "Workspace", links: [] };
        result.push(current);
      }
      current.links.push(entry);
    }
    return result.filter((group) => group.links.length > 0);
  }, [entries]);

  const activeGroupId =
    groups.find((group) => group.links.some((link) => link.active))?.id ??
    groups[0]?.id;

  const [openId, setOpenId] = useState<string | undefined>(activeGroupId);

  return (
    <nav
      className="flex flex-col gap-2"
      aria-label="Product"
      data-testid={testIdPrefix}
      data-presentation="grouped"
    >
      <div className="flex flex-wrap gap-1">
        {groups.map((group) => {
          const selected = (openId ?? activeGroupId) === group.id;
          return (
            <button
              key={group.id}
              type="button"
              aria-expanded={selected}
              onClick={() => setOpenId(group.id)}
              className={
                selected
                  ? "rounded-md bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-950"
                  : "rounded-md px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
              }
              data-testid={`product-workspace-nav-group-${group.id}`}
            >
              {group.label}
            </button>
          );
        })}
      </div>
      {groups.map((group) =>
        (openId ?? activeGroupId) === group.id ? (
          <div key={`${group.id}-leaves`} className="flex flex-wrap gap-1">
            {group.links.map((link) => (
              <NavLink
                key={link.id}
                item={link}
                onSelect={onSelect}
                testIdPrefix={testIdPrefix}
              />
            ))}
          </div>
        ) : null,
      )}
    </nav>
  );
}

/**
 * Product owns the workspace: heading + contextual navigation + working surface.
 * Never a second application frame.
 */
export function ProductWorkspaceChrome({
  title,
  items,
  presentation,
  onSelect,
  tools,
  children,
  navTestIdPrefix = "product-workspace-nav",
}: {
  readonly title: string;
  readonly items: readonly SidebarItem[];
  readonly presentation?: WorkspaceNavPresentation;
  readonly onSelect?: (id: string) => void;
  readonly tools?: ReactNode;
  readonly children: ReactNode;
  readonly navTestIdPrefix?: string;
}) {
  const entries = toEntries(items);
  const mode = presentation ?? resolveWorkspaceNavPresentation(items);
  const hasNav = entries.some((entry) => entry.kind === "link");

  return (
    <div
      className="flex min-h-0 flex-1 flex-col"
      data-testid="product-workspace-chrome"
    >
      <div
        className={
          mode === "qep"
            ? "border-b border-[#E2E8F0] bg-white px-6 pt-4 lg:px-8"
            : "border-b border-[#E2E8F0] bg-white px-6 py-4 lg:px-8"
        }
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2
            className="text-[20px] font-semibold tracking-tight text-slate-950"
            data-testid="product-workspace-title"
          >
            {title}
          </h2>
          {tools ? (
            <div
              className="flex flex-wrap items-center gap-2"
              data-testid="product-workspace-tools"
            >
              {tools}
            </div>
          ) : null}
        </div>
        {hasNav ? (
          <div className="mt-3">
            {mode === "qep" ? (
              <QepWorkspaceNav
                items={items}
                onSelect={onSelect}
                testIdPrefix={navTestIdPrefix}
              />
            ) : mode === "grouped" ? (
              <GroupedNav
                entries={entries}
                onSelect={onSelect}
                testIdPrefix={navTestIdPrefix}
              />
            ) : (
              <TabsNav
                entries={entries}
                onSelect={onSelect}
                testIdPrefix={navTestIdPrefix}
              />
            )}
          </div>
        ) : null}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6 lg:px-8">{children}</div>
    </div>
  );
}
