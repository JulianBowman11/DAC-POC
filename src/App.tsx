import { AuthProvider } from './auth/AuthProvider'
import { InspectionPage } from './pages/InspectionPage'
import { TenantProvider } from './tenant/TenantContext'

export default function App() {
  return (
    <AuthProvider>
      <TenantProvider>
        <InspectionPage />
      </TenantProvider>
    </AuthProvider>
  )
}
