import type { ApiService } from './apiService'
import type { Inspection, InspectionIssue, IssuePhoto, Pylon, TowerType } from '../types/models'
import { demoPylon, demoTowerType } from '../offline/demoData'

function key(tenantId: string, entity: string) {
  return `dac-mock-${tenantId}-${entity}`
}

function read<T>(tenantId: string, entity: string): T[] {
  const raw = localStorage.getItem(key(tenantId, entity))
  if (!raw) {
    return []
  }
  return JSON.parse(raw) as T[]
}

function write<T>(tenantId: string, entity: string, value: T[]) {
  localStorage.setItem(key(tenantId, entity), JSON.stringify(value))
}

export class MockApiService implements ApiService {
  async getPylons(tenantId: string): Promise<Pylon[]> {
    const stored = read<Pylon>(tenantId, 'pylons')
    if (stored.length > 0) {
      return stored
    }

    const demo = { ...demoPylon, tenantId }
    write<Pylon>(tenantId, 'pylons', [demo])
    return [demo]
  }

  async getTowerType(tenantId: string, towerTypeId: string): Promise<TowerType | null> {
    const stored = read<TowerType>(tenantId, 'towerTypes')
    const found = stored.find((t) => t.towerTypeId === towerTypeId)
    if (found) {
      return found
    }

    const seeded: TowerType = {
      ...demoTowerType,
      tenantId,
      towerTypeId
    }
    write<TowerType>(tenantId, 'towerTypes', [...stored, seeded])
    return seeded
  }

  async upsertInspection(tenantId: string, inspection: Inspection): Promise<void> {
    const inspections = read<Inspection>(tenantId, 'inspections')
    const next = upsert(inspections, inspection, (x) => x.inspectionId)
    write<Inspection>(tenantId, 'inspections', next)
  }

  async upsertIssue(tenantId: string, issue: InspectionIssue): Promise<void> {
    const issues = read<InspectionIssue>(tenantId, 'issues')
    const next = upsert(issues, issue, (x) => x.issueId)
    write<InspectionIssue>(tenantId, 'issues', next)
  }

  async uploadIssuePhoto(_tenantId: string, _issueId: string, photo: IssuePhoto): Promise<string> {
    return Promise.resolve(`mock-photo://${photo.photoId}`)
  }
}

function upsert<T>(items: T[], value: T, getId: (item: T) => string): T[] {
  const id = getId(value)
  const index = items.findIndex((item) => getId(item) === id)
  if (index === -1) {
    return [...items, value]
  }

  const next = [...items]
  next[index] = value
  return next
}
