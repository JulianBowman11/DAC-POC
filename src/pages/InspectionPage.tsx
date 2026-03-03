import { useEffect, useMemo, useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { useTenant } from '../tenant/TenantContext'
import { useAuth } from '../auth/AuthProvider'
import type { ApiService } from '../services/apiService'
import { useSyncManager } from '../sync/useSyncManager'
import { PylonSvgRenderer } from '../rendering/PylonSvgRenderer'
import { demoGeometry } from '../rendering/geometryAdapter'
import { createInspection, createIssue, saveIssuePhoto } from '../offline/inspectionService'
import { offlineRepository } from '../offline/repository'
import { compressImage } from '../services/imageService'
import { OfflineBanner } from '../components/OfflineBanner'
import { SyncStatusBadge } from '../components/SyncStatusBadge'
import { IssueCaptureModal } from '../components/IssueCaptureModal'
import { useAppStore } from '../state/useAppStore'
import { demoPylon, demoTowerType } from '../offline/demoData'
import type { Inspection, InspectionIssue, IssuePhoto } from '../types/models'
import { createApiService, getBackendMode } from '../services/apiFactory'

export function InspectionPage() {
  const tenant = useTenant()
  const { isAuthenticated, userName, signIn, signOut, acquireDataverseToken } = useAuth()

  const [inspectionId] = useState(() => uuidv4())
  const [showIssueModal, setShowIssueModal] = useState(false)
  const [captureNotice, setCaptureNotice] = useState<string | null>(null)
  const [issueCount, setIssueCount] = useState(0)

  const selectedMemberId = useAppStore((state) => state.selectedMemberId)
  const selectedPositionAlongBar = useAppStore((state) => state.selectedPositionAlongBar)
  const setSelection = useAppStore((state) => state.setSelection)

  const geometry = useMemo(() => demoGeometry(demoTowerType.towerTypeId), [])

  const apiService: ApiService = useMemo(
    () => createApiService(acquireDataverseToken),
    [acquireDataverseToken]
  )

  const syncManager = useSyncManager(tenant.tenantId, apiService)

  useEffect(() => {
    const init = async () => {
      await offlineRepository.savePylon(demoPylon)
      await offlineRepository.saveTowerType({
        ...demoTowerType,
        geometryJSON: JSON.stringify(geometry)
      })

      const inspection: Inspection = {
        inspectionId,
        tenantId: tenant.tenantId,
        pylonId: demoPylon.pylonId,
        inspectorId: userName,
        timestamp: Date.now(),
        status: 'in_progress',
        updatedAt: Date.now(),
        syncStatus: 'pending'
      }

      await createInspection(inspection)
      const queue = await offlineRepository.getQueue(tenant.tenantId)
      useAppStore.getState().setQueueSize(queue.length)
    }

    void init()
  }, [geometry, inspectionId, tenant.tenantId, userName])

  if (!isAuthenticated) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Transmission Pylon Inspection</h1>
          <p className="mt-2 text-slate-600">Sign in with Azure AD to begin offline capture.</p>
          <button className="mt-6 h-12 rounded-lg bg-brand-700 px-5 font-semibold text-white" onClick={() => void signIn()}>
            Sign in
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Pylon Inspection</h1>
          <p className="text-sm text-slate-600">
            Tenant: {tenant.tenantName} | Asset: {demoPylon.assetNumber} | Inspector: {userName}
          </p>
          <p className="text-xs text-slate-500">Backend mode: {getBackendMode()}</p>
        </div>
        <div className="flex items-center gap-3">
          <SyncStatusBadge onManualSync={() => void syncManager.syncNow()} />
          <button className="h-12 rounded-lg border border-slate-300 px-4" onClick={() => void signOut()}>
            Sign out
          </button>
        </div>
      </header>

      <OfflineBanner />

      {captureNotice ? <div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{captureNotice}</div> : null}

      <section className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="h-[70vh] min-h-[420px] rounded-xl bg-slate-50 p-3">
          <PylonSvgRenderer
            members={geometry.members}
            selectedMemberId={selectedMemberId}
            onMemberTap={(memberId, positionAlongBar) => {
              setSelection(memberId, positionAlongBar)
              setShowIssueModal(true)
            }}
          />
        </div>

        <aside className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Quick Capture</h2>
          <p className="mt-2 text-sm text-slate-600">Tap a member to auto-open issue capture with location.</p>
          <div className="mt-4 space-y-2 text-sm">
            <div className="rounded-lg bg-slate-100 px-3 py-2">
              Selected member: <span className="font-semibold">{selectedMemberId ?? '-'}</span>
            </div>
            <div className="rounded-lg bg-slate-100 px-3 py-2">
              Position: <span className="font-semibold">{selectedPositionAlongBar ? `${Math.round(selectedPositionAlongBar * 100)}%` : '-'}</span>
            </div>
            <div className="rounded-lg bg-slate-100 px-3 py-2">
              Issues captured: <span className="font-semibold">{issueCount}</span>
            </div>
          </div>
          <button
            className="mt-4 h-12 w-full rounded-lg bg-brand-700 px-4 font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-400"
            disabled={!selectedMemberId}
            onClick={() => setShowIssueModal(true)}
          >
            Add issue to selected bar
          </button>
        </aside>
      </section>

      <IssueCaptureModal
        isOpen={showIssueModal}
        memberId={selectedMemberId}
        positionAlongBar={selectedPositionAlongBar}
        onClose={() => setShowIssueModal(false)}
        onSave={async ({ issue, photo }) => {
          const issueId = uuidv4()
          const payload: InspectionIssue = {
            issueId,
            tenantId: tenant.tenantId,
            inspectionId,
            memberId: issue.memberId,
            positionAlongBar: issue.positionAlongBar,
            issueType: issue.issueType,
            severity: issue.severity,
            notes: issue.notes,
            photoBlobReference: undefined,
            timestamp: Date.now(),
            updatedAt: Date.now(),
            syncStatus: 'pending'
          }

          await createIssue(payload)

          if (photo) {
            const compressed = await compressImage(photo)
            const photoId = uuidv4()
            const photoRecord: IssuePhoto = {
              photoId,
              tenantId: tenant.tenantId,
              issueId,
              mimeType: compressed.type,
              blob: compressed,
              createdAt: Date.now(),
              updatedAt: Date.now(),
              syncStatus: 'pending'
            }
            await saveIssuePhoto(photoRecord)
          }

          const queue = await offlineRepository.getQueue(tenant.tenantId)
          useAppStore.getState().setQueueSize(queue.length)

          setIssueCount((count) => count + 1)
          setShowIssueModal(false)
          setCaptureNotice('Issue captured locally and queued for sync.')
          window.setTimeout(() => setCaptureNotice(null), 1800)
        }}
      />
    </main>
  )
}
