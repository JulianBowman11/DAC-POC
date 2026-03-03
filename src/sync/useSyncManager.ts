import { useEffect, useMemo } from 'react'
import type { ApiService } from '../services/apiService'
import { DataverseSyncService, SyncManager } from './SyncManager'
import { useAppStore } from '../state/useAppStore'

export function useSyncManager(tenantId: string, apiService: ApiService) {
  const setStatus = useAppStore((state) => state.setSyncState)
  const setQueueSize = useAppStore((state) => state.setQueueSize)
  const setLastSyncAt = useAppStore((state) => state.setLastSyncAt)

  const manager = useMemo(() => {
    return new SyncManager(tenantId, new DataverseSyncService(apiService), setStatus, setQueueSize, setLastSyncAt)
  }, [apiService, setLastSyncAt, setQueueSize, setStatus, tenantId])

  useEffect(() => {
    const onlineHandler = () => {
      useAppStore.getState().setNetworkStatus('online')
      void manager.syncNow()
    }

    const offlineHandler = () => {
      useAppStore.getState().setNetworkStatus('offline')
    }

    window.addEventListener('online', onlineHandler)
    window.addEventListener('offline', offlineHandler)

    void manager.syncNow()

    return () => {
      window.removeEventListener('online', onlineHandler)
      window.removeEventListener('offline', offlineHandler)
    }
  }, [manager])

  return manager
}
