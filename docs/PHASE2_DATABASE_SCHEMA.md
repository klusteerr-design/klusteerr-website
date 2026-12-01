# KLUSTEERR PHASE 2 — DATABASE SCHEMA SPECIFICATION

> [!IMPORTANT]
> **Planning Document Only:** This schema is for architectural review. Do **not** execute these SQL migrations on the live database until formal approval is granted.

---

## 1. ENTITY RELATIONSHIP ARCHITECTURE

```mermaid
erDiagram
    auth_users ||--|| admin_users : "references auth.users(id)"
    admin_users ||--o{ inquiries : "assigned_to"
    admin_users ||--o{ applications : "reviewed_by"
    admin_users ||--o{ activity_logs : "performed_by"
    inquiries ||--o| clients : "converts_to"
    clients ||--o{ activity_logs : "associated_with"
```

---

## 2. DETAILED TABLE SPECIFICATIONS

### 2.1 Existing Table: `public.applications` (Preserved & Enhanced)
The existing table currently used by the recruitment form is preserved with backward compatibility, adding operational tracking fields for studio review.

```sql
-- Existing recruitment applications table
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  -- Candidate Submission Data
  full_name TEXT NOT NULL CHECK (length(trim(full_name)) > 0),
  email TEXT NOT NULL CHECK (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  primary_skillset TEXT NOT NULL CHECK (primary_skillset IN ('short-form', 'long-form', 'thumbnail', 'motion-graphics', 'operations', 'other')),
  portfolio_url TEXT NOT NULL CHECK (portfolio_url ~* '^https?://'),
  brief_pitch TEXT,
  
  -- Studio Operational Management Fields (NEW)
  status TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'HIRED', 'REJECTED', 'ARCHIVED')),
  internal_notes TEXT,
  reviewed_by UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
  rating SMALLINT CHECK (rating BETWEEN 1 AND 5)
);

-- Indexes for Admin Filtering
CREATE INDEX IF NOT EXISTS idx_applications_created_at ON public.applications (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_applications_status ON public.applications (status);
CREATE INDEX IF NOT EXISTS idx_applications_email ON public.applications (email);
CREATE INDEX IF NOT EXISTS idx_applications_skillset ON public.applications (primary_skillset);
```

---

### 2.2 New Table: `public.inquiries` (Client Leads)
Stores incoming client project requests from the public Client Inquiry System.

```sql
-- Client project inquiries table
CREATE TABLE IF NOT EXISTS public.inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inquiry_number TEXT NOT NULL UNIQUE, -- Formatted: INQ-2026-0001
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Client Contact Information
  full_name TEXT NOT NULL CHECK (length(trim(full_name)) > 0),
  brand_name TEXT,
  email TEXT NOT NULL CHECK (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  phone TEXT,
  social_link TEXT,
  preferred_contact_method TEXT NOT NULL DEFAULT 'email' CHECK (preferred_contact_method IN ('email', 'whatsapp', 'phone')),

  -- Project Scope & Parameters
  service_required TEXT NOT NULL CHECK (service_required IN (
    'short_form_editing',
    'youtube_long_form',
    'thumbnail_design',
    'website_development',
    'content_repurposing',
    'creator_operations',
    'other'
  )),
  project_description TEXT NOT NULL CHECK (length(trim(project_description)) >= 10),
  estimated_budget TEXT CHECK (estimated_budget IN (
    'under_1000',
    '1000_3000',
    '3000_5000',
    '5000_plus',
    'custom'
  )),
  delivery_timeline TEXT CHECK (delivery_timeline IN (
    'immediate_rush',
    'one_to_two_weeks',
    'two_to_four_weeks',
    'monthly_retainer',
    'flexible'
  )),

  -- Pipeline & Lead Governance
  lead_status TEXT NOT NULL DEFAULT 'NEW' CHECK (lead_status IN (
    'NEW',
    'CONTACTED',
    'QUALIFIED',
    'PROPOSAL_SENT',
    'CONVERTED',
    'LOST'
  )),
  source TEXT NOT NULL DEFAULT 'website_inquiry_modal',
  assigned_to UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
  internal_notes TEXT,
  converted_client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL
);

-- Indexes for high-performance dashboard filtering and search
CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON public.inquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inquiries_lead_status ON public.inquiries (lead_status);
CREATE INDEX IF NOT EXISTS idx_inquiries_service ON public.inquiries (service_required);
CREATE INDEX IF NOT EXISTS idx_inquiries_email ON public.inquiries (email);
CREATE INDEX IF NOT EXISTS idx_inquiries_assigned_to ON public.inquiries (assigned_to);
```

---

### 2.3 New Table: `public.clients` (Active Studio Roster)
Manages converted creators, monthly retainer accounts, and project contracts.

```sql
-- Agency clients table
CREATE TABLE IF NOT EXISTS public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Brand & Client Profile
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  brand_name TEXT,
  email TEXT NOT NULL UNIQUE CHECK (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  phone TEXT,
  channel_url TEXT,

  -- Commercial & Contract Details
  client_status TEXT NOT NULL DEFAULT 'ONBOARDING' CHECK (client_status IN (
    'ONBOARDING',
    'ACTIVE',
    'PAUSED',
    'COMPLETED',
    'ARCHIVED'
  )),
  primary_service TEXT NOT NULL,
  monthly_retainer_usd NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (monthly_retainer_usd >= 0),
  total_deal_value_usd NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (total_deal_value_usd >= 0),
  contract_start_date DATE,
  contract_end_date DATE,

  -- Reference back to original lead
  origin_inquiry_id UUID REFERENCES public.inquiries(id) ON DELETE SET NULL,
  internal_notes TEXT
);

CREATE INDEX IF NOT EXISTS idx_clients_status ON public.clients (client_status);
CREATE INDEX IF NOT EXISTS idx_clients_email ON public.clients (email);
```

---

### 2.4 New Table: `public.admin_users` (Role-Based Authorization Structure)
Strictly separated from public client profiles, linking directly to Supabase Auth's `auth.users(id)`.

```sql
-- Internal agency administrators table
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  email TEXT NOT NULL UNIQUE CHECK (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  full_name TEXT NOT NULL CHECK (length(trim(full_name)) > 0),
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('owner', 'co_founder', 'admin')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_login_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_admin_users_role ON public.admin_users (role);
CREATE INDEX IF NOT EXISTS idx_admin_users_active ON public.admin_users (is_active);
```

---

### 2.5 New Table: `public.activity_logs` (Audit & Governance Trail)
Records critical actions (status updates, notes, candidate reviews, client onboarding).

```sql
-- Activity & audit log
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  admin_id UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
  admin_email TEXT NOT NULL,
  action TEXT NOT NULL, -- e.g. INQUIRY_STATUS_CHANGED, NOTE_APPENDED, APPLICATION_REVIEWED
  entity_type TEXT NOT NULL CHECK (entity_type IN ('inquiry', 'application', 'client', 'admin')),
  entity_id UUID,
  details JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON public.activity_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_entity ON public.activity_logs (entity_type, entity_id);
```

---

## 3. AUTOMATION TRIGGERS

### 3.1 Automatic `updated_at` Timestamp Maintenance
```sql
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_applications_updated_at
  BEFORE UPDATE ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_inquiries_updated_at
  BEFORE UPDATE ON public.inquiries
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_clients_updated_at
  BEFORE UPDATE ON public.clients
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_admin_users_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
```

### 3.2 Human-Readable Inquiry Number Sequence (`INQ-2026-0001`)
```sql
CREATE SEQUENCE IF NOT EXISTS public.inquiry_num_seq START 1;

CREATE OR REPLACE FUNCTION public.generate_inquiry_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.inquiry_number IS NULL OR length(trim(NEW.inquiry_number)) = 0 THEN
    NEW.inquiry_number := 'INQ-' || TO_CHAR(now(), 'YYYY') || '-' || LPAD(nextval('public.inquiry_num_seq')::TEXT, 4, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_inquiries_number
  BEFORE INSERT ON public.inquiries
  FOR EACH ROW EXECUTE FUNCTION public.generate_inquiry_number();
```

---

## 4. ROW LEVEL SECURITY (RLS) POLICIES

### 4.1 Security Definer Authorization Helper Functions
```sql
-- Helper 1: Verify current caller is an active administrator
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE id = auth.uid()
      AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Helper 2: Verify current caller has owner or co_founder privilege
CREATE OR REPLACE FUNCTION public.is_owner_or_cofounder()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE id = auth.uid()
      AND is_active = true
      AND role IN ('owner', 'co_founder')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;
```

### 4.2 Strict Table Policies

#### A. `inquiries`
```sql
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

-- Anonymous public visitors can ONLY insert valid inquiries
CREATE POLICY "Public anonymous insert inquiries"
ON public.inquiries FOR INSERT TO anon
WITH CHECK (
  full_name IS NOT NULL AND length(trim(full_name)) > 0 AND
  email IS NOT NULL AND length(trim(email)) > 0 AND
  service_required IS NOT NULL AND
  project_description IS NOT NULL AND length(trim(project_description)) >= 10
);

-- Public cannot view, modify, or delete inquiries
CREATE POLICY "Deny public select inquiries" ON public.inquiries FOR SELECT TO anon USING (false);
CREATE POLICY "Deny public update inquiries" ON public.inquiries FOR UPDATE TO anon USING (false);
CREATE POLICY "Deny public delete inquiries" ON public.inquiries FOR DELETE TO anon USING (false);

-- Active administrators can read and update inquiries
CREATE POLICY "Admins full manage inquiries"
ON public.inquiries FOR ALL TO authenticated
USING (public.is_active_admin())
WITH CHECK (public.is_active_admin());
```

#### B. `applications`
```sql
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

-- Anonymous public visitors can ONLY insert valid applications
CREATE POLICY "Public anonymous insert applications"
ON public.applications FOR INSERT TO anon
WITH CHECK (
  full_name IS NOT NULL AND length(trim(full_name)) > 0 AND
  email IS NOT NULL AND length(trim(email)) > 0 AND
  primary_skillset IS NOT NULL AND
  portfolio_url IS NOT NULL
);

-- Public cannot view, update or delete
CREATE POLICY "Deny public select applications" ON public.applications FOR SELECT TO anon USING (false);
CREATE POLICY "Deny public update applications" ON public.applications FOR UPDATE TO anon USING (false);
CREATE POLICY "Deny public delete applications" ON public.applications FOR DELETE TO anon USING (false);

-- Active administrators can manage applications
CREATE POLICY "Admins full manage applications"
ON public.applications FOR ALL TO authenticated
USING (public.is_active_admin())
WITH CHECK (public.is_active_admin());
```

#### C. `clients`
```sql
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

-- Completely hidden from anonymous public
CREATE POLICY "Deny public all clients" ON public.clients FOR ALL TO anon USING (false);

-- Managed only by active administrators
CREATE POLICY "Admins manage clients"
ON public.clients FOR ALL TO authenticated
USING (public.is_active_admin())
WITH CHECK (public.is_active_admin());
```

#### D. `admin_users`
```sql
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Public cannot see admins
CREATE POLICY "Deny public all admin_users" ON public.admin_users FOR ALL TO anon USING (false);

-- Admins can read admin profiles (for assignments and avatar displays)
CREATE POLICY "Admins read admin_users"
ON public.admin_users FOR SELECT TO authenticated
USING (public.is_active_admin());

-- Only Owner & Co-Founder can add, modify, or deactivate admins
CREATE POLICY "Owners manage admin_users"
ON public.admin_users FOR ALL TO authenticated
USING (public.is_owner_or_cofounder())
WITH CHECK (public.is_owner_or_cofounder());
```

#### E. `activity_logs`
```sql
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Public cannot view logs
CREATE POLICY "Deny public all activity_logs" ON public.activity_logs FOR ALL TO anon USING (false);

-- Admins can insert log entries
CREATE POLICY "Admins insert activity_logs"
ON public.activity_logs FOR INSERT TO authenticated
WITH CHECK (public.is_active_admin());

-- Only Owners & Co-Founders can read audit logs
CREATE POLICY "Owners read activity_logs"
ON public.activity_logs FOR SELECT TO authenticated
USING (public.is_owner_or_cofounder());
```
