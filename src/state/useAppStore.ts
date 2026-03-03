import { create } from 'zustand'

type NetworkStatus = 'online' | 'offline'
type SyncState = 'idle' | 'syncing' | 'error'

interface AppState {
  networkStatus: NetworkStatus
  syncState: SyncState
  lastSyncAt?: number
  selectedMemberId?: string
  selectedPositionAlongBar?: number
  syncQueueSize: number
  setNetworkStatus: (status: NetworkStatus) => void
  setSyncState: (state: SyncState) => void
  setSelection: (memberId?: string, positionAlongBar?: number) => void
  setQueueSize: (size: number) => void
  setLastSyncAt: (timestamp: number) => void
}

export const useAppStore = create<AppState>((set) => ({
  networkStatus: navigator.onLine ? 'online' : 'offline',
  syncState: 'idle',
  syncQueueSize: 0,
  setNetworkStatus: (status) => set({ networkStatus: status }),
  setSyncState: (syncState) => set({ syncState }),
  setSelection: (memberId, selectedPositionAlongBar) => set({ selectedMemberId: memberId, selectedPositionAlongBar }),
  setQueueSize: (syncQueueSize) => set({ syncQueueSize }),
  setLastSyncAt: (lastSyncAt) => set({ lastSyncAt })
}))
