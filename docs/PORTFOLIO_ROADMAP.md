# KLUSTEERR — CLIENT-FACING PORTFOLIO IMPROVEMENT ROADMAP

> **Purpose:** Phased execution blueprint to transform the Klusteerr website into a high-converting, professional creative agency portfolio.  
> **Current Status:** PHASE 2 COMPLETED — Ready for Phase 3 approval.

---

## 1. PHASED IMPLEMENTATION SEQUENCE

```mermaid
flowchart TD
    P1["Phase 1: Portfolio Architecture & Data Decoupling<br/>[COMPLETED]"] --> P2["Phase 2: Multi-Format Portfolio Showcase Engine<br/>[COMPLETED]"]
    P2 --> P3["Phase 3: Audio Design & Interactive Video Lightbox<br/>[READY FOR APPROVAL]"]
    P3 --> P4["Phase 4: Client Project Inquiry & Scope Funnel<br/>(Direct quote request modal with budget/timeline)"]
    P4 --> P5["Phase 5: Agency Proof & Brand Refinement<br/>(Hero showreel, trust bar, unified design system)"]
    P5 --> P6["Phase 6: Asset Optimization & Performance Audit<br/>(WebP/WebM compression, responsive tuning, a11y)"]
```

---

## 2. DETAILED PHASE SPECIFICATIONS & STATUS

### PHASE 1 — Portfolio Data Decoupling & Asset Architecture [COMPLETED]
* **Status:** **COMPLETE & VERIFIED**
* **Accomplishments:**
  1. Created `src/data/portfolio.js` containing typed, structured project objects across 5 supported creative categories:
     - `short-form` (Short-Form Video)
     - `long-form` (Long-Form Video)
     - `thumbnails` (YouTube Thumbnails)
     - `website-design` (Website Design)
     - `motion-graphics` (Motion Graphics)
  2. Designed comprehensive data schema supporting: `title`, `category`, `mediaType`, `mediaSrc`, `posterSrc`, `aspectRatio` (`9:16`, `16:9`, `browser`), `description`, `creativeBrief`, `deliverables`, `metrics` (strictly null unless verified), `projectType` (`concept_demo` vs `client_work`), and `conceptNote`.
  3. Clearly separated concept demonstrations from client work via transparent `.card-type-badge.demo-badge` UI tags, strictly fulfilling content integrity rules.
  4. Extracted over 100 lines of repetitive, deeply nested HTML from `index.html`.
  5. Implemented dynamic portfolio card rendering in `src/main.js` via `renderPortfolioCards()`.
  6. Refactored category filtering to dynamically query and mount matching data slices without DOM desynchronization.
  7. Preserved all 3D perspective transforms, ambient glow shifts, indicator dots, drag/swipe gestures, and mobile accordion interactions.
  8. Verified production compilation via `npm run build` (122ms, 0 errors).
* **Dependencies:** None.

---

### PHASE 2 — Multi-Format Creative Showcase Engine [COMPLETED]
* **Status:** **COMPLETE & VERIFIED**
* **Accomplishments:**
  1. **Short-Form Video (9:16 Vertical):** Built dedicated smartphone presentation frames (`.format-smartphone`) with hardware bezel, speaker island, camera cutout, and 9:16 aspect ratio preservation for TikTok, Reels, and YouTube Shorts edits.
  2. **Long-Form Video (16:9 Cinematic):** Built cinematic widescreen cards (`.format-cinematic`) featuring widescreen video containers, `.cinematic-badge` indicators, creative briefs, and deliverable tags without content cropping.
  3. **Thumbnail Systems (16:9 Image Gallery & Lightbox):** Built responsive graphic cards (`.format-thumbnail-grid`) with hover zoom and `.thumbnail-expand-overlay`. Implemented the full-resolution `#image-lightbox` modal with zoom view, project captions, backdrop dismiss, and Escape-key dismiss.
  4. **Website Design (Browser Mockups):** Built dark browser frames (`.format-browser`) with macOS-style window controls (red, yellow, green dots), active URL address bar (`klusteerr.studio/project/...`), and technology stack tags (`Vite`, `CSS3 Glass`, `Supabase BaaS`).
  5. **Motion Graphics:** Built kinetic showcase layout (`.format-motion`) featuring seamless video looping, creative briefs, and deliverable badges.
  6. **Dynamic Viewport Switching Engine:** Filter pills (`All`, `Short Form`, `Long Form`, `Thumbnails`, `Website Design`, `Motion Graphics`) smoothly transition between the 3D perspective carousel (when `All` is selected) and the dedicated multi-format category grid (`.portfolio-grid-layout`), completely eliminating single-item 3D distortion.
  7. **Production Verification:** Validated production build (`npm run build` in 135ms, 0 errors, 0 warnings).
* **Dependencies:** Phase 1 (Completed).

---

### PHASE 3 — Audio Engine & Fullscreen Lightbox Modal [READY FOR APPROVAL]
* **Goal:** Allow prospective clients to experience the studio's audio mixing, sound design, and full-resolution visual fidelity.
* **Key Tasks:**
  1. Add an interactive **Audio Toggle Button** (Mute/Unmute) on all video cards.
  2. Build a high-performance **Video Lightbox Modal** (`#portfolio-lightbox`):
     - Opens on card click with audio unmuted.
     - Features scrub bar, volume slider, fullscreen toggle, and project creative brief.
     - Displays key project metrics and creative deliverables.
  3. Implement keyboard accessibility (`Escape` to close, `Space` to play/pause).
* **Dependencies:** Phase 2.

---

### PHASE 4 — Client Project Inquiry Funnel & CTA Realignment
* **Goal:** Provide prospective clients with a direct mechanism to request project proposals and quotes.
* **Key Tasks:**
  1. Implement the **Client Project Inquiry Modal** (`#inquiry-modal`):
     - Captures: Name, Brand Name, Email, Phone/WhatsApp, Channel/Social Link, Service Required, Project Description, Budget Tier, Expected Delivery Timeline, and Preferred Contact Method.
     - Connects directly to Supabase `inquiries` table with anti-spam honeypot and client submission throttling.
  2. Realign Navigation & Hero CTAs:
     - Navbar CTA: "Start a Project" (opens Client Inquiry Modal).
     - Hero Primary CTA: "Start a Project" (opens Client Inquiry Modal).
     - Hero Secondary CTA: "Explore Portfolio" (smooth scrolls to `#portfolio`).
  3. Demote Recruitment:
     - Move "Join Klusteerr" from the main header navigation into a secondary footer link ("Careers / Join Creator Roster").
* **Dependencies:** Supabase BaaS connection.

---

### PHASE 5 — Agency Credibility, Hero Showreel & Brand Polish
* **Goal:** Cement agency authority and trust before the client scrolls to the portfolio.
* **Key Tasks:**
  1. Activate the Hero background showreel (`showreel.mp4` / `showreel.webm`) with subtle overlay and fallback.
  2. Add an **Agency Trust Bar** below the hero:
     - Featured creator niches (Tech, Finance, Education, Podcasts, E-commerce).
     - Platform competency badges (YouTube Verified Partner, TikTok Creator Network, Instagram).
  3. Expand the "Creative Process" (`#meet`) section with detailed steps: Ingestion ➔ Story Pacing ➔ Audio & Polish ➔ Review Portal ➔ Final Delivery.
  4. Unify the button design system across all sections (`.btn-primary`, `.btn-glass`, `.btn-accent`).
* **Dependencies:** Phases 1–4.

---

### PHASE 6 — Asset Optimization & Production Hardening
* **Goal:** Deliver sub-second loading speeds across mobile and desktop.
* **Key Tasks:**
  1. Convert all thumbnails and static imagery to next-gen **WebP** formats with responsive `srcset`.
  2. Encode video showreels into dual **WebM (VP9/AV1)** and **MP4 (H.264)** streams with `preload="metadata"` to minimize mobile bandwidth usage.
  3. Responsive fine-tuning: Audit screen widths from 320px (iPhone SE) to 2560px (Ultrawide).
  4. Execute full production build (`npm run build`) and verify zero console errors, zero dead code, and clean accessibility scores ($\ge 95$).
* **Dependencies:** Phases 1–5.

---

## 3. SUMMARY ROADMAP MATRIX

| Category | Roadmap Scope |
| :--- | :--- |
| **Existing Functionality Preserved** | Fast Vite 5 setup, Vanilla JS engine, liquid-glass aesthetic, ambient glows, playhead timeline animation, infinite marquee, responsive layout, Supabase connection. |
| **Proposed New Client Functionality** | Multi-format portfolio tabs, audio unmuting, video lightbox modal, thumbnail gallery, web project mockups, client project inquiry modal. |
| **Database Changes Required** | Table `public.inquiries` for client lead capture with Row Level Security (RLS). |
| **Security Risks & Mitigations** | Bot spam on inquiry modal mitigated by invisible honeypot + 30s submission cooldown; zero public read access on inquiry records enforced via PostgreSQL RLS. |
| **Files Expected to Change in Next Phase** | `index.html`, `src/main.js`, `src/style.css`, and new `src/data/portfolio.js`. |
| **Implementation Sequence** | 6 sequential, reviewable phases. |

---

> [!NOTE]
> **STOP CONDITION REACHED:** The complete website audit and roadmap are documented. Awaiting explicit user direction before commencing Phase 1 implementation.
