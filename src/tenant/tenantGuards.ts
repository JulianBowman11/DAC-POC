export function assertTenantScope(recordTenantId: string, activeTenantId: string) {
  if (recordTenantId !== activeTenantId) {
    throw new Error('Tenant scope violation detected')
  }
}

export function withTenant<T extends { tenantId: string }>(record: Omit<T, 'tenantId'>, tenantId: string): T {
  return { ...record, tenantId } as T
}
