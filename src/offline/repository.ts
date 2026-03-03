import { db } from './db'
import type { Inspection, InspectionIssue, IssuePhoto, Pylon, SyncQueueItem, TowerType } from '../types/models'

export const offlineRepository = {
  async getTowerType(towerTypeId: string, tenantId: string): Promise<TowerType | undefined> {
    return db.towerTypes.where({ towerTypeId, tenantId }).first()
  },

  async saveTowerType(towerType: TowerType) {
    await db.towerTypes.put(towerType)
  },

  async listPylons(tenantId: string): Promise<Pylon[]> {
    return db.pylons.where({ tenantId }).toArray()
  },

  async savePylon(pylon: Pylon) {
    await db.pylons.put(pylon)
  },

  async saveInspection(inspection: Inspection) {
    await db.inspections.put(inspection)
  },

  async getInspection(inspectionId: string, tenantId: string): Promise<Inspection | undefined> {
    return db.inspections.where({ inspectionId, tenantId }).first()
  },

  async listInspectionIssues(inspectionId: string, tenantId: string): Promise<InspectionIssue[]> {
    return db.issues.where({ inspectionId, tenantId }).toArray()
  },

  async saveIssue(issue: InspectionIssue) {
    await db.issues.put(issue)
  },

  async savePhoto(photo: IssuePhoto) {
    await db.photos.put(photo)
  },

  async getPhoto(photoId: string, tenantId: string): Promise<IssuePhoto | undefined> {
    return db.photos.where({ photoId, tenantId }).first()
  },

  async enqueue(item: SyncQueueItem) {
    await db.syncQueue.put(item)
  },

  async dequeue(itemId: string) {
    await db.syncQueue.delete(itemId)
  },

  async updateQueueItem(item: SyncQueueItem) {
    await db.syncQueue.put(item)
  },

  async getQueue(tenantId: string): Promise<SyncQueueItem[]> {
    return db.syncQueue.where({ tenantId }).sortBy('createdAt')
  }
}
