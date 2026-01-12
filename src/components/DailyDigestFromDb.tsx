"use client";

import { useEffect, useMemo, useState } from "react";
import type { SummaryRow } from "@/lib/dbTypes";
import { requireUserId, fetchOverallDigestWithFallback, fetchGroupSummariesForDate } from "@/lib/digestQueries";

type Props = {
  isoDate: string; // YYYY-MM-DD from date picker
};

export default function DailyDigestFromDb({ isoDate }: Props) {
  const [loading, setLoading] = useState(true);
  const [overall, setOverall] = useState<SummaryRow | null>(null);
  const [groupsForDate, setGroupsForDate] = useState<SummaryRow[]>([]);
  const [requestedDate, setRequestedDate] = useState(isoDate);
  const [usedDate, setUsedDate] = useState<string | null>(isoDate);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        setLoading(true);
        setError(null);
        setRequestedDate(isoDate);

        const userId = await requireUserId();
        const overallRes = await fetchOverallDigestWithFallback(userId, isoDate);

        if (cancelled) return;

        setOverall(overallRes.row);
        setUsedDate(overallRes.usedDate);

        // If we're showing a fallback date, load group summaries for THAT date so counts look right
        const dateToUse = overallRes.usedDate ?? isoDate;
        const groupRows = await fetchGroupSummariesForDate(userId, dateToUse);

        if (cancelled) return;
        setGroupsForDate(groupRows);
      } catch (e: any) {
        if (cancelled) return;
        setError(e?.message ?? "Failed to load digest");
        setOverall(null);
        setGroupsForDate([]);
        setUsedDate(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [isoDate]);

  const digestText = useMemo(() => {
    if (!overall) return "";

    const sd = overall.summary_data ?? {};
    const summary = typeof sd.summary === "string" ? sd.summary.trim() : "";

    // If the backend stored a fully formatted digest string, use it as-is.
    if (summary.includes("\n") || summary.startsWith("📱")) return summary;

    const msgCount = overall.message_count ?? 0;
    const chatCount = groupsForDate.length;

    const lines: string[] = [];
    lines.push(`📱 Today was a busy day across ${chatCount} chats with ${msgCount} messages.`);
    if (summary) lines.push(summary);

    const highlights = Array.isArray(sd.highlights) ? sd.highlights : [];
    for (const h of highlights) {
      if (typeof h === "string" && h.trim()) lines.push(h.trim());
    }

    return lines.join("\n");
  }, [overall, groupsForDate]);

  if (loading) {
    return <div className="rounded-xl border bg-white p-6 text-sm text-muted-foreground">Loading digest…</div>;
  }

  if (error) {
    return <div className="rounded-xl border bg-white p-6 text-sm text-red-600">{error}</div>;
  }

  if (!overall) {
    return <div className="rounded-xl border bg-white p-6 text-sm text-muted-foreground">No digest available.</div>;
  }

  return (
    <div className="rounded-xl border bg-white p-6">
      {usedDate && usedDate !== requestedDate ? (
        <div className="mb-3 text-xs text-muted-foreground">
          Showing digest for <span className="font-medium">{usedDate}</span> (no digest found for {requestedDate})
        </div>
      ) : null}

      <div className="whitespace-pre-line text-sm leading-6">{digestText}</div>
    </div>
  );
}
