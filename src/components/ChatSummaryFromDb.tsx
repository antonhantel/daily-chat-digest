"use client";

import { useEffect, useState } from "react";
import type { SummaryRow } from "@/lib/dbTypes";
import { requireUserId, fetchGroupSummary } from "@/lib/digestQueries";

type Props = {
  isoDate: string;
  groupJid: string;
  groupName?: string | null;
};

export default function ChatSummaryFromDb({ isoDate, groupJid, groupName }: Props) {
  const [loading, setLoading] = useState(true);
  const [row, setRow] = useState<SummaryRow | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        setLoading(true);
        setError(null);
        const userId = await requireUserId();
        const res = await fetchGroupSummary(userId, groupJid, isoDate);
        if (cancelled) return;
        setRow(res);
      } catch (e: any) {
        if (cancelled) return;
        setError(e?.message ?? "Failed to load chat summary");
        setRow(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [isoDate, groupJid]);

  if (loading) return <div className="rounded-xl border bg-white p-6 text-sm text-muted-foreground">Loading…</div>;
  if (error) return <div className="rounded-xl border bg-white p-6 text-sm text-red-600">{error}</div>;
  if (!row) return <div className="rounded-xl border bg-white p-6 text-sm text-muted-foreground">No summary for this chat/date.</div>;

  const sd = row.summary_data ?? {};
  const summary = typeof sd.summary === "string" ? sd.summary : "";
  const keyPoints = Array.isArray(sd.key_points) ? sd.key_points : [];
  const actionItems = Array.isArray(sd.action_items) ? sd.action_items : [];

  return (
    <div className="rounded-xl border bg-white p-6">
      <div className="mb-3">
        <div className="text-base font-semibold">{groupName ?? row.group_name ?? "Chat"}</div>
        <div className="text-xs text-muted-foreground">{isoDate}</div>
      </div>

      {summary ? <div className="whitespace-pre-line text-sm leading-6">{summary}</div> : null}

      {keyPoints.length ? (
        <div className="mt-4">
          <div className="text-xs font-semibold uppercase text-muted-foreground">Key points</div>
          <ul className="mt-2 list-disc pl-5 text-sm">
            {keyPoints.map((k: any, i: number) => <li key={i}>{String(k)}</li>)}
          </ul>
        </div>
      ) : null}

      {actionItems.length ? (
        <div className="mt-4">
          <div className="text-xs font-semibold uppercase text-muted-foreground">Action items</div>
          <ul className="mt-2 list-disc pl-5 text-sm">
            {actionItems.map((a: any, i: number) => <li key={i}>{String(a)}</li>)}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
