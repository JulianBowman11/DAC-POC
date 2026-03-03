create table if not exists pylons (
  pylon_id text primary key,
  tenant_id text not null,
  tower_type_id text not null,
  location text not null,
  asset_number text not null
);

create index if not exists idx_pylons_tenant_id on pylons (tenant_id);

create table if not exists tower_types (
  tower_type_id text primary key,
  tenant_id text not null,
  name text not null,
  version text not null,
  geometry_json text not null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_tower_types_tenant_id on tower_types (tenant_id);

create table if not exists inspections (
  inspection_id text primary key,
  tenant_id text not null,
  pylon_id text not null references pylons(pylon_id),
  inspector_id text not null,
  "timestamp" timestamptz not null,
  status text not null,
  updated_at timestamptz not null,
  sync_status text not null
);

create index if not exists idx_inspections_tenant_id on inspections (tenant_id);
create index if not exists idx_inspections_pylon_id on inspections (pylon_id);

create table if not exists inspection_issues (
  issue_id text primary key,
  tenant_id text not null,
  inspection_id text not null references inspections(inspection_id),
  member_id text not null,
  position_along_bar numeric not null,
  issue_type text not null,
  severity text not null,
  notes text not null,
  photo_blob_reference text,
  "timestamp" timestamptz not null,
  updated_at timestamptz not null,
  sync_status text not null
);

create index if not exists idx_issues_tenant_id on inspection_issues (tenant_id);
create index if not exists idx_issues_inspection_id on inspection_issues (inspection_id);

create table if not exists issue_photos (
  photo_id text primary key,
  tenant_id text not null,
  issue_id text not null references inspection_issues(issue_id),
  mime_type text not null,
  payload_base64 text not null,
  updated_at timestamptz not null
);

create index if not exists idx_issue_photos_tenant_id on issue_photos (tenant_id);
create index if not exists idx_issue_photos_issue_id on issue_photos (issue_id);
