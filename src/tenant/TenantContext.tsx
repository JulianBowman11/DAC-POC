import { createContext, useContext, useMemo, type PropsWithChildren } from 'react'
import type { Tenant } from '../types/models'

const defaultTenant: Tenant = {
  tenantId: 'tenant-demo',
  tenantName: 'Demo Utilities Ltd',
  subscriptionTier: 'enterprise',
  activeStatus: true
}

const TenantContext = createContext<Tenant>(defaultTenant)

export function TenantProvider({ children, tenant }: PropsWithChildren<{ tenant?: Tenant }>) {
  const value = useMemo(() => tenant ?? defaultTenant, [tenant])
  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>
}

export function useTenant() {
  return useContext(TenantContext)
}
