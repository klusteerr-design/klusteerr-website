# KLUSTEERR PHASE 2 — SYSTEM ARCHITECTURE BLUEPRINT

## 1. ARCHITECTURAL PHILOSOPHY & CONSTRAINTS

This document establishes the system architecture for **Phase 2 of the Klusteerr Platform**: transitioning the existing single-page landing site into a **dual-surface creative agency operations platform** (Public Agency Landing + Secure Admin Operations Portal).

### Core Architectural Principles
1. **Preserve Existing Technology Foundation:** Built strictly on **Vite 5 + Vanilla JavaScript (ES Modules) + Native CSS3**. No migration to React, Next.js, Vue, or Svelte.
2. **Zero Public Landing Page Degradation:** The public website must retain its ultra-fast initial load footprint (~18 KB total gzipped assets), liquid-glass aesthetics, film grain overlays, responsive accordion interactions, and 3D portfolio carousel without adding framework overhead.
3. **Physical Bundle Isolation via Vite Multi-Page Architecture (MPA):** Public visitors must **never** download admin dashboard code, authentication guards, data tables, or admin management scripts.
4. **Backend-as-a-Service (BaaS) Governance:** All persistence and authorization are powered by **Supabase (PostgreSQL)**, guarded by zero-trust PostgreSQL Row Level Security (RLS) policies and security-definer authorization functions.

---

## 2. DUAL-SURFACE ARCHITECTURAL MODEL

The platform is structured into two distinct execution surfaces:

```
+---------------------------------------------------------------------------------------+
|                                KLUSTEERR PLATFORM                                     |
+-------------------------------------------+-------------------------------------------+
|               SURFACE 1                   |                 SURFACE 2                 |
|         Public Creative Studio            |         Admin Operations Portal           |
|            (/index.html)                  |              (/admin.html)                |
+-------------------------------------------+-------------------------------------------+
| • Hero showcase & word rotator            | • Supabase Email/Password Auth            |
| • 3D Carousel & category filtering        | • Route Authentication & RBAC Guard       |
| • Creative pipeline & services            | • Executive KPI Overview & Trends         |
| • Recruitment Application Modal (existing)| • Client Inquiry Pipeline (Kanban/Table)  |
| • Client Inquiry Lead Modal (NEW)         | • Recruitment Reviewer & Status Flow      |
| • Vanilla JS Interaction Engine           | • Active Client & Retainer Roster         |
| • Public bundle: ~18 KB gzip              | • Audit & Activity Logs Stream            |
+-------------------------------------------+-------------------------------------------+
|                                     SUPABASE                                          |
|                PostgreSQL 15+ Engine | Auth GoTrue | Storage S3                       |
|           Row Level Security (RLS) & Role-Based Authorization Guard                   |
+---------------------------------------------------------------------------------------+
```

### Why Vite MPA (Multi-Page Application) is the Optimal Choice
Instead of introducing a client-side router (which increases public bundle size and exposes private admin route definitions in public JS bundles), Vite's native multi-page configuration builds two isolated HTML entry points:

```javascript
// vite.config.js (Proposed Configuration)
import { resolve } from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 3000
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        admin: resolve(__dirname, 'admin.html')
      }
    }
  }
});
```

#### Strategic Advantages:
- **Security by Compartmentalization:** Public visitors hitting `/` only load `index.html` and `src/main.js`. Admin code (`src/admin/*`) is physically absent from public bundles.
- **Fast Development Cycles:** Both public site and admin portal share the same Vite HMR (Hot Module Replacement) dev server on port 3000.
- **Hosting Portability:** Both `index.html` and `admin.html` compile into static HTML/JS/CSS assets ready for deployment on Vercel, Netlify, or Cloudflare Pages without specialized server runtimes.

---

## 3. PROPOSED PROJECT DIRECTORY STRUCTURE

```
klusteerr-website-main/
├── index.html                   # Public agency landing page
├── admin.html                   # Secure admin portal entry page
├── vite.config.js               # Multi-page build configuration
├── package.json                 # Project scripts and dev dependencies
├── .env                         # Active environment variables (git-ignored)
├── .env.example                 # Sanitized template for environment variables
├── public/
│   └── favicon.svg              # SVG brand mark
├── src/
│   ├── main.js                  # Public site engine (existing + inquiry modal trigger)
│   ├── style.css                # Public site styling (existing design system)
│   ├── components/
│   │   ├── toast.js             # Shared floating toast notification engine
│   │   └── inquiry-modal.js     # Public Client Inquiry modal form controller
│   └── admin/
│       ├── admin.js             # Admin dashboard orchestrator & router
│       ├── admin.css            # Dark luxury admin design system (tables, cards, drawers)
│       ├── auth/
│       │   ├── auth-guard.js    # Session listener & RBAC verification
│       │   └── login-view.js    # Admin login screen component
│       ├── services/
│       │   ├── supabase.js      # Supabase client singleton
│       │   ├── inquiry-api.js   # Inquiry queries, mutations & status transitions
│       │   ├── applicant-api.js # Recruitment queries & candidate status transitions
│       │   ├── client-api.js    # Client records & retainer management
│       │   └── activity-api.js  # Audit log recorder
│       ├── utils/
│       │   ├── sanitize.js      # Strict DOM HTML sanitizer (XSS protection)
│       │   └── formatters.js    # Currency, timestamp, and status badge helpers
│       └── views/
│           ├── overview-view.js # KPI cards, pipeline funnel, recent activity
│           ├── inquiries-view.js# Inquiries table, search, filters, detail drawer
│           ├── candidates-view.js# Recruitment candidate review & portfolio inspector
│           ├── clients-view.js  # Active client roster, deal values, and notes
│           └── audit-view.js    # System activity and governance logs
└── docs/
    ├── SUPABASE_SECURITY.md     # Phase 1 security audit & policy reference
    ├── PHASE2_ARCHITECTURE.md   # This document
    ├── PHASE2_DATABASE_SCHEMA.md# Database tables, keys, triggers & RLS
    ├── PHASE2_SECURITY_PLAN.md  # Auth, RBAC, anti-spam & access control
    ├── PHASE2_UI_UX_PLAN.md     # Visual design, component specs & layouts
    └── PHASE2_IMPLEMENTATION_ROADMAP.md # Step-by-step phased execution guide
```

---

## 4. PUBLIC CLIENT INQUIRY SUBSYSTEM

### Overview
The public landing page currently captures candidate applications via `#application-modal`. Phase 2 introduces a dedicated **Client Inquiry System** to capture qualified creator/brand project leads.

### Integration Points
1. **Navigation CTA:** The desktop and mobile navbar buttons ("Book a Discovery Call") trigger the new **Client Inquiry Modal** (`#inquiry-modal`), while retaining a secondary link to Calendly for direct scheduling.
2. **Hero Action:** The primary Hero CTA ("Book a Call") opens the Inquiry Modal.
3. **Contact Section:** Option 1 in the contact grid allows initiating an inquiry directly.

### Data Flow (Public Client Inquiry)
```
[User Browser]
      │
      ▼
1. User completes Inquiry Form (Name, Brand, Email, Phone, Service, Budget, Timeline)
      │
      ▼
2. Client-side input sanitization & regex validation (email, phone, URLs)
      │
      ▼
3. Anti-spam checks: Honeypot field validation + 15s client submission cooldown
      │
      ▼
4. Direct Supabase PostgREST INSERT:
   supabase.from('inquiries').insert([{ ... }])
      │
      ├───► Database: RLS evaluates (Allows INSERT TO anon; WITH CHECK on required fields)
      │
      ▼
5. Success Response: Form resets, success confirmation card displays, toast fires
```

---

## 5. ADMIN PORTAL ARCHITECTURE

### Architectural Pattern: Vanilla Component Controllers
To prevent code sprawl in `src/admin/`, the dashboard uses an **Event-Driven Controller Pattern**:

```
                       +---------------------------------------+
                       |             admin.html                |
                       +-------------------+-------------------+
                                           │
                                           ▼
                               [src/admin/admin.js]
                                           │
                 +-------------------------+-------------------------+
                 │                                                   │
                 ▼                                                   ▼
     [src/admin/auth/auth-guard.js]                     [src/admin/services/supabase.js]
                 │                                                   │
     (Checks session & RBAC)                               (Singleton Client)
                 │
                 ▼
       ┌───────────────────┬───────────────────┐
       │ Authenticated     │ Unauthenticated   │
       ▼                   ▼                   ▼
[Render App Shell]    [Render Login View]  [Access Denied / 403]
       │
       ▼
[View Dispatcher] ──► Render requested view (Overview, Inquiries, Candidates, Clients)
```

### State Management Strategy
Vanilla JavaScript applications often fail when global state is either non-existent or completely unmanaged. Phase 2 implements a lightweight **Publish/Subscribe App Store** (`src/admin/store.js` ~40 lines) to coordinate:
- Active Admin User Profile (`{ id, email, role, full_name }`)
- Current View Filter & Search State (`{ status: 'ALL', service: 'ALL', query: '' }`)
- Unread/New Counts (New inquiries counter badge, pending applicant counter badge)

---

## 6. ASSET & PERFORMANCE BUDGET

| Metric | Target | Verification Method |
| :--- | :--- | :--- |
| **Public Landing Bundle** | $< 25$ KB gzip total | `npm run build` inspect output |
| **Admin Portal Bundle** | $< 50$ KB gzip total | Code splitting via Rollup |
| **Time to Interactive (TTI)** | $< 0.8$s on 4G | Lighthouse performance audit |
| **First Contentful Paint (FCP)**| $< 0.5$s | Chrome Performance DevTools |
| **Accessibility Score** | $\ge 95$ | axe DevTools / Lighthouse a11y |

---

## 7. ARCHITECTURAL DECISION RECORDS (ADR)

* **ADR-01: Multi-Page Application (MPA) vs Single-Page Application (SPA) with Client Router**
  * *Decision:* Multi-Page Application (`index.html` + `admin.html`).
  * *Rationale:* Completely eliminates admin code leaks into public bundles, ensures zero bundle weight added to public creator landing page, and requires zero client router dependencies.
* **ADR-02: Framework Retention vs Framework Migration**
  * *Decision:* Retain Vite + Vanilla JavaScript.
  * *Rationale:* The existing application is fast, stable, and clean. Adding React or Next.js would require a total rewrite, introduce heavy dependency vulnerability surfaces, and slow down build performance without adding technical necessity for this scale.
* **ADR-03: Direct Supabase Client vs Custom Express/Node Backend**
  * *Decision:* Direct Supabase BaaS utilizing PostgreSQL Row Level Security (RLS) + Security Definer Functions.
  * *Rationale:* Eliminates the cost, hosting complexity, container maintenance, and attack surface of a custom Node.js server. PostgreSQL RLS provides kernel-level authorization guarantees.
