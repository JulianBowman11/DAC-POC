import { memo, useMemo } from 'react'
import clsx from 'clsx'
import type { TowerMember } from '../types/models'

interface PylonSvgRendererProps {
  members: TowerMember[]
  selectedMemberId?: string
  width?: number
  height?: number
  onMemberTap: (memberId: string, positionAlongBar: number) => void
}

function computePositionAlongBar(member: TowerMember, x: number, y: number) {
  const ax = member.geometryData.start.x
  const ay = member.geometryData.start.y
  const bx = member.geometryData.end.x
  const by = member.geometryData.end.y

  const abx = bx - ax
  const aby = by - ay
  const apx = x - ax
  const apy = y - ay

  const abLenSq = abx * abx + aby * aby
  if (abLenSq === 0) {
    return 0
  }

  const dot = apx * abx + apy * aby
  return Math.max(0, Math.min(1, dot / abLenSq))
}

function PylonSvgRendererImpl({
  members,
  selectedMemberId,
  width = 900,
  height = 700,
  onMemberTap
}: PylonSvgRendererProps) {
  const viewBox = useMemo(() => {
    const points = members.flatMap((m) => [m.geometryData.start, m.geometryData.end])
    const xs = points.map((p) => p.x)
    const ys = points.map((p) => p.y)
    const minX = Math.min(...xs, 0) - 20
    const minY = Math.min(...ys, 0) - 20
    const maxX = Math.max(...xs, width) + 20
    const maxY = Math.max(...ys, height) + 20
    return `${minX} ${minY} ${maxX - minX} ${maxY - minY}`
  }, [height, members, width])

  return (
    <svg
      className="h-full w-full rounded-xl border border-slate-200 bg-white shadow-sm"
      role="img"
      aria-label="Pylon structural member map"
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid meet"
    >
      {members.map((member) => {
        const isSelected = member.memberId === selectedMemberId
        return (
          <g key={member.memberId}>
            <line
              x1={member.geometryData.start.x}
              y1={member.geometryData.start.y}
              x2={member.geometryData.end.x}
              y2={member.geometryData.end.y}
              strokeLinecap="round"
              className={clsx('cursor-pointer transition-colors', {
                'stroke-brand-600': !isSelected,
                'stroke-amber-500': isSelected
              })}
              strokeWidth={isSelected ? 7 : 4}
              onPointerDown={(event) => {
                const svg = event.currentTarget.ownerSVGElement
                if (!svg) {
                  return
                }
                const point = svg.createSVGPoint()
                point.x = event.clientX
                point.y = event.clientY
                const transformed = point.matrixTransform(svg.getScreenCTM()?.inverse())
                const positionAlongBar = computePositionAlongBar(member, transformed.x, transformed.y)
                onMemberTap(member.memberId, Number(positionAlongBar.toFixed(3)))
              }}
            />
            <line
              x1={member.geometryData.start.x}
              y1={member.geometryData.start.y}
              x2={member.geometryData.end.x}
              y2={member.geometryData.end.y}
              stroke="transparent"
              strokeWidth={24}
              className="cursor-pointer"
              onPointerDown={(event) => {
                const svg = event.currentTarget.ownerSVGElement
                if (!svg) {
                  return
                }
                const point = svg.createSVGPoint()
                point.x = event.clientX
                point.y = event.clientY
                const transformed = point.matrixTransform(svg.getScreenCTM()?.inverse())
                const positionAlongBar = computePositionAlongBar(member, transformed.x, transformed.y)
                onMemberTap(member.memberId, Number(positionAlongBar.toFixed(3)))
              }}
            />
          </g>
        )
      })}
    </svg>
  )
}

export const PylonSvgRenderer = memo(PylonSvgRendererImpl)
