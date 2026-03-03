# DAC Pylon Inspection POC

Production-oriented offline-first React + TypeScript architecture for transmission pylon structural inspection.

## Stack

- React 18 + TypeScript + Vite
- Tailwind CSS
- Azure AD auth with MSAL (used when `VITE_BACKEND_MODE=dataverse`)
- IndexedDB with Dexie for local data and photo blobs
- Zustand for lightweight app state
- Service worker for PWA offline shell

## Folder Structure

`src/auth`
`src/offline`
`src/rendering`
`src/sync`
`src/services`
`src/state`
`src/components`
`src/pages`
`src/types`
`src/tenant`

## Key Architecture

- Offline-first: inspections, issues, and photos are persisted locally first.
- Sync queue: all writes enqueue a sync operation with retries.
- Sync manager: background/online-triggered processing with manual sync button.
- Tenant isolation: tenant context + tenantId enforced on every record.
- API abstraction: Dataverse implementation behind `ApiService` interface.
- Rendering abstraction: 2D SVG interaction isolated from geometry adapter to enable future Three.js migration.

## Core Workflow

1. User signs in with Azure AD.
2. Inspector taps a pylon member in SVG; position along bar is captured.
3. Issue modal opens with quick dropdown + notes + photo capture.
4. Issue and photo are saved in IndexedDB immediately.
5. Sync queue updates and sync status badge reflects pending state.
6. On reconnect or manual sync, queue is uploaded to Dataverse.

## Setup

1. Copy `.env.example` to `.env` and fill Azure/Dataverse values.
2. Install dependencies:

```bash
npm install
```

3. Start locally:

```bash
npm run dev
```

4. Build production:

```bash
npm run build
```

## Deployment (Azure Static Web Apps)

1. Deploy frontend build from Vite output (`dist`).
2. Ensure SWA auth is not conflicting with MSAL flow if using direct AAD in app.
3. Configure environment variables in SWA:
- `VITE_AZURE_CLIENT_ID`
- `VITE_AZURE_TENANT_ID`
- `VITE_AZURE_REDIRECT_URI`
- `VITE_DATAVERSE_BASE_URL`
- `VITE_DATAVERSE_API_VERSION`

## Backend Extension Path

- Current POC default: frontend calls Supabase (`SupabaseApiService`).
- Optional: local mock backend (`MockApiService`) by setting `VITE_BACKEND_MODE=mock`.
- Dataverse path remains available (`VITE_BACKEND_MODE=dataverse`).
- Future: add Azure Functions BFF implementing `ApiService` contract.
- Benefits: centralized RBAC, tenant enforcement, data shaping, and reporting exports.
- Admin app can reuse the same Dataverse entities and API layer.

## Notes

- `public/sw.js` provides baseline offline shell caching.
- Image compression runs client-side before queueing for sync.
- Conflict policy currently supports last write wins for simplicity.

## Supabase POC Tables

Expected tables for current Supabase integration:
- `pylons`
- `tower_types`
- `inspections`
- `inspection_issues`
- `issue_photos`
