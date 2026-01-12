import { supabase } from "./supabaseClient";
import type { GroupSetting, SummaryRow } from "./dbTypes";

export async function requireUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error("Not authenticated");
  return data.user.id;
}

export async function fetchChatList(userId: string): Promise<GroupSetting[]> {
  const { data, error } = await supabase
    .from("group_settings")
    .select("id,user_id,whatsapp_group_jid,group_name,priority,include_in_digest")
    .eq("user_id", userId)
    .eq("include_in_digest", true)
    .order("group_name", { ascending: true });

  if (error) throw error;
  return (data ?? []) as GroupSetting[];
}

async function fetchOverallDigestExact(userId: string, isoDate: string): Promise<SummaryRow | null> {
  const { data, error } = await supabase
    .from("summaries")
    .select("*")
    .eq("user_id", userId)
    .eq("summary_type", "daily_overall")
    .eq("group_jid", "__overall__")
    .eq("summary_date", isoDate)
    .limit(1);

  if (error) throw error;
  return (data?.[0] as SummaryRow) ?? null;
}

async function fetchOverallDigestOnOrBefore(userId: string, isoDate: string): Promise<SummaryRow | null> {
  const { data, error } = await supabase
    .from("summaries")
    .select("*")
    .eq("user_id", userId)
    .eq("summary_type", "daily_overall")
    .eq("group_jid", "__overall__")
    .lte("summary_date", isoDate)
    .order("summary_date", { ascending: false })
    .limit(1);

  if (error) throw error;
  return (data?.[0] as SummaryRow) ?? null;
}

async function fetchLatestOverallDigest(userId: string): Promise<SummaryRow | null> {
  const { data, error } = await supabase
    .from("summaries")
    .select("*")
    .eq("user_id", userId)
    .eq("summary_type", "daily_overall")
    .eq("group_jid", "__overall__")
    .order("summary_date", { ascending: false })
    .limit(1);

  if (error) throw error;
  return (data?.[0] as SummaryRow) ?? null;
}

export async function fetchOverallDigestWithFallback(
  userId: string,
  isoDate: string
): Promise<{ row: SummaryRow | null; usedDate: string | null; requestedDate: string }> {
  const exact = await fetchOverallDigestExact(userId, isoDate);
  if (exact) return { row: exact, usedDate: exact.summary_date, requestedDate: isoDate };

  const onOrBefore = await fetchOverallDigestOnOrBefore(userId, isoDate);
  if (onOrBefore) return { row: onOrBefore, usedDate: onOrBefore.summary_date, requestedDate: isoDate };

  const latest = await fetchLatestOverallDigest(userId);
  if (latest) return { row: latest, usedDate: latest.summary_date, requestedDate: isoDate };

  return { row: null, usedDate: null, requestedDate: isoDate };
}

export async function fetchGroupSummary(
  userId: string,
  groupJid: string,
  isoDate: string
): Promise<SummaryRow | null> {
  const { data, error } = await supabase
    .from("summaries")
    .select("*")
    .eq("user_id", userId)
    .eq("summary_type", "daily_group")
    .eq("group_jid", groupJid)
    .eq("summary_date", isoDate)
    .limit(1);

  if (error) throw error;
  return (data?.[0] as SummaryRow) ?? null;
}

export async function fetchGroupSummariesForDate(
  userId: string,
  isoDate: string
): Promise<SummaryRow[]> {
  const { data, error } = await supabase
    .from("summaries")
    .select("*")
    .eq("user_id", userId)
    .eq("summary_type", "daily_group")
    .eq("summary_date", isoDate)
    .order("importance_score", { ascending: false });

  if (error) throw error;
  return (data ?? []) as SummaryRow[];
}
