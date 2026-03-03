import type { Inspection, InspectionIssue, IssuePhoto, Pylon, TowerType } from '../types/models'

export interface ApiService {
  getPylons(tenantId: string): Promise<Pylon[]>
  getTowerType(tenantId: string, towerTypeId: string): Promise<TowerType | null>
  upsertInspection(tenantId: string, inspection: Inspection): Promise<void>
  upsertIssue(tenantId: string, issue: InspectionIssue): Promise<void>
  uploadIssuePhoto(tenantId: string, issueId: string, photo: IssuePhoto): Promise<string>
}

interface DataverseApiServiceConfig {
  baseUrl: string
  apiVersion: string
  getToken: () => Promise<string>
}

export class DataverseApiService implements ApiService {
  private readonly config: DataverseApiServiceConfig
  private readonly apiPath: string

  constructor(config: DataverseApiServiceConfig) {
    this.config = config
    this.apiPath = `${config.baseUrl}/api/data/v${config.apiVersion}`
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const token = await this.config.getToken()
    const response = await fetch(`${this.apiPath}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...init?.headers
      }
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Dataverse request failed (${response.status}): ${errorText}`)
    }

    if (response.status === 204) {
      return undefined as T
    }

    return (await response.json()) as T
  }

  async getPylons(tenantId: string): Promise<Pylon[]> {
    const data = await this.request<{ value: Pylon[] }>(`/ed_pylons?$filter=ed_tenantid eq '${tenantId}'`)
    return data.value
  }

  async getTowerType(tenantId: string, towerTypeId: string): Promise<TowerType | null> {
    const data = await this.request<{ value: TowerType[] }>(
      `/ed_towertypes?$filter=ed_tenantid eq '${tenantId}' and ed_towertypeid eq '${towerTypeId}'`
    )
    return data.value[0] ?? null
  }

  async upsertInspection(tenantId: string, inspection: Inspection): Promise<void> {
    await this.request(`/ed_inspections(${inspection.inspectionId})`, {
      method: 'PATCH',
      body: JSON.stringify({
        ...inspection,
        ed_tenantid: tenantId
      })
    })
  }

  async upsertIssue(tenantId: string, issue: InspectionIssue): Promise<void> {
    await this.request(`/ed_inspectionissues(${issue.issueId})`, {
      method: 'PATCH',
      body: JSON.stringify({
        ...issue,
        ed_tenantid: tenantId
      })
    })
  }

  async uploadIssuePhoto(tenantId: string, issueId: string, photo: IssuePhoto): Promise<string> {
    const base64 = await blobToBase64(photo.blob)
    const result = await this.request<{ photoUrl: string }>(`/ed_uploadissuephoto`, {
      method: 'POST',
      body: JSON.stringify({ tenantId, issueId, photoId: photo.photoId, payload: base64 })
    })

    return result.photoUrl
  }
}

async function blobToBase64(blob: Blob): Promise<string> {
  const arrayBuffer = await blob.arrayBuffer()
  let binary = ''
  const bytes = new Uint8Array(arrayBuffer)

  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i])
  }

  return btoa(binary)
}
