# KLUSTEERR PHASE 2 — SECURITY & AUTHORIZATION BLUEPRINT

## 1. THREAT MODEL & SECURITY MANDATES

As Klusteerr transitions into handling high-value client project inquiries, estimated budgets, creator retainers, and candidate hiring data, the security architecture must adopt a **Zero-Trust Model**.

### Critical Security Mandates
1. **No Public Admin Registration:** The admin portal must have **zero public registration endpoints**. Public users hitting `admin.html` can only see a login interface.
2. **Reject Blind Trust in `authenticated`:** In Supabase, any user with credentials (or any newly registered user if auth signups are ever enabled) receives the `authenticated` role. Granting full table access `TO authenticated` is an insecure anti-pattern. Access must be tied to verified records in `admin_users`.
3. **Reject User-Editable Metadata:** Supabase `raw_user_meta_data` is editable by the user via `supabase.auth.updateUser()`. Authorization roles (`owner`, `co_founder`, `admin`) must **never** be stored in user-editable metadata; they reside in `public.admin_users` or protected `app_metadata`.
4. **Service-Role Key Isolation:** The Supabase `service_role` secret must **never** be referenced in `.env`, client code, or repository assets.
5. **Data Privacy Protection:** Client inquiries and candidate resumes contain personally identifiable information (PII). Under no circumstances can public anonymous visitors read or enumerate these records.

---

## 2. AUTHENTICATION & ACCESS CONTROL FLOW

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Admin User
    participant Browser as Browser (admin.html)
    participant Auth as Supabase Auth (GoTrue)
    participant DB as Supabase PostgreSQL (RLS)

    Admin->>Browser: Enters email and password
    Browser->>Auth: supabase.auth.signInWithPassword(email, password)
    
    alt Invalid Credentials
        Auth-->>Browser: 400 Bad Request
        Browser-->>Admin: Displays "Invalid Credentials" Toast
    else Valid Credentials
        Auth-->>Browser: Returns JWT (Access Token + Refresh Token)
        Browser->>DB: Executes is_active_admin() check
        
        alt User not in admin_users or is_active = false
            DB-->>Browser: Returns false (403 Forbidden)
            Browser->>Auth: supabase.auth.signOut()
            Browser-->>Admin: Displays "Unauthorized Access: Account not provisioned"
        else Active Admin Verified
            DB-->>Browser: Returns true & role (owner / co_founder / admin)
            Browser-->>Admin: Renders Admin Dashboard Shell
        end
    end
```

---

## 3. ADMIN PROVISIONING WORKFLOW (ZERO PUBLIC SIGNUP)

To prevent unauthorized account creation:

### Step 1: Disable Public Signups in Supabase
In **Supabase Dashboard → Authentication → Providers → Email**:
- Toggle **OFF**: `Enable Email Signups`
- Toggle **ON**: `Enable Email Confirmations` (recommended)

### Step 2: Provisioning Initial Agency Owners & Co-Founders
New administrators are provisioned exclusively via:
1. **Supabase Dashboard → Authentication → Users → Invite User** (Sends secure password-creation invite email), OR
2. A database seed script executed in the **SQL Editor** by the database owner:

```sql
-- Step A: Create the user in auth.users via Supabase Admin UI or SQL
-- Step B: Link the authenticated UUID into public.admin_users
INSERT INTO public.admin_users (id, email, full_name, role, is_active)
VALUES (
  '00000000-0000-0000-0000-000000000000', -- UUID from auth.users
  'founder@klusteerr.com',
  'Lead Founder',
  'owner',
  true
)
ON CONFLICT (id) DO UPDATE SET role = EXCLUDED.role, is_active = true;
```

---

## 4. ROLE-BASED ACCESS CONTROL (RBAC) MATRIX

| Role | Scope & Permissions | Key Responsibilities |
| :--- | :--- | :--- |
| **`owner`** | Full platform control: Read/Write Inquiries, Applications, Clients, Audit Logs. Manage other admins (invite, assign roles, revoke access). | Agency Founder & Primary Decision Maker |
| **`co_founder`** | Full platform control: Read/Write Inquiries, Applications, Clients, Audit Logs. Manage other admins. | Agency Co-Founder & Operations Lead |
| **`admin`** | Operational control: Read/Write Inquiries (update status, append notes), Applications (review portfolios), Clients (manage roster). Read-only for admin roster. Cannot view full audit logs. | Senior Producer, Lead Editor, Project Manager |
| **`anon` (Public)** | Write-only (`INSERT`) on `inquiries` and `applications` with strict field constraints. Zero read access. | Website Visitors, Prospective Clients, Applicants |

---

## 5. ANTI-SPAM & RATE LIMITING DEFENSES (PUBLIC FORMS)

Public forms (`#recruitment-form` and `#inquiry-modal`) are vulnerable to automated bot submissions. Phase 2 introduces a **Multi-Layered Defense**:

### Layer 1: Client-Side Honeypot Field
A hidden field that legitimate human users never see or fill out, but automated scrapers populate:
```html
<!-- Invisible to humans; bots populate it -->
<div style="display:none !important;" aria-hidden="true">
  <label for="lead-company-fax">Fax Number</label>
  <input type="text" id="lead-company-fax" name="lead_company_fax" tabindex="-1" autocomplete="off">
</div>
```
In `src/components/inquiry-modal.js`:
```javascript
const honeypot = document.getElementById('lead-company-fax');
if (honeypot && honeypot.value.trim().length > 0) {
  // Silently drop bot submission, render fake success to fool bot
  showToast("Inquiry Received", "Thank you for reaching out.");
  return;
}
```

### Layer 2: Client Submission Throttling (Cooldown)
Prevent rapid programmatic resubmissions from the same browser session:
```javascript
const COOLDOWN_MS = 30000; // 30 seconds
const lastSubmit = localStorage.getItem('last_inquiry_submit');
if (lastSubmit && Date.now() - parseInt(lastSubmit, 10) < COOLDOWN_MS) {
  showToast("Please Wait", "Please wait a moment before sending another inquiry.", true);
  return;
}
```

### Layer 3: Database CHECK Constraints
PostgreSQL enforces minimum string lengths and regex formatting:
```sql
-- Project description must be substantive (>= 10 chars)
project_description TEXT NOT NULL CHECK (length(trim(project_description)) >= 10)
```

### Layer 4: Cloudflare Turnstile (Recommended for Production)
For high-volume production deployments, integrate Cloudflare Turnstile's non-intrusive, privacy-preserving CAPTCHA before calling Supabase.

---

## 6. SUPABASE EDGE FUNCTIONS (PRIVILEGED SERVER OPERATIONS)

Certain high-privilege or webhook-triggered workflows should not occur in the browser:

```
[Inquiry Submitted] ──► [Supabase DB Trigger / Webhook] ──► [Supabase Edge Function]
                                                                     │
                                         ┌───────────────────────────┴───────────────────────────┐
                                         ▼                                                       ▼
                             [Resend / SendGrid API]                                   [Discord / Telegram Alert]
                        Sends confirmation email to client                       Notifies founders of high-ticket lead
```

### Key Edge Function Roles
1. **Transactional Email Notification:** When an inquiry with budget `3000_5000` or `5000_plus` is submitted, an Edge Function dispatches an instant alert to the founders' inbox or Discord webhook.
2. **Client Auto-Responder:** Sends a branded "Inquiry Received — Klusteerr Creative Studio" email with the studio lookbook.

---

## 7. FRONTEND SECURITY & XSS DEFENSES

Because the Admin Dashboard dynamically renders user-submitted text (client descriptions, candidate pitches, and internal notes), all DOM injections must be sanitized:

```javascript
// src/admin/utils/sanitize.js
export function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
```
Direct `element.innerHTML = userContent` is strictly forbidden in the codebase. All user content is either sanitized or rendered via `element.textContent`.
