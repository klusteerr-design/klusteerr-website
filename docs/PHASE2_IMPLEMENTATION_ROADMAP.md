# KLUSTEERR PHASE 2 — IMPLEMENTATION ROADMAP & EXECUTION GUIDE

> [!IMPORTANT]
> **Planning Document Only:** This roadmap is for review and architectural sign-off. Implementation must not commence until explicit user approval is granted.

---

## 1. IMPLEMENTATION STAGES OVERVIEW

```mermaid
flowchart TD
    S1["Stage 1: Database Migration & RLS Deployment<br/>(Executed manually in Supabase SQL Editor)"] --> S2["Stage 2: Client Inquiry Public Modal<br/>(HTML, CSS, JS in public website)"]
    S2 --> S3["Stage 3: Vite MPA Configuration & Admin Shell<br/>(admin.html + Auth Guard + Login View)"]
    S3 --> S4["Stage 4: Executive Overview & Metrics<br/>(KPI Cards, Pipeline Funnel, Activity Stream)"]
    S4 --> S5["Stage 5: Lead & Inquiry Management Module<br/>(Data Table, Search/Filter, Detail Drawer, Notes)"]
    S5 --> S6["Stage 6: Recruitment & Client Modules<br/>(Candidate Reviewer, Client Roster)"]
    S6 --> S7["Stage 7: Anti-Spam, Hardening & E2E Testing<br/>(Honeypot, XSS sanitization, Production Build)"]
```

---

## 2. STEP-BY-STEP STAGE BREAKDOWN

### STAGE 1 — Database Architecture & RLS Migration
* **Dependencies:** Supabase Project Access (`xmbphuexiloswiekkgyc`).
* **Actions:**
  1. Prepare SQL migration scripts for manual owner deployment.
  2. Create tables: `inquiries`, `clients`, `admin_users`, `activity_logs`.
  3. Alter existing `applications` table to add status tracking and internal notes.
  4. Create sequence and trigger for automated human-readable inquiry numbers (`INQ-2026-0001`).
  5. Deploy Security Definer helper functions: `is_active_admin()` and `is_owner_or_cofounder()`.
  6. Apply strict Row Level Security (RLS) policies:
     - `anon` gets `INSERT-only` on `inquiries` and `applications`.
     - `anon` gets zero `SELECT`, `UPDATE`, or `DELETE`.
     - Verified admins get full management access.
  7. Seed initial admin owner user into `admin_users`.
* **Verification:** Execute console queries to confirm public reads are blocked (403/empty array).

---

### STAGE 2 — Client Inquiry Public Modal
* **Dependencies:** Stage 1 (public `inquiries` table must accept inserts).
* **Actions:**
  1. Add `#inquiry-modal` dialog markup into `index.html`.
  2. Implement `src/components/inquiry-modal.js`:
     - Form submission handler.
     - Validation: Required fields, email regex, minimum project description length.
     - Budget and timeline pill selection logic.
     - Anti-spam honeypot and client cooldown check.
     - Supabase `insert` call into `inquiries`.
     - Success card display with auto-dismiss.
  3. Style `#inquiry-modal` in `src/style.css` matching existing luxury dark glassmorphism.
  4. Wire "Book a Discovery Call" CTA buttons in navbar and hero to trigger modal.
* **Verification:** Submit sample test inquiry; confirm record appears in Supabase `inquiries` table; confirm toast and success state.

---

### STAGE 3 — Vite Multi-Page Architecture & Admin Auth
* **Dependencies:** Stage 1 (`admin_users` table).
* **Actions:**
  1. Update `vite.config.js` with Rollup input definitions for `index.html` and `admin.html`.
  2. Create `admin.html` as the entry point for the operations portal.
  3. Create `src/admin/admin.css` with dashboard layout styles (sidebar, header, viewport).
  4. Create `src/admin/auth/auth-guard.js`:
     - Listen for `supabase.auth.onAuthStateChange`.
     - Check session validity and execute `is_active_admin()` check.
     - If unauthenticated, render `login-view.js`.
     - If unauthorized (valid user but not an admin), sign out and show access denied.
     - If authorized, mount dashboard app shell.
* **Verification:** Test logging in with non-admin credentials (confirm access denied); test logging in with provisioned admin credentials (confirm shell renders).

---

### STAGE 4 — Executive Overview Dashboard
* **Dependencies:** Stage 3 (Admin shell mounted).
* **Actions:**
  1. Implement `src/admin/views/overview-view.js`.
  2. Fetch aggregated metrics via Supabase queries:
     - Total Inquiries count & 30-day velocity.
     - New Leads count (`lead_status = 'NEW'`).
     - Active Clients count & Total Retainer MRR.
     - Pending Applications count (`status = 'NEW'`).
  3. Render Pipeline Funnel visual.
  4. Render Recent Activity stream.
* **Verification:** Confirm KPI card values accurately reflect database counts.

---

### STAGE 5 — Lead & Inquiry Management Module
* **Dependencies:** Stage 4.
* **Actions:**
  1. Implement `src/admin/views/inquiries-view.js`.
  2. Build data table with search, status filters, and service filters.
  3. Build Slide-Over Inquiry Detail Drawer:
     - Display full project description, budget, and timeline.
     - Status transition selector (New -> Contacted -> Qualified -> Proposal Sent -> Converted / Lost).
     - Internal notes thread (append note with timestamp and admin author).
     - Direct WhatsApp (`https://wa.me/...`) and Email deep links.
  4. Add audit log dispatch on status change or note append.
* **Verification:** Change an inquiry status; confirm database reflects update; confirm activity log entry is created.

---

### STAGE 6 — Recruitment & Client Management Modules
* **Dependencies:** Stage 5.
* **Actions:**
  1. Implement `src/admin/views/candidates-view.js`:
     - Filterable candidate table (Short form, motion graphics, thumbnails, etc.).
     - Portfolio review link button.
     - Candidate status changer (New, Reviewing, Shortlisted, Hired, Rejected).
     - Reviewer rating and notes.
  2. Implement `src/admin/views/clients-view.js`:
     - Active client roster table.
     - Add new client modal (manual or converted from inquiry).
     - Retainer and deal value management.
* **Verification:** Review candidate status; convert an inquiry to active client; confirm roster updates.

---

### STAGE 7 — Hardening, Anti-Spam & Final Production Build
* **Dependencies:** Stages 1–6.
* **Actions:**
  1. Verify strict DOM HTML sanitization across all user-rendered fields via `escapeHtml()`.
  2. Verify honeypot and client cooldown on public forms.
  3. Run `npm run build` to verify clean compilation of both `index.html` and `admin.html`.
  4. Audit production bundle footprints.
  5. Perform responsive checks (Desktop, Tablet, Mobile).
* **Verification:** Zero build warnings, zero XSS vectors, and clean Lighthouse audit.

---

## 3. SUMMARY DELIVERABLE MATRIX

| Category | Details |
| :--- | :--- |
| **Preserved Functionality** | Entire public website, Hero playhead, word rotator, 3D carousel, marquee, services grid, Why Us cards, pipeline mockup, recruitment modal, existing `.env` and Supabase endpoint. |
| **New Public Functionality** | Public Client Inquiry Modal (`#inquiry-modal`), project scope selectors, budget/timeline pills, anti-spam honeypot. |
| **New Admin Functionality** | Multi-Page `/admin.html` portal, Supabase Auth login, RBAC guard, KPI overview, Inquiry management table with slide-over drawer, Candidate hiring pipeline, Active client roster, Audit logging. |
| **Database Changes** | 4 new tables (`inquiries`, `clients`, `admin_users`, `activity_logs`), enhanced `applications` table, RLS policies, automated triggers for inquiry numbers and timestamps. |
| **Security Mitigations** | No public admin signups, strict RBAC via `admin_users`, zero-trust RLS policies, honeypot bot defense, submission cooldown, strict XSS escaping. |
| **Files Expected to Change** | `index.html`, `vite.config.js`, `src/style.css`, new components in `src/components/`, new admin portal in `src/admin/`. |
| **Execution Stages** | 7 phased, non-breaking stages. |

---

> [!NOTE]
> **STOP CONDITION REACHED:** Architecture and planning are fully documented. Waiting for explicit user approval before modifying code or performing migrations.
