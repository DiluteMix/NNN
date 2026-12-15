# NNN Full-Stack Web Application Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a mobile-friendly, full-stack website for "No Nut November" (NNN) with a comedic military war-memorial theme, real backend database (Supabase), server-enforced challenge phases (Pre-enlistment, Enlistment Day Oct 31, Challenge Nov 1-30, Final Roll), real authentication, admin panel, and zero seeded fake data.

**Architecture:** A Vite + React + Tailwind CSS single-page application with modern responsive military design, connected to a Supabase backend (PostgreSQL + Auth + Row Level Security + Functions + Triggers). All dates, phases, sequential service numbers (`NNN-0001`), single-casualty, single-enlistment, and single-salute constraints are strictly enforced at the database server level via PostgreSQL triggers and RLS policies.

**Tech Stack:** React 19, Vite, Tailwind CSS, Lucide React, Canvas Confetti, Supabase JS Client (`@supabase/supabase-js`), Web Audio API for comedic military sound FX.

**Spec:** User request specifying real auth (email/password), server-enforced challenge phases, admin panel (open enlistment toggle, date/timezone config, moderation, close challenge, publish final roll), live SitRep counters starting at 0, Wall of Casualties with F salutes, Leaderboard, Hall of Honor survivor medals, safety/profanity filter, and privacy explanation.

## Global Constraints
- All copy tongue-in-cheek, PG-13, no explicit language or imagery.
- Real backend with authentication and database (Supabase PostgreSQL + Auth).
- Server-side phase enforcement: direct API calls must fail if the phase/date/time rules are violated.
- ZERO seeded, fake, or sample data. Counters start at 0, lists show friendly empty states ("No casualties yet. Stay strong, soldier.").
- One enlistment per user, one casualty report per user, one salute per entry.
- Sequential service numbers starting at `NNN-0001`.
- Admin role assigned in database only, never through public signup form.
- Include "Delete my account and data" feature with cascading purge.
- Dark olive/charcoal background with gold accents, stencil-style headings, dog-tag cards, mobile-first.

## Review Focus
1. Attempting to enlist outside of October 31 or when admin toggle is OFF fails at the database level with a descriptive error.
2. Attempting to report a casualty when not enlisted or already fallen fails with a clear message.
3. Attempting to salute the same casualty more than once fails cleanly (or toggles).
4. Unauthenticated users cannot enlist, report, or salute; they can only view the wall, sitrep, and login/register.
5. Non-admin users cannot access or execute any admin commands (enlistment toggle, date override, user ban/delete, moderation) either in UI or via Supabase RPC/RLS.

---

### Task 1: Project Initialization & Build Setup
**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `tailwind.config.js`
- Create: `postcss.config.js`
- Create: `index.html`
- Create: `.env.example`

- [ ] Initialize Vite + React + TypeScript + Tailwind CSS project dependencies.
- [ ] Install `@supabase/supabase-js`, `lucide-react`, `canvas-confetti`, and dev dependencies.
- [ ] Configure Tailwind CSS with military colors (`olive`, `gold`, `charcoal`, `hazard`).
- [ ] Verify build with `cmd /c npm run build`.

---

### Task 2: Supabase Schema & Database Server-Side Rules
**Files:**
- Create: `supabase/schema.sql`
- Create: `supabase/README.md`

- [ ] Write `profiles` table linked to `auth.users` with `id`, `callsign`, `role` (`'soldier'` | `'admin'`), `created_at`.
- [ ] Write `campaign_config` table for admin controls (`enlistment_open`, `enlistment_date`, `challenge_end_date`, `timezone`, `challenge_closed`, `final_roll_published`).
- [ ] Write `service_number_seq` PostgreSQL sequence and atomic enlistment function `enlist_soldier()`.
- [ ] Write `enlistments` table with `user_id UNIQUE`, `service_number`, `rank_title`, `enlisted_at`.
- [ ] Write `enlistment_phase_check` trigger to reject enlistments when `enlistment_open` is false or outside allowed date.
- [ ] Write `casualties` table with `user_id UNIQUE`, `day_fallen`, `reason`, `notes`, `is_hidden`, `reported_at`.
- [ ] Write `casualty_phase_check` trigger to reject casualty reporting before challenge starts or after challenge ends.
- [ ] Write `salutes` table with `UNIQUE(casualty_id, user_id)` and atomic salute counter trigger.
- [ ] Write `user_reports` table for community moderation flags.
- [ ] Write `delete_user_account()` RPC function for complete account purge.
- [ ] Write Row Level Security (RLS) policies for all tables, ensuring soldiers can only edit/delete their own rows, and admins have full moderation authority.

---

### Task 3: Supabase Client & Context / State Layer
**Files:**
- Create: `src/lib/supabase.ts`
- Create: `src/types/database.ts`
- Create: `src/context/AuthContext.tsx`
- Create: `src/context/CampaignContext.tsx`

- [ ] Setup Supabase client with environment variable handling and localStorage fallback/connection helper.
- [ ] Define TypeScript interfaces for `Profile`, `CampaignConfig`, `Enlistment`, `Casualty`, `Salute`, `LeaderboardEntry`.
- [ ] Implement `AuthContext` with email/password sign-up, sign-in, sign-out, session tracking, and user profile management.
- [ ] Implement `CampaignContext` for live SitRep data, active phase determination, realtime subscriptions to casualties/salutes/config, and empty state management.

---

### Task 4: UI Design System & Shared Components
**Files:**
- Create: `src/index.css`
- Create: `src/components/Navbar.tsx`
- Create: `src/components/Footer.tsx`
- Create: `src/components/AudioToggle.tsx`
- Create: `src/components/Toast.tsx`
- Create: `src/lib/soundFX.ts`
- Create: `src/lib/confetti.ts`
- Create: `src/lib/profanity.ts`

- [ ] Implement military scanline, stencil styling, dog-tag styles, and gold hazard accents in Tailwind.
- [ ] Implement Web Audio API sound generator (`soundFX.ts`) for bugle fanfare, taps, metal clinks, and salute tones.
- [ ] Implement pure JS confetti launcher for medals and victories.
- [ ] Implement profanity sanitizer (`sanitizeText`) for user-generated notes.
- [ ] Implement sticky header with live phase badge, navigation, and audio mute toggle.
- [ ] Implement mobile bottom dock for quick single-thumb navigation on phones.

---

### Task 5: Auth & Account Management UI
**Files:**
- Create: `src/components/AuthModal.tsx`
- Create: `src/components/PrivacyModal.tsx`
- Create: `src/components/DeleteAccountModal.tsx`

- [ ] Implement Sign-Up form with public callsign (3–20 chars), email, password, and terms/privacy agreement.
- [ ] Implement Sign-In form with error handling.
- [ ] Implement "Delete My Account & Data" confirmation modal with complete database purge.
- [ ] Implement Privacy modal detailing what is stored (callsign, email for auth, non-identifying gameplay actions).

---

### Task 6: Phase 1 & 2 — Pre-Enlistment & Enlistment Day Station
**Files:**
- Create: `src/components/HeroSection.tsx`
- Create: `src/components/CountdownBanner.tsx`
- Create: `src/components/EnlistmentStation.tsx`
- Create: `src/components/DogTagCard.tsx`

- [ ] Implement hero section with "Enlist. Endure. Survive November." and DEFCON live badge.
- [ ] Implement countdown timer for Pre-enlistment phase ("Enlistment opens October 31").
- [ ] Implement Enlistment Station with one-tap enlist button active only on Enlistment Day with Admin toggle ON.
- [ ] Display minted metallic 3D Dog Tag with sequential `NNN-XXXX` service number, callsign, and active duty status.
- [ ] Handle server-side rejection gracefully with informative error messages.

---

### Task 7: Phase 3 — Live Challenge SitRep, Wall of Casualties, & Leaderboard
**Files:**
- Create: `src/components/SitRepCounters.tsx`
- Create: `src/components/ReportCasualtyModal.tsx`
- Create: `src/components/WallOfCasualties.tsx`
- Create: `src/components/CasualtyPlaque.tsx`
- Create: `src/components/Leaderboard.tsx`

- [ ] Implement live counters (Enlisted, Still Standing, Casualties, Day X of 30, Survival Rate %) starting at 0 with progress bar.
- [ ] Implement Report Casualty modal with auto-filled day, reason dropdown, optional notes, and profanity filter.
- [ ] Implement falling-flag animation and Taps sound effect on casualty submission.
- [ ] Implement Wall of Casualties feed with comedic memorial plaques, salute [F] button, count, and filter pills.
- [ ] Implement Leaderboard with longest streaks and real casualty reasons bar chart.
- [ ] Implement friendly empty states for all lists ("No casualties yet. Stay strong, soldier.").

---

### Task 8: Phase 4 — Final Roll of Honor & Survivor Medals
**Files:**
- Create: `src/components/FinalRoll.tsx`
- Create: `src/components/HallOfHonor.tsx`
- Create: `src/components/MedalCard.tsx`
- Create: `src/components/SurvivorCeremonyModal.tsx`

- [ ] Implement Final Roll view when challenge concludes (or when admin publishes Final Roll).
- [ ] Separate Final Roll into "Survivors (Medal of Honor)" and "The Fallen" (with callsign, day, reason, highest tier).
- [ ] Implement survivor medal tiers: Day 7 Bronze, Day 14 Silver, Day 21 Gold, Day 30 Medal of Honor.
- [ ] Survivors trigger golden confetti burst and victory bugle fanfare.

---

### Task 9: Admin Control Panel
**Files:**
- Create: `src/components/AdminPanel.tsx`
- Create: `src/components/EnlisteeManager.tsx`
- Create: `src/components/CasualtyModerator.tsx`

- [ ] Implement role-protected Admin Panel accessible only by `profile.role === 'admin'`.
- [ ] Add Enlistment ON/OFF toggle switch.
- [ ] Add Enlistment Date, Challenge End Date, and Timezone settings (persisted in `campaign_config`).
- [ ] Add Enlistee Management list with ability to reject or remove users.
- [ ] Add Casualty Moderation table to hide/delete flagged posts and review user reports.
- [ ] Add "Close Challenge" and "Publish Final Roll" emergency/lifecycle triggers.

---

### Task 10: Setup Guide, Verification & Build
**Files:**
- Create: `README.md`
- Create: `SETUP_GUIDE.md`

- [ ] Verify TypeScript compilation and production bundle build with `cmd /c npm run build`.
- [ ] Write detailed Supabase setup guide: creating project, applying `supabase/schema.sql`, setting first admin user, and configuring environment variables.
- [ ] Test all empty states, role permissions, and phase transitions.

