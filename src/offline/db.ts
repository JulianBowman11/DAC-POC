import Dexie, { type Table } from 'dexie'
import type { Inspection, InspectionIssue, IssuePhoto, Pylon, SyncQueueItem, TowerType } from '../types/models'

export class InspectionDb extends Dexie {
  tenants!: Table<{ tenantId: string; tenantName: string }, string>
  towerTypes!: Table<TowerType, string>
  pylons!: Table<Pylon, string>
  inspections!: Table<Inspection, string>
  issues!: Table<InspectionIssue, string>
  photos!: Table<IssuePhoto, string>
  syncQueue!: Table<SyncQueueItem, string>

  constructor() {
    super('dac-inspection-db')

    this.version(1).stores({
      tenants: '&tenantId',
      towerTypes: '&towerTypeId, tenantId, updatedAt',
      pylons: '&pylonId, tenantId, towerTypeId',
      inspections: '&inspectionId, tenantId, pylonId, updatedAt, syncStatus',
      issues: '&issueId, tenantId, inspectionId, memberId, updatedAt, syncStatus',
      photos: '&photoId, tenantId, issueId, updatedAt, syncStatus',
      syncQueue: '&id, tenantId, entityType, createdAt, retries'
    })
  }
}

export const db = new InspectionDb()
