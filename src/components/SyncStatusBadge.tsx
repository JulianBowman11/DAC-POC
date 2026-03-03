import { useMemo } from 'react'
import { useAppStore } from '../state/useAppStore'

export function SyncStatusBadge({ onManualSync }: { onManualSync: () => void }) {
  const syncState = useAppStore((state) => state.syncState)
  const syncQueueSize = useAppStore((state) => state.syncQueueSize)
  const lastSyncAt = useAppStore((state) => state.lastSyncAt)

  const text = useMemo(() => {
    if (syncState === 'syncing') {
      return `Syncing ${syncQueueSize} item(s)...`
    }

    if (syncState === 'error') {
      return `Sync issues (${syncQueueSize} pending)`
    }

    if (syncQueueSize > 0) {
      return `${syncQueueSize} change(s) pending sync`
    }

    if (!lastSyncAt) {
      return 'Synced'
    }

    return `Synced ${new Date(lastSyncAt).toLocaleTimeString()}`
  }, [lastSyncAt, syncQueueSize, syncState])

  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm">
      <span
        className={`h-2.5 w-2.5 rounded-full ${
          syncState === 'error' ? 'bg-red-500' : syncState === 'syncing' ? 'bg-amber-500' : 'bg-emerald-500'
        }`}
      />
      <span className="font-medium text-slate-700">{text}</span>
      <button
        className="rounded bg-brand-700 px-3 py-2 text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:bg-slate-400"
        onClick={onManualSync}
        disabled={syncState === 'syncing'}
      >
        Sync now
      </button>
    </div>
  )
}
