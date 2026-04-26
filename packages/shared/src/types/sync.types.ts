export type SyncStatus = 'synced' | 'pending_push' | 'pending_delete';

export interface SyncableRecord {
  sync_status: SyncStatus;
  updated_at: string;   // ISO 8601
  device_id: string;
}
