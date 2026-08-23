"use client";

import { Button } from "@apzhub/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { isTimeApiError } from "@/lib/time/errors";
import { formatElapsedClock } from "@/lib/time/format";
import { canCreateTimesheets, canManageTimesheets } from "@/lib/time/permissions";
import { timeQueryKeys } from "@/lib/time/query-keys";
import { timeDashboardPath } from "@/lib/time/routes";
import { listTimesheets, stopTimesheet } from "@/lib/time/time-api";
import { useTimePermissions } from "@/lib/time/use-time-permissions";

function useLiveElapsed(startedAt: string | undefined, active: boolean): string {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active || !startedAt) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [active, startedAt]);
  if (!active || !startedAt) return "00:00:00";
  const start = new Date(startedAt).getTime();
  if (Number.isNaN(start)) return "00:00:00";
  return formatElapsedClock(Math.max(0, Math.floor((now - start) / 1000)));
}

/**
 * Compact running timer in the APZHUB top bar.
 * Idle start/stop chrome belongs on the Time Product, not on every workspace.
 */
export function GlobalTimeTimer() {
  const permissions = useTimePermissions();
  const queryClient = useQueryClient();
  const canCreate = canCreateTimesheets(permissions);
  const canStop = canManageTimesheets(permissions);

  const runningQuery = useQuery({
    queryKey: timeQueryKeys.timesheets({
      perPage: 20,
      page: 1,
      sort: "updatedAt",
      order: "desc",
    }),
    queryFn: ({ signal }) =>
      listTimesheets(
        { perPage: 20, page: 1, sort: "updatedAt", order: "desc" },
        { signal },
      ),
    refetchInterval: 30_000,
    enabled: canCreate || canStop,
  });

  const running = useMemo(
    () => (runningQuery.data?.items ?? []).find((item) => item.status === "running"),
    [runningQuery.data?.items],
  );
  const elapsed = useLiveElapsed(running?.startedAt, Boolean(running));

  const stopMutation = useMutation({
    mutationFn: (id: string) => stopTimesheet(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: timeQueryKeys.all });
    },
  });

  if (!running || (!canCreate && !canStop)) return null;

  return (
    <div
      className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs"
      data-testid="global-time-timer"
      aria-label="Running timer"
    >
      <span
        className="font-mono tabular-nums text-[#2563EB]"
        data-testid="global-time-elapsed"
        aria-live="polite"
      >
        {elapsed}
      </span>
      {canStop ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={stopMutation.isPending}
          onClick={() => stopMutation.mutate(running.id)}
          data-testid="global-time-stop"
          className="h-7 px-2 text-xs"
        >
          Stop
        </Button>
      ) : null}
      <Link href={timeDashboardPath()} className="text-slate-600 hover:text-slate-950">
        Time
      </Link>
      {stopMutation.isError ? (
        <span className="text-[var(--color-destructive)]" role="alert">
          {isTimeApiError(stopMutation.error)
            ? stopMutation.error.message
            : "Could not stop timer."}
        </span>
      ) : null}
    </div>
  );
}
