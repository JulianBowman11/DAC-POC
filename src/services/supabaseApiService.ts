import type { Inspection, InspectionIssue, IssuePhoto, Pylon, TowerType } from '../types/models'
import type { ApiService } from './apiService'

interface SupabaseConfig {
  baseUrl: string
  anonKey: string
}

export class SupabaseApiService implements ApiService {
  private readonly baseUrl: string
  private readonly anonKey: string

  constructor(config: SupabaseConfig) {
    this.baseUrl = config.baseUrl?.replace(/\/$/, '')
    this.anonKey = config.anonKey
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}/rest/v1/${path}`, {
      ...init,
      headers: {
        apikey: this.anonKey,
        Authorization: `Bearer ${this.anonKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
        ...init?.headers
      }
    })

    if (!response.ok) {
      throw new Error(`Supabase request failed (${response.status})`)
    }

    if (response.status === 204) {
      return undefined as T
    }

    return (await response.json()) as T
  }

  async getPylons(tenantId: string): Promise<Pylon[]> {
    return this.request<Pylon[]>(`pylons?tenant_id=eq.${encodeURIComponent(tenantId)}`)
  }

  async getTowerType(tenantId: string, towerTypeId: string): Promise<TowerType | null> {
    const rows = await this.request<TowerType[]>(
      `tower_types?tenant_id=eq.${encodeURIComponent(tenantId)}&tower_type_id=eq.${encodeURIComponent(
        towerTypeId
      )}&limit=1`
    )
    return rows[0] ?? null
  }

  async upsertInspection(_tenantId: string, inspection: Inspection): Promise<void> {
    await this.request<Inspection[]>('inspections?on_conflict=inspection_id', {
      method: 'POST',
      headers: {
        Prefer: 'resolution=merge-duplicates'
      },
      body: JSON.stringify([toInspectionRow(inspection)])
    })
  }

  async upsertIssue(_tenantId: string, issue: InspectionIssue): Promise<void> {
    await this.request<InspectionIssue[]>('inspection_issues?on_conflict=issue_id', {
      method: 'POST',
      headers: {
        Prefer: 'resolution=merge-duplicates'
      },
      body: JSON.stringify([toIssueRow(issue)])
    })
  }

  async uploadIssuePhoto(tenantId: string, issueId: string, photo: IssuePhoto): Promise<string> {
    const base64 = await blobToBase64(photo.blob)
    await this.request('issue_photos?on_conflict=photo_id', {
      method: 'POST',
      headers: {
        Prefer: 'resolution=merge-duplicates'
      },
      body: JSON.stringify([
        {
          photo_id: photo.photoId,
          tenant_id: tenantId,
          issue_id: issueId,
          mime_type: photo.mimeType,
          payload_base64: base64,
          updated_at: new Date(photo.updatedAt).toISOString()
        }
      ])
    })

    return `supabase-photo://${photo.photoId}`
  }
}

function toInspectionRow(inspection: Inspection) {
  return {
    inspection_id: inspection.inspectionId,
    tenant_id: inspection.tenantId,
    pylon_id: inspection.pylonId,
    inspector_id: inspection.inspectorId,
    timestamp: new Date(inspection.timestamp).toISOString(),
    status: inspection.status,
    updated_at: new Date(inspection.updatedAt).toISOString(),
    sync_status: inspection.syncStatus
  }
}

function toIssueRow(issue: InspectionIssue) {
  return {
    issue_id: issue.issueId,
    tenant_id: issue.tenantId,
    inspection_id: issue.inspectionId,
    member_id: issue.memberId,
    position_along_bar: issue.positionAlongBar,
    issue_type: issue.issueType,
    severity: issue.severity,
    notes: issue.notes,
    photo_blob_reference: issue.photoBlobReference ?? null,
    timestamp: new Date(issue.timestamp).toISOString(),
    updated_at: new Date(issue.updatedAt).toISOString(),
    sync_status: issue.syncStatus
  }
}

async function blobToBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let binary = ''
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}
