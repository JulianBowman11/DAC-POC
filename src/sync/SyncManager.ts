import { db } from '../offline/db'
import { offlineRepository } from '../offline/repository'
import type { ApiService } from '../services/apiService'
import type { SyncService } from '../services/syncService'
import type { SyncQueueItem } from '../types/models'

export class DataverseSyncService implements SyncService {
  private readonly apiService: ApiService

  constructor(apiService: ApiService) {
    this.apiService = apiService
  }

  async processQueue(items: SyncQueueItem[]): Promise<Array<{ id: string; success: boolean; error?: string }>> {
    const results: Array<{ id: string; success: boolean; error?: string }> = []

    for (const item of items) {
      try {
        const payload = JSON.parse(item.payload) as Record<string, unknown>

        if (item.entityType === 'inspection') {
          await this.apiService.upsertInspection(item.tenantId, payload as never)
        }

        if (item.entityType === 'issue') {
          await this.apiService.upsertIssue(item.tenantId, payload as never)
        }

        if (item.entityType === 'photo') {
          const photo = await db.photos.where({ photoId: payload.photoId as string, tenantId: item.tenantId }).first()
          if (!photo) {
            throw new Error('Photo not found for sync')
          }
          await this.apiService.uploadIssuePhoto(item.tenantId, payload.issueId as string, photo)
        }

        results.push({ id: item.id, success: true })
      } catch (error) {
        results.push({ id: item.id, success: false, error: (error as Error).message })
      }
    }

    return results
  }
}

export class SyncManager {
  private isSyncing = false
  private readonly tenantId: string
  private readonly syncService: SyncService
  private readonly onStatus: (state: 'idle' | 'syncing' | 'error') => void
  private readonly onQueueSize: (size: number) => void
  private readonly onSyncTime: (time: number) => void

  constructor(
    tenantId: string,
    syncService: SyncService,
    onStatus: (state: 'idle' | 'syncing' | 'error') => void,
    onQueueSize: (size: number) => void,
    onSyncTime: (time: number) => void
  ) {
    this.tenantId = tenantId
    this.syncService = syncService
    this.onStatus = onStatus
    this.onQueueSize = onQueueSize
    this.onSyncTime = onSyncTime
  }

  async syncNow() {
    if (this.isSyncing || !navigator.onLine) {
      return
    }

    this.isSyncing = true
    this.onStatus('syncing')

    const queue = await offlineRepository.getQueue(this.tenantId)
    this.onQueueSize(queue.length)

    if (queue.length === 0) {
      this.onStatus('idle')
      this.isSyncing = false
      return
    }

    const result = await this.syncService.processQueue(queue)

    let hasError = false

    for (const itemResult of result) {
      const queueItem = queue.find((entry) => entry.id === itemResult.id)
      if (!queueItem) {
        continue
      }

      if (itemResult.success) {
        await offlineRepository.dequeue(queueItem.id)
      } else {
        hasError = true
        await offlineRepository.updateQueueItem({
          ...queueItem,
          retries: queueItem.retries + 1,
          lastError: itemResult.error
        })
      }
    }

    const remainingQueue = await offlineRepository.getQueue(this.tenantId)
    this.onQueueSize(remainingQueue.length)
    this.onStatus(hasError ? 'error' : 'idle')
    this.onSyncTime(Date.now())
    this.isSyncing = false
  }
}
