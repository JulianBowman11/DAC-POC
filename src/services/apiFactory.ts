import type { ApiService } from './apiService'
import { DataverseApiService } from './apiService'
import { MockApiService } from './mockApiService'
import { SupabaseApiService } from './supabaseApiService'

const backendMode = (import.meta.env.VITE_BACKEND_MODE ?? 'mock').toLowerCase()

export function createApiService(getToken: () => Promise<string>): ApiService {
  if (backendMode === 'dataverse') {
    return new DataverseApiService({
      baseUrl: import.meta.env.VITE_DATAVERSE_BASE_URL,
      apiVersion: import.meta.env.VITE_DATAVERSE_API_VERSION ?? '9.2',
      getToken
    })
  }

  if (backendMode === 'supabase') {
    return new SupabaseApiService({
      baseUrl: import.meta.env.VITE_SUPABASE_URL,
      anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY
    })
  }

  return new MockApiService()
}

export function getBackendMode() {
  return backendMode
}
