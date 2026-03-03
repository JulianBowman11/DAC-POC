import type { Pylon, TowerType } from '../types/models'

export const demoPylon: Pylon = {
  pylonId: 'pylon-001',
  tenantId: 'tenant-demo',
  towerTypeId: 'tower-a',
  location: 'North Ridge Sector 7',
  assetNumber: 'TX-447-19'
}

export const demoTowerType: TowerType = {
  towerTypeId: 'tower-a',
  tenantId: 'tenant-demo',
  name: '132kV Lattice Single Circuit',
  version: '1.0.0',
  geometryJSON: '',
  updatedAt: Date.now()
}
