# KLUSTEERR — CLIENT PROJECT INQUIRIES DATABASE SCHEMA & RLS SETUP

> [!IMPORTANT]
> **Owner Action Required:** The client project inquiry table (`public.inquiries`) is not yet initialized on the live Supabase instance (`https://xmbphuexiloswiekkgyc.supabase.co`).
> To enable cloud database storage for incoming client project inquiries, copy and execute the SQL script below in your **Supabase Dashboard → SQL Editor**.

---

## 1. Context & Architecture Separation

- **Recruitment Applications (`public.applications`):** Preserved untouched. Stores job applicant resumes, portfolios, and pitches.
- **Client Project Inquiries (`public.inquiries`):** Dedicated table for prospective clients seeking agency services (Short-form, Long-form, Thumbnails, Web Development, etc.).
- **Zero-Trust Security:** Row Level Security (RLS) is strictly enforced. Anonymous web visitors have write-only (`INSERT`) permissions with field validation. Reading (`SELECT`), modifying (`UPDATE`), or deleting (`DELETE`) records is strictly blocked for the public `anon` role, safeguarding client contact info and project budgets from unauthorized access.

---

## 2. Supabase SQL Migration Script

```sql
-- ==============================================================================
-- KLUSTEERR CLIENT INQUIRIES TABLE & RLS POLICIES
-- Target Supabase Instance: https://xmbphuexiloswiekkgyc.supabase.co
-- ==============================================================================

-- 1. Create the inquiries table
CREATE TABLE IF NOT EXISTS public.inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Client Contact Information
  full_name TEXT NOT NULL CHECK (length(trim(full_name)) > 0),
  email TEXT NOT NULL CHECK (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  brand_name TEXT,
  website_or_social TEXT,

  -- Project Scope & Parameters
  service_required TEXT NOT NULL CHECK (service_required IN (
    'Short-form Video Editing',
    'YouTube & Long-form Video Editing',
    'Thumbnail Design',
    'Website Development',
    'Multiple Services',
    'Other'
  )),
  project_description TEXT NOT NULL CHECK (length(trim(project_description)) >= 5),
  estimated_budget TEXT CHECK (estimated_budget IN (
    'Under ₹5,000',
    '₹5,000–₹15,000',
    '₹15,000–₹30,000',
    '₹30,000–₹50,000',
    '₹50,000+',
    'Not decided yet'
  )),
  deadline TEXT,

  -- Pipeline & Workflow
  status TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN (
    'NEW',
    'CONTACTED',
    'IN_DISCUSSION',
    'PROPOSAL_SENT',
    'CONVERTED',
    'ARCHIVED'
  )),
  source TEXT NOT NULL DEFAULT 'website_inquiry_form',
  internal_notes TEXT
);

-- 2. Indexes for High-Performance Admin Filtering
CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON public.inquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inquiries_email ON public.inquiries (email);
CREATE INDEX IF NOT EXISTS idx_inquiries_service ON public.inquiries (service_required);
CREATE INDEX IF NOT EXISTS idx_inquiries_status ON public.inquiries (status);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

-- 4. Drop existing policies if any
DROP POLICY IF EXISTS "Allow public inquiry submission" ON public.inquiries;
DROP POLICY IF EXISTS "Deny public read access to inquiries" ON public.inquiries;
DROP POLICY IF EXISTS "Deny public update access to inquiries" ON public.inquiries;
DROP POLICY IF EXISTS "Deny public delete access to inquiries" ON public.inquiries;

-- 5. RLS Policy: Allow public anonymous visitors to ONLY INSERT inquiries with required fields
CREATE POLICY "Allow public inquiry submission"
ON public.inquiries
FOR INSERT
TO anon
WITH CHECK (
  full_name IS NOT NULL AND length(trim(full_name)) > 0 AND
  email IS NOT NULL AND length(trim(email)) > 0 AND
  service_required IS NOT NULL AND
  project_description IS NOT NULL AND length(trim(project_description)) >= 5
);

-- 6. RLS Policy: Deny public SELECT (protects client PII and project details from enumeration)
CREATE POLICY "Deny public read access to inquiries"
ON public.inquiries
FOR SELECT
TO anon
USING (false);

-- 7. RLS Policy: Deny public UPDATE and DELETE
CREATE POLICY "Deny public update access to inquiries"
ON public.inquiries
FOR UPDATE
TO anon
USING (false);

CREATE POLICY "Deny public delete access to inquiries"
ON public.inquiries
FOR DELETE
TO anon
USING (false);
```

---

## 3. Verification Steps in Supabase Dashboard

1. Navigate to **Supabase Dashboard → Project xmbphuexiloswiekkgyc**.
2. Open **SQL Editor** from the left navigation.
3. Paste the SQL script above and click **Run**.
4. Navigate to **Table Editor** to confirm the `inquiries` table is listed with RLS enabled (padlock icon).
5. Verify in **Authentication → Policies** that:
   - `Allow public inquiry submission` (INSERT for `anon`) is active.
   - `Deny public read access to inquiries` (SELECT for `anon`) is active.
