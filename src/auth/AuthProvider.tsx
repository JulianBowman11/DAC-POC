import { createContext, useCallback, useContext, useMemo, type PropsWithChildren } from 'react'
import { MsalProvider, useMsal } from '@azure/msal-react'
import type { AccountInfo } from '@azure/msal-browser'
import { loginRequest, msalInstance } from './msal'

interface AuthContextValue {
  isAuthenticated: boolean
  userName: string
  account?: AccountInfo
  signIn: () => Promise<void>
  signOut: () => Promise<void>
  acquireDataverseToken: () => Promise<string>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: PropsWithChildren) {
  if ((import.meta.env.VITE_BACKEND_MODE ?? 'mock').toLowerCase() !== 'dataverse') {
    return (
      <AuthContext.Provider
        value={{
          isAuthenticated: true,
          userName: 'Local Inspector',
          account: undefined,
          signIn: async () => Promise.resolve(),
          signOut: async () => Promise.resolve(),
          acquireDataverseToken: async () => Promise.resolve('')
        }}
      >
        {children}
      </AuthContext.Provider>
    )
  }

  return (
    <MsalProvider instance={msalInstance}>
      <MsalAuthBridge>{children}</MsalAuthBridge>
    </MsalProvider>
  )
}

function MsalAuthBridge({ children }: PropsWithChildren) {
  const { instance, accounts } = useMsal()
  const account = useMemo<AccountInfo | undefined>(() => accounts[0], [accounts])

  const signIn = useCallback(async () => {
    await instance.loginPopup(loginRequest)
  }, [instance])

  const signOut = useCallback(async () => {
    await instance.logoutPopup()
  }, [instance])

  const acquireDataverseToken = useCallback(async () => {
    if (!account) {
      throw new Error('No authenticated account')
    }

    const result = await instance.acquireTokenSilent({
      account,
      scopes: [`${import.meta.env.VITE_DATAVERSE_BASE_URL}/user_impersonation`]
    })
    return result.accessToken
  }, [account, instance])

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthenticated: Boolean(account),
      userName: account?.name ?? 'Inspector',
      account,
      signIn,
      signOut,
      acquireDataverseToken
    }),
    [account, signIn, signOut, acquireDataverseToken]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return value
}
