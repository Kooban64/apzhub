"use client";

import type { SidebarItem } from "@apzhub/ui";
import { Ellipsis } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  isQepHeadingLandingLeafId,
  isQepOverflowSectionId,
  isQepPrimarySectionId,
  resolveQepSectionLandingId,
} from "@/lib/workbench/compose-qep-sidebars";

type NavLink = {
  readonly id: string;
  readonly label: string;
  readonly active: boolean;
};

type NavGroup = {
  readonly id: string;
  readonly label: string;
  readonly links: readonly NavLink[];
};

function toGroups(items: readonly SidebarItem[]): readonly NavGroup[] {
  const groups: NavGroup[] = [];
  let current: { id: string; label: string; links: NavLink[] } | null = null;
  for (const item of items) {
    if (item.kind === "separator") continue;
    if (item.kind === "section") {
      current = { id: item.id, label: item.label, links: [] };
      groups.push(current);
      continue;
    }
    if (!current) {
      current = { id: "workspace", label: "Workspace", links: [] };
      groups.push(current);
    }
    current.links.push({
      id: item.id,
      label: item.label,
      active: item.active === true,
    });
  }
  return groups.filter((group) => group.links.length > 0);
}

function headingClass(selected: boolean): string {
  return selected
    ? "shrink-0 whitespace-nowrap rounded-md bg-[#0F172A] px-3 py-1.5 text-sm font-medium text-white"
    : "shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50";
}

function leafClass(active: boolean): string {
  return active
    ? "shrink-0 whitespace-nowrap px-2.5 py-1 text-xs font-medium text-slate-800 shadow-[inset_0_-1.5px_0_0_#64748b]"
    : "shrink-0 whitespace-nowrap px-2.5 py-1 text-xs text-slate-600 hover:text-slate-800";
}

/**
 * QEP product navigation: six primary headings navigate to landings.
 * Insights / Settings sit in a compact More overflow. Secondary is the
 * active section's working concepts, not a flattened catalogue.
 */
export function QepWorkspaceNav({
  items,
  onSelect,
  testIdPrefix,
}: {
  readonly items: readonly SidebarItem[];
  readonly onSelect?: (id: string) => void;
  readonly testIdPrefix: string;
}) {
  const groups = useMemo(() => toGroups(items), [items]);
  const primary = groups.filter((group) => isQepPrimarySectionId(group.id));
  const overflow = groups.filter((group) => isQepOverflowSectionId(group.id));
  const selectedPrimary =
    primary.find((group) => group.links.some((link) => link.active)) ?? null;
  const overflowActive = overflow.some((group) =>
    group.links.some((link) => link.active),
  );
  const landingId = selectedPrimary
    ? resolveQepSectionLandingId(selectedPrimary.id, items)
    : null;
  const workLinks = selectedPrimary
    ? selectedPrimary.links.filter((link) => !isQepHeadingLandingLeafId(link.id))
    : [];
  const secondary =
    selectedPrimary &&
    (workLinks.length > 1 || (workLinks.length === 1 && workLinks[0]?.id !== landingId))
      ? workLinks
      : [];

  return (
    <nav
      className="flex flex-col"
      aria-label="Product"
      data-testid={testIdPrefix}
      data-presentation="qep"
    >
      <div className="flex min-w-0 items-center gap-1">
        <div
          className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:thin]"
          data-testid="qep-workspace-nav-primary"
          data-layout="scroll"
        >
          {primary.map((group) => {
            const selected = selectedPrimary?.id === group.id;
            const landingId = resolveQepSectionLandingId(group.id, items);
            return (
              <button
                key={group.id}
                type="button"
                aria-current={selected ? "true" : undefined}
                onClick={() => {
                  if (landingId) onSelect?.(landingId);
                }}
                className={headingClass(selected)}
                data-testid={`product-workspace-nav-group-${group.id}`}
              >
                {group.label}
              </button>
            );
          })}
        </div>
        {overflow.length > 0 ? (
          <MoreMenu
            groups={overflow}
            active={overflowActive}
            onSelect={onSelect}
            testIdPrefix={testIdPrefix}
          />
        ) : null}
      </div>
      {secondary.length > 0 && selectedPrimary ? (
        <div
          className="-mx-6 mt-3 bg-[#F1F5F9] px-6 py-2 lg:-mx-8 lg:px-8"
          data-testid="qep-workspace-nav-secondary"
          data-context-band="true"
          data-layout="scroll"
          aria-label={`${selectedPrimary.label} destinations`}
        >
          <div
            className="flex min-w-0 gap-1 overflow-x-auto [scrollbar-width:thin]"
            data-testid="qep-workspace-nav-secondary-scroller"
          >
            {secondary.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => onSelect?.(link.id)}
                aria-current={link.active ? "page" : undefined}
                data-testid={`${testIdPrefix}-${link.id}`}
                data-implemented="true"
                className={leafClass(link.active)}
              >
                {link.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </nav>
  );
}

function MoreMenu({
  groups,
  active,
  onSelect,
  testIdPrefix,
}: {
  readonly groups: readonly NavGroup[];
  readonly active: boolean;
  readonly onSelect?: (id: string) => void;
  readonly testIdPrefix: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative shrink-0" ref={rootRef}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-current={active ? "true" : undefined}
        data-testid="product-workspace-nav-more"
        onClick={() => setOpen((value) => !value)}
        className={
          active
            ? "inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1.5 text-sm font-medium text-slate-700"
            : "inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-sm text-slate-500 hover:bg-slate-50 hover:text-slate-700"
        }
      >
        <Ellipsis className="h-4 w-4" aria-hidden />
        More
      </button>
      {open ? (
        <div
          className="absolute right-0 z-30 mt-1 w-56 overflow-hidden rounded-md border border-[#E2E8F0] bg-white py-1 shadow-md"
          role="menu"
          aria-label="More"
        >
          {groups.map((group) => (
            <div key={group.id}>
              <p className="px-3 py-1.5 text-[10px] font-medium uppercase tracking-wide text-slate-500">
                {group.label}
              </p>
              {group.links.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  role="menuitem"
                  aria-current={link.active ? "page" : undefined}
                  data-testid={`${testIdPrefix}-${link.id}`}
                  className={
                    link.active
                      ? "block w-full px-3 py-1.5 text-left text-sm font-medium text-slate-950"
                      : "block w-full px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-50"
                  }
                  onClick={() => {
                    setOpen(false);
                    onSelect?.(link.id);
                  }}
                >
                  {link.label}
                </button>
              ))}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
