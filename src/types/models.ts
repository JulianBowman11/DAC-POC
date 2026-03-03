export type SyncStatus = 'pending' | 'syncing' | 'synced' | 'failed'
export type InspectionStatus = 'draft' | 'in_progress' | 'completed'

export interface Tenant {
  tenantId: string
  tenantName: string
  subscriptionTier: 'starter' | 'professional' | 'enterprise'
  activeStatus: boolean
}

export interface TowerType {
  towerTypeId: string
  tenantId: string
  name: string
  version: string
  geometryJSON: string
  updatedAt: number
}

export interface Point2D {
  x: number
  y: number
}

export interface TowerMember {
  memberId: string
  towerTypeId: string
  startJointId: string
  endJointId: string
  groupLabel: string
  geometryData: {
    start: Point2D
    end: Point2D
  }
}

export interface Pylon {
  pylonId: string
  tenantId: string
  towerTypeId: string
  location: string
  assetNumber: string
}

export interface Inspection {
  inspectionId: string
  tenantId: string
  pylonId: string
  inspectorId: string
  timestamp: number
  status: InspectionStatus
  updatedAt: number
  syncStatus: SyncStatus
}

export interface InspectionIssue {
  issueId: string
  tenantId: string
  inspectionId: string
  memberId: string
  positionAlongBar: number
  issueType: 'corrosion' | 'crack' | 'deformation' | 'missing_bolt' | 'other'
  severity: 'low' | 'medium' | 'high' | 'critical'
  notes: string
  photoBlobReference?: string
  timestamp: number
  updatedAt: number
  syncStatus: SyncStatus
}

export interface IssuePhoto {
  photoId: string
  tenantId: string
  issueId: string
  mimeType: string
  blob: Blob
  createdAt: number
  updatedAt: number
  syncStatus: SyncStatus
}

export interface SyncQueueItem {
  id: string
  tenantId: string
  entityType: 'inspection' | 'issue' | 'photo'
  operation: 'upsert' | 'delete'
  payload: string
  createdAt: number
  retries: number
  lastError?: string
}

export interface GeometryModel {
  towerTypeId: string
  members: TowerMember[]
}
