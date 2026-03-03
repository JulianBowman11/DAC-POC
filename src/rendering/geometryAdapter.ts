import type { GeometryModel, TowerMember } from '../types/models'

export function parseGeometry(geometryJSON: string, towerTypeId: string): GeometryModel {
  const parsed = JSON.parse(geometryJSON) as { members: TowerMember[] }
  return {
    towerTypeId,
    members: parsed.members
  }
}

export function demoGeometry(towerTypeId: string): GeometryModel {
  const members: TowerMember[] = [
    {
      memberId: 'm-1',
      towerTypeId,
      startJointId: 'a',
      endJointId: 'b',
      groupLabel: 'main-leg',
      geometryData: { start: { x: 200, y: 80 }, end: { x: 120, y: 500 } }
    },
    {
      memberId: 'm-2',
      towerTypeId,
      startJointId: 'c',
      endJointId: 'd',
      groupLabel: 'main-leg',
      geometryData: { start: { x: 520, y: 80 }, end: { x: 620, y: 500 } }
    },
    {
      memberId: 'm-3',
      towerTypeId,
      startJointId: 'e',
      endJointId: 'f',
      groupLabel: 'cross-brace',
      geometryData: { start: { x: 170, y: 220 }, end: { x: 560, y: 220 } }
    },
    {
      memberId: 'm-4',
      towerTypeId,
      startJointId: 'g',
      endJointId: 'h',
      groupLabel: 'cross-brace',
      geometryData: { start: { x: 145, y: 330 }, end: { x: 590, y: 330 } }
    },
    {
      memberId: 'm-5',
      towerTypeId,
      startJointId: 'i',
      endJointId: 'j',
      groupLabel: 'brace',
      geometryData: { start: { x: 210, y: 130 }, end: { x: 540, y: 420 } }
    },
    {
      memberId: 'm-6',
      towerTypeId,
      startJointId: 'k',
      endJointId: 'l',
      groupLabel: 'brace',
      geometryData: { start: { x: 510, y: 130 }, end: { x: 165, y: 420 } }
    }
  ]

  return { towerTypeId, members }
}
