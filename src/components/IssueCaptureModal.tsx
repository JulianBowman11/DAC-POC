import { useMemo, useState } from 'react'
import type { InspectionIssue } from '../types/models'

interface IssueCaptureModalProps {
  isOpen: boolean
  memberId?: string
  positionAlongBar?: number
  onClose: () => void
  onSave: (payload: { issue: Omit<InspectionIssue, 'issueId' | 'timestamp' | 'updatedAt' | 'syncStatus'>; photo?: File }) => Promise<void>
}

const issueTypes: Array<InspectionIssue['issueType']> = ['corrosion', 'crack', 'deformation', 'missing_bolt', 'other']
const severities: Array<InspectionIssue['severity']> = ['low', 'medium', 'high', 'critical']

export function IssueCaptureModal({ isOpen, memberId, positionAlongBar, onClose, onSave }: IssueCaptureModalProps) {
  const [issueType, setIssueType] = useState<InspectionIssue['issueType']>('corrosion')
  const [severity, setSeverity] = useState<InspectionIssue['severity']>('medium')
  const [notes, setNotes] = useState('')
  const [photo, setPhoto] = useState<File | undefined>()
  const [saving, setSaving] = useState(false)

  const canSave = useMemo(() => Boolean(memberId) && !saving, [memberId, saving])

  if (!isOpen) {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/40 sm:items-center sm:justify-center">
      <div className="w-full rounded-t-2xl bg-white p-5 sm:w-[560px] sm:rounded-2xl">
        <h2 className="text-xl font-semibold text-slate-900">Capture Issue</h2>
        <p className="mt-1 text-sm text-slate-600">Member: {memberId ?? 'None selected'}</p>
        <p className="text-sm text-slate-600">Position: {positionAlongBar ? `${Math.round(positionAlongBar * 100)}%` : '-'}</p>

        <div className="mt-4 grid gap-3">
          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Issue Type
            <select
              className="h-12 rounded-lg border border-slate-300 px-3"
              value={issueType}
              onChange={(e) => setIssueType(e.target.value as InspectionIssue['issueType'])}
            >
              {issueTypes.map((option) => (
                <option key={option} value={option}>
                  {option.replace('_', ' ')}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Severity
            <select
              className="h-12 rounded-lg border border-slate-300 px-3"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as InspectionIssue['severity'])}
            >
              {severities.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Notes
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2"
              placeholder="Add quick notes"
            />
          </label>

          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Photo
            <input
              className="h-12 rounded-lg border border-slate-300 px-3 py-2"
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => setPhoto(e.target.files?.[0])}
            />
          </label>
        </div>

        <div className="mt-5 flex gap-3">
          <button className="h-12 flex-1 rounded-lg border border-slate-300" onClick={onClose}>
            Cancel
          </button>
          <button
            className="h-12 flex-1 rounded-lg bg-brand-700 text-white disabled:cursor-not-allowed disabled:bg-slate-400"
            disabled={!canSave}
            onClick={async () => {
              if (!memberId || positionAlongBar === undefined) {
                return
              }

              setSaving(true)

              await onSave({
                issue: {
                  tenantId: '',
                  inspectionId: '',
                  memberId,
                  positionAlongBar,
                  issueType,
                  severity,
                  notes,
                  photoBlobReference: undefined
                },
                photo
              })

              setSaving(false)
              setNotes('')
              setPhoto(undefined)
            }}
          >
            {saving ? 'Saving...' : 'Save Issue'}
          </button>
        </div>
      </div>
    </div>
  )
}
