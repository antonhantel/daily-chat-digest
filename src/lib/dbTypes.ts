export type Priority = "high" | "medium" | "low" | "muted";

export type GroupSetting = {
  id: string;
  user_id: string;
  whatsapp_group_jid: string;
  group_name: string | null;
  priority: Priority;
  include_in_digest: boolean;
};

export type SummaryRow = {
  id: string;
  user_id: string;
  group_jid: string;
  group_name: string | null;
  summary_date: string; // YYYY-MM-DD
  summary_type: "daily_group" | "daily_overall";
  period_start: string;
  period_end: string;
  message_count: number | null;
  summary_data: any; // jsonb
  importance_score: number | null;
  model: string | null;
  created_at: string;
};
