import type { SyncQueueItem } from '../types/models'

export interface SyncService {
  processQueue(items: SyncQueueItem[]): Promise<Array<{ id: string; success: boolean; error?: string }>>
}
