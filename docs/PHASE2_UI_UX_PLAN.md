# KLUSTEERR PHASE 2 — UI/UX DESIGN & COMPONENT SPECIFICATION

## 1. DESIGN SYSTEM & VISUAL IDENTITY

The Phase 2 Admin Dashboard and Client Inquiry System extend Klusteerr's **Luxury Creative Glassmorphism** design language into operational interfaces.

### 1.1 Color Palette

```
+-------------------+-------------------+-----------------------------------------+
| Semantic Role     | Hex Value         | Usage                                   |
+-------------------+-------------------+-----------------------------------------+
| Base Canvas       | #070709           | Master background color                 |
| Surface Elevated  | #0F0F12           | Card backgrounds, sidebar, modals       |
| Glass Surface     | rgba(18,18,22,0.6)| Frosted panels with backdrop-filter     |
| Border Stroke     | rgba(255,255,255,0.08) | Subtle glass delineation           |
| Primary Glow      | #A855F7 (Purple)  | Main actions, active tabs, brand dot    |
| Secondary Accent  | #00D9FF (Cyan)    | Metrics, indicators, pipeline nodes     |
| Tertiary Accent   | #E94B8F (Magenta) | High-priority alerts, converted tags    |
| Text High-Contrast| #FFFFFF           | Primary headings, card titles           |
| Text Muted        | #9CA3AF           | Secondary labels, timestamps, metadata  |
| Success State     | #22C55E           | Converted leads, active accounts        |
| Warning State     | #F59E0B           | Proposals sent, pending reviews         |
| Danger State      | #EF4444           | Lost leads, rejected candidates, errors |
+-------------------+-------------------+-----------------------------------------+
```

### 1.2 Typography Hierarchy
- **Headline Font:** `'Montserrat', sans-serif` (Section titles, KPI metrics, modal headers).
- **Body & Data Font:** `'Inter', sans-serif` (Data tables, forms, notes, labels).
- **Monospace Font:** `'JetBrains Mono', 'Fira Code', monospace` (Inquiry IDs like `INQ-2026-0001`, timestamps).

---

## 2. PUBLIC CLIENT INQUIRY MODAL SPECIFICATION

The Client Inquiry Modal (`#inquiry-modal`) opens when visitors click "Book a Discovery Call" or "Start a Project".

### 2.1 Modal Structure & Progressive Disclosure
To maximize conversion, the form is structured into **two logical visual steps**:

```
+-------------------------------------------------------------------------------+
|                             CLIENT INQUIRY MODAL                              |
|                       "Let's Build Something Unforgettable"                   |
+-------------------------------------------------------------------------------+
|  STEP 1: BRAND & SERVICE                       STEP 2: PROJECT & BUDGET       |
|  • Full Name [required]                        • Project Description [min 10] |
|  • Brand / Business Name                       • Estimated Budget [Pills]     |
|  • Work Email [required]                         <$1K | $1K-$3K | $3K-$5K | $5K+|
|  • Phone / WhatsApp Number                     • Expected Timeline [Pills]    |
|  • Channel / Website Link                        Rush | 1-2 wks | 2-4 wks| Retainer|
|  • Service Required [Dropdown]                 • Preferred Contact [Radio]    |
|    - Short Form Video Editing                    ( ) Email  ( ) WhatsApp      |
|    - Long Form Video Editing                                                  |
|    - Thumbnail Systems                                                        |
|    - Content Repurposing                                                      |
|    - Web Experience Development                                               |
+-------------------------------------------------------------------------------+
|  [ Cancel ]                                            [ Submit Project Inquiry ]|
+-------------------------------------------------------------------------------+
```

### 2.2 Micro-Interactions & Feedback
- **Radio & Pill Buttons:** Budget and timeline selectors use frosted glass pills that glow purple (`#A855F7`) when selected.
- **Input Error States:** Fields failing validation glow crimson (`box-shadow: 0 0 14px rgba(239, 68, 68, 0.25)`) with an inline tooltip.
- **Success State:** On submission, the form fades out to reveal a luxury confirmation card with an animated checkmark:
  > *"Inquiry Received! Our creative director reviews new projects within 24 hours. A confirmation email has been dispatched."*

---

## 3. ADMIN DASHBOARD INTERFACE SPECIFICATION

### 3.1 Layout Architecture (Desktop $> 1024$px)
A fixed-width sidebar on the left with a fluid, multi-column content viewport on the right:

```
+------------------+--------------------------------------------------------------------+
| KLUSTEERR.       |  [Search inquiries, clients, candidates...]  [Live Status] [Admin] |
+------------------+--------------------------------------------------------------------+
| [=] Overview     |  +----------------+ +----------------+ +----------------+ +--------+
| [@] Inquiries (4)|  | TOTAL INQ: 142 | | NEW LEADS: 4   | | ACTIVE CL.: 12 | | APP: 28|
| [*] Applications |  | +18% this mo   | | Action Req.    | | $38.4k MRR     | | 3 rev|
| [&] Clients      |  +----------------+ +----------------+ +----------------+ +--------+
| [!] Activity Log |                                                                    |
|                  |  PIPELINE FUNNEL & RECENT INQUIRIES                                |
|                  |  +---------------------------------------------------------------+ |
|                  |  | ID       | BRAND/NAME    | SERVICE     | BUDGET | STATUS      | |
|                  |  | INQ-001  | Apex Creators | Short-Form  | $3K-5K | [NEW]       | |
|                  |  | INQ-002  | Horizon Media | Long-Form   | $5K+   | [QUALIFIED] | |
|                  |  | INQ-003  | David G.      | Thumbnails  | $1K-3K | [PROPOSAL]  | |
|                  |  +---------------------------------------------------------------+ |
| [x] Logout       |                                                                    |
+------------------+--------------------------------------------------------------------+
```

### 3.2 View 1: Executive Overview
- **Metric Cards (4x):**
  - **Total Inquiries:** Lifetime count and 30-day velocity.
  - **New Leads:** Inquiries in `NEW` status requiring initial contact.
  - **Active Retainers:** Current active client accounts and monthly contract value (MRR).
  - **Recruitment Pipeline:** Pending applications awaiting review.
- **Pipeline Stage Distribution Bar:** Visual progress chart showing lead distribution across the 5 stages:
  `[ NEW (15%) | CONTACTED (25%) | QUALIFIED (30%) | PROPOSAL (20%) | CONVERTED (10%) ]`
- **Recent Activity Feed:** Chronological cards showing recent admin updates (e.g., *"Alex updated INQ-2026-0042 to PROPOSAL SENT"*).

### 3.3 View 2: Client Inquiry & Lead Management
- **Controls Toolbar:**
  - Search bar (queries name, brand, email, or inquiry number).
  - Status filter dropdown (`ALL`, `NEW`, `CONTACTED`, `QUALIFIED`, `PROPOSAL_SENT`, `CONVERTED`, `LOST`).
  - Service filter dropdown.
  - Quick action: "Export CSV".
- **Data Table Elements:**
  - `Inquiry ID` (clickable, opens Slide-Over Drawer).
  - `Client Name / Brand` with preferred contact icon (Email / WhatsApp badge).
  - `Service Required`.
  - `Budget Tier` (formatted pill).
  - `Lead Status` (color-coded badge).
  - `Created At` (relative time: e.g. "2 hours ago").
  - `Actions` (quick status change dropdown, view details button).

### 3.4 Slide-Over Inquiry Detail Drawer
When an inquiry is clicked, a 520px wide glass slide-over drawer animates from the right:
- **Header:** Inquiry number, client name, submission timestamp.
- **Contact Details:** One-click email (`mailto:`) and WhatsApp deep link (`https://wa.me/...`).
- **Project Scope:** Full project description, delivery timeline, budget tier.
- **Lead Governance Section:**
  - Status Changer (One-click transition pills).
  - Assign Administrator selector.
  - Convert to Active Client button (pre-populates Client Roster entry).
- **Internal Notes Thread:** Chronological internal notes with author name and timestamp. Form to append new notes.

### 3.5 View 3: Recruitment Management
- **List/Card Grid:** Displays candidate applications.
- **Candidate Card Details:**
  - Full Name, Email, Skillset Badge (Short Form, Motion Graphics, etc.).
  - One-Click Showreel Button (opens Vimeo / YouTube / Drive link in new secure tab).
  - Brief Pitch text accordion.
  - Status pills (`NEW`, `UNDER_REVIEW`, `SHORTLISTED`, `HIRED`, `REJECTED`).
  - Internal rating (1 to 5 stars) and reviewer notes.

### 3.6 View 4: Client & Retainer Management
- **Roster Table:**
  - Client / Brand Name, Primary Service, Monthly Retainer Value, Contract Dates.
  - Status badge (`ONBOARDING`, `ACTIVE`, `PAUSED`, `COMPLETED`).
  - Origin Inquiry link.

---

## 4. RESPONSIVE DASHBOARD ADAPTATIONS

```
+-----------------------+-------------------------------------------------------+
| Device Breakpoint     | Layout Behavior                                       |
+-----------------------+-------------------------------------------------------+
| Desktop (> 1024px)    | Fixed 260px Sidebar + Multi-column Data Views         |
| Tablet (768px - 1024px)| Collapsed Icon-Only Sidebar + Scrollable Data Tables   |
| Mobile (< 768px)      | Off-canvas Hamburger Drawer + Card-Stack Data Layout  |
+-----------------------+-------------------------------------------------------+
```

### Mobile Card-Stack Transformation
On mobile screens ($\le 768$px), wide data tables automatically transform into stacked glass cards. Instead of horizontal scrolling, each inquiry renders as an individual touch-friendly card showing the brand name, service, budget, and a prominent status badge.
