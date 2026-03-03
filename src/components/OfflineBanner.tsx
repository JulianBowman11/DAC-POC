import { useAppStore } from '../state/useAppStore'

export function OfflineBanner() {
  const networkStatus = useAppStore((state) => state.networkStatus)

  if (networkStatus === 'online') {
    return null
  }

  return (
    <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
      Offline mode: inspections are being saved locally and queued for sync.
    </div>
  )
}
