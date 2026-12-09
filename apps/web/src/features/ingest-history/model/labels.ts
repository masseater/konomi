import type { SignalKind } from "#/shared/config";

/** @hime5 web.ingest-history.labels.status-labels */
export const STATUS_LABELS = {
  unconnected: "まだつないでいない",
  waiting: "次の取り込みを待っている",
  synced: "取り込めている",
  rejected: "ログインが切れた。ログイン情報を入れ直す",
  failed: "取り込みに失敗した",
} as const;

export const SIGNAL_LABELS: Readonly<Record<SignalKind, string>> = {
  consumed: "見た・聴いた",
  endorsed: "高評価",
  collected: "保存",
  followed: "フォロー",
};
