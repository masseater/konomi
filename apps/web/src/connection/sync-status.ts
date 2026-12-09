/** @hime5 web.connection.sync-status.sync-status */
export const SYNC_STATUS = {
  waiting: "waiting",
  synced: "synced",
  rejected: "rejected",
  failed: "failed",
} as const;

export const SYNC_STATUSES = [
  SYNC_STATUS.waiting,
  SYNC_STATUS.synced,
  SYNC_STATUS.rejected,
  SYNC_STATUS.failed,
] as const;

/** @hime5 web.connection.sync-status.never-synced */
export const NEVER_SYNCED = 0;

export type SyncStatus = (typeof SYNC_STATUSES)[number];
