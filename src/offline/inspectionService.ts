import { v4 as uuidv4 } from 'uuid'
import { offlineRepository } from './repository'
import type { Inspection, InspectionIssue, IssuePhoto, SyncQueueItem } from '../types/models'

function createQueueItem(tenantId: string, entityType: SyncQueueItem['entityType'], payload: Record<string, unknown>): SyncQueueItem {
  return {
    id: uuidv4(),
    tenantId,
    entityType,
    operation: 'upsert',
    payload: JSON.stringify(payload),
    createdAt: Date.now(),
    retries: 0
  }
}

export async function createInspection(inspection: Inspection) {
  await offlineRepository.saveInspection(inspection)
  await offlineRepository.enqueue(createQueueItem(inspection.tenantId, 'inspection', inspection as unknown as Record<string, unknown>))
}

export async function createIssue(issue: InspectionIssue) {
  await offlineRepository.saveIssue(issue)
  await offlineRepository.enqueue(createQueueItem(issue.tenantId, 'issue', issue as unknown as Record<string, unknown>))
}

export async function saveIssuePhoto(photo: IssuePhoto) {
  await offlineRepository.savePhoto(photo)
  await offlineRepository.enqueue(
    createQueueItem(photo.tenantId, 'photo', {
      photoId: photo.photoId,
      issueId: photo.issueId
    })
  )
}
