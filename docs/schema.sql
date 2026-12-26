-- ShieldLedger PostgreSQL Schema & Row-Level Security (RLS) Blueprint
-- Production target blueprint only. The interactive browser demo runs locally in memory + localStorage.
-- Zero real PII or secrets are stored in this schema example.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Planned RBAC roles mapped from OIDC/SSO claims (app.current_org_id, app.current_role)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'framework_code') THEN
    CREATE TYPE framework_code AS ENUM ('SOC2', 'HIPAA', 'GDPR', 'CMMC', 'ISO27001', 'CYBER_INS');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'control_status') THEN
    CREATE TYPE control_status AS ENUM (
      'Missing', 'Draft_Evidence', 'Pending_Review', 'Audit_Ready', 'Rejected_Gap', 'Stale_Expired'
    );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'policy_status') THEN
    CREATE TYPE policy_status AS ENUM ('Draft', 'Approved');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'audit_decision') THEN
    CREATE TYPE audit_decision AS ENUM ('Allowed', 'Blocked', 'Approved', 'Rejected', 'ConfigUpdated');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'workspace_role') THEN
    CREATE TYPE workspace_role AS ENUM (
      'Viewer', 'Control_Owner', 'Compliance_Lead', 'External_Auditor_ReadOnly'
    );
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS frameworks (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id       UUID NOT NULL,
  code         framework_code NOT NULL,
  display_name TEXT NOT NULL,
  enabled      BOOLEAN NOT NULL DEFAULT TRUE,
  target_bps   INTEGER NOT NULL CHECK (target_bps BETWEEN 0 AND 10000),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (org_id, code)
);

CREATE TABLE IF NOT EXISTS controls (
  id              TEXT NOT NULL,
  org_id          UUID NOT NULL,
  rule_id         TEXT NOT NULL CHECK (rule_id ~ '^R-(0[1-9]|1[0-2])$'),
  title           TEXT NOT NULL CHECK (char_length(title) <= 160),
  framework_codes framework_code[] NOT NULL,
  sprs_weight     SMALLINT NOT NULL CHECK (sprs_weight IN (1, 3, 5)),
  is_knockout     BOOLEAN NOT NULL DEFAULT FALSE,
  status          control_status NOT NULL DEFAULT 'Missing',
  owner_role      workspace_role NOT NULL DEFAULT 'Control_Owner',
  poam_days_open  INTEGER NOT NULL DEFAULT 0 CHECK (poam_days_open >= 0),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (org_id, id)
);

CREATE TABLE IF NOT EXISTS evidence_items (
  id               TEXT NOT NULL,
  org_id           UUID NOT NULL,
  control_id       TEXT NOT NULL,
  title            TEXT NOT NULL CHECK (char_length(title) <= 120),
  source_type      TEXT NOT NULL,
  raw_snippet      TEXT NOT NULL CHECK (char_length(raw_snippet) <= 1000),
  collected_date   DATE NULL,
  owner_name       TEXT NULL,
  fingerprint_hash TEXT NOT NULL,
  age_days         INTEGER NOT NULL CHECK (age_days >= 0),
  status           control_status NOT NULL DEFAULT 'Draft_Evidence',
  extracted_json   JSONB NULL,
  rule_ids         TEXT[] NOT NULL DEFAULT '{}',
  warnings         TEXT[] NOT NULL DEFAULT '{}',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (org_id, id),
  FOREIGN KEY (org_id, control_id) REFERENCES controls (org_id, id),
  UNIQUE (org_id, control_id, fingerprint_hash)
);

CREATE TABLE IF NOT EXISTS policy_drafts (
  id              TEXT NOT NULL,
  org_id          UUID NOT NULL,
  policy_type     TEXT NOT NULL,
  framework_codes framework_code[] NOT NULL,
  version         INTEGER NOT NULL CHECK (version >= 1),
  status          policy_status NOT NULL DEFAULT 'Draft',
  content_markdown TEXT NOT NULL,
  cited_rule_ids  TEXT[] NOT NULL DEFAULT '{}',
  generation_mode TEXT NOT NULL,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (org_id, id)
);

CREATE TABLE IF NOT EXISTS audit_events (
  id            TEXT NOT NULL,
  org_id        UUID NOT NULL,
  timestamp     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actor_role    workspace_role NOT NULL,
  action        TEXT NOT NULL,
  target_id     TEXT NOT NULL,
  rule_id       TEXT NOT NULL,
  input_summary TEXT NOT NULL CHECK (char_length(input_summary) <= 500),
  decision      audit_decision NOT NULL,
  outcome       TEXT NOT NULL,
  PRIMARY KEY (org_id, id)
);

CREATE INDEX IF NOT EXISTS idx_evidence_fingerprint ON evidence_items (org_id, fingerprint_hash);
CREATE INDEX IF NOT EXISTS idx_controls_rule_id ON controls (org_id, rule_id);
CREATE INDEX IF NOT EXISTS idx_audit_events_ts ON audit_events (org_id, timestamp DESC);

-- Append-only guard for audit_events (target retention: 365 days immutable log)
CREATE OR REPLACE FUNCTION prevent_audit_mutation() RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'audit_events is immutable and append-only';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_audit_events_immutable ON audit_events;
CREATE TRIGGER trg_audit_events_immutable
  BEFORE UPDATE OR DELETE ON audit_events
  FOR EACH ROW EXECUTE FUNCTION prevent_audit_mutation();

-- Enable tenant-scoped Row-Level Security across all tables
ALTER TABLE frameworks ENABLE ROW LEVEL SECURITY;
ALTER TABLE controls ENABLE ROW LEVEL SECURITY;
ALTER TABLE evidence_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE policy_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY frameworks_tenant_read ON frameworks
  FOR SELECT USING (org_id = current_setting('app.current_org_id')::uuid);
CREATE POLICY frameworks_admin_write ON frameworks
  FOR ALL USING (
    org_id = current_setting('app.current_org_id')::uuid
    AND current_setting('app.current_role') = 'Compliance_Lead'
  );

CREATE POLICY controls_tenant_read ON controls
  FOR SELECT USING (org_id = current_setting('app.current_org_id')::uuid);
CREATE POLICY controls_gate_write ON controls
  FOR UPDATE USING (
    org_id = current_setting('app.current_org_id')::uuid
    AND current_setting('app.current_role') IN ('Compliance_Lead', 'Control_Owner')
  );

CREATE POLICY evidence_tenant_read ON evidence_items
  FOR SELECT USING (org_id = current_setting('app.current_org_id')::uuid);
CREATE POLICY evidence_submit ON evidence_items
  FOR INSERT WITH CHECK (
    org_id = current_setting('app.current_org_id')::uuid
    AND current_setting('app.current_role') IN ('Compliance_Lead', 'Control_Owner')
  );
CREATE POLICY evidence_approve ON evidence_items
  FOR UPDATE USING (
    org_id = current_setting('app.current_org_id')::uuid
    AND current_setting('app.current_role') = 'Compliance_Lead'
  );

CREATE POLICY policies_tenant_read ON policy_drafts
  FOR SELECT USING (org_id = current_setting('app.current_org_id')::uuid);
CREATE POLICY policies_lead_write ON policy_drafts
  FOR ALL USING (
    org_id = current_setting('app.current_org_id')::uuid
    AND current_setting('app.current_role') = 'Compliance_Lead'
  );

CREATE POLICY audit_tenant_read ON audit_events
  FOR SELECT USING (org_id = current_setting('app.current_org_id')::uuid);
CREATE POLICY audit_append_only ON audit_events
  FOR INSERT WITH CHECK (org_id = current_setting('app.current_org_id')::uuid);
