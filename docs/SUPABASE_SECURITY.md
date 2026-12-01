# KLUSTEERR — SUPABASE CONFIGURATION & SECURITY ARCHITECTURE

## 1. INTEGRATION CONTEXT

- **Active Supabase Project Endpoint:** `https://xmbphuexiloswiekkgyc.supabase.co`
- **Client Publishable Key:** Configured via environment variable (`VITE_SUPABASE_ANON_KEY`) in `.env`
- **Target Table:** `applications`
- **RLS Configuration Status:** **UNVERIFIED / PENDING OWNER DEPLOYMENT**  
  *(Row Level Security must be manually reviewed, applied, and verified by the Supabase project owner in the Supabase Dashboard SQL Editor).*

---

## 2. CLIENT-SIDE SECURITY PRINCIPLES

> [!CAUTION]
> **Vite Environment Variables Are Statically Bundled (Not Secret)**  
> Variables prefixed with `VITE_` are compiled into the client-side JavaScript bundle and are visible to anyone inspecting network requests or DevTools. Storing keys in `.env` keeps them out of Git history, but **does not protect database tables from unauthorized access**.  
> Authorization and access control **must be strictly enforced at the PostgreSQL database layer via Row Level Security (RLS)**.

> [!WARNING]
> **Never Expose the Service-Role Key**  
> Under no circumstances should the `service_role` key be placed in `.env`, client code, or repository files. The service-role key bypasses all RLS policies with full administrative privileges and belongs exclusively in secure server-side runtimes or edge functions.

---

## 3. THREAT MODEL & PRIVACY IMPERATIVE

If Row Level Security is disabled or misconfigured on the `applications` table:
- Any visitor could query the endpoint using the public client key:
  ```javascript
  const { data } = await supabaseClient.from('applications').select('*');
  ```
- This would leak all candidate records: full names, email addresses, portfolio URLs, and confidential pitches, constituting a critical privacy violation.

---

## 4. ROLE-BASED ACCESS CONTROL (RBAC) REQUIREMENTS

### Flaw in Naive `authenticated` Policies
A common misconfiguration is granting full access to `authenticated` users:
```sql
-- INSECURE: Do NOT use
CREATE POLICY "Allow authenticated full access" ON applications FOR ALL TO authenticated USING (true);
```
**Why this is dangerous:** In Supabase, any user with an account (or any newly registered user if signups are open) receives the `authenticated` role. Granting access to `authenticated` allows any registered user to read and delete all candidate submissions.

### Correct Architectural Model: Explicit Role-Based Authorization
Administrator access requires verifying that the user has an explicit administrator claim, for example via:
1. `auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'` (Custom claims set via Supabase Admin API / Dashboard), OR
2. A separate, strictly governed `user_roles` table verified with a security definer function.

---

## 5. PROPOSED ROW LEVEL SECURITY POLICIES (FOR MANUAL DEPLOYMENT)

> [!NOTE]
> The following SQL statements represent **PROPOSED POLICIES** for the project owner to review and execute in the **Supabase Dashboard → SQL Editor**. They are not automatically deployed by this repository.

```sql
-- 1. Ensure Row Level Security is enabled on the applications table
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

-- 2. Drop any legacy or insecure policies
DROP POLICY IF EXISTS "Public can view applications" ON applications;
DROP POLICY IF EXISTS "Enable read access for all users" ON applications;
DROP POLICY IF EXISTS "Allow anon read" ON applications;
DROP POLICY IF EXISTS "Allow authenticated studio admins full access" ON applications;
DROP POLICY IF EXISTS "Allow public application submission" ON applications;

-- 3. PROPOSED: Allow public anonymous visitors to ONLY INSERT applications with non-empty fields
CREATE POLICY "Allow public application submission"
ON applications
FOR INSERT
TO anon
WITH CHECK (
  full_name IS NOT NULL AND length(trim(full_name)) > 0 AND
  email IS NOT NULL AND length(trim(email)) > 0 AND
  primary_skillset IS NOT NULL AND
  portfolio_url IS NOT NULL
);

-- 4. PROPOSED: Explicitly deny public SELECT (reading records)
CREATE POLICY "Deny public read access"
ON applications
FOR SELECT
TO anon
USING (false);

-- 5. PROPOSED: Explicitly deny public UPDATE and DELETE
CREATE POLICY "Deny public update access"
ON applications
FOR UPDATE
TO anon
USING (false);

CREATE POLICY "Deny public delete access"
ON applications
FOR DELETE
TO anon
USING (false);

-- 6. PROPOSED: Grant access ONLY to users with explicit 'admin' role in app_metadata
CREATE POLICY "Allow verified admins full access"
ON applications
FOR ALL
TO authenticated
USING (
  (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
)
WITH CHECK (
  (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
);
```

---

## 6. POST-DEPLOYMENT VERIFICATION PROCEDURE

Once the database owner has created the `applications` table and applied the RLS policies in the Supabase Dashboard, verify the configuration in the browser Developer Tools Console (`F12`):

```javascript
// Test 1: Verify that reading records is blocked for anonymous public users
const { data, error } = await window.supabase
  .createClient(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_ANON_KEY
  )
  .from('applications')
  .select('*');

console.log('Read test result (should be empty or 403):', { data, error });
```

### Verification Criteria:
- `data` must be `[]` (empty) or `null`.
- No candidate records must ever be returned to anonymous callers.
