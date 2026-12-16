# Operation Autumn Fortitude — No Nut November Defense Command

A mobile-first, meme-style endurance challenge web application with a comedic military war-memorial theme. All copy is tongue-in-cheek, strictly PG-13, with no explicit language or imagery.

Built with **React 19**, **TypeScript**, **Tailwind CSS**, and **Supabase (PostgreSQL + RLS + Triggers + Auth)**.

---

## Highlights & Features

- **Real Backend Authentication**:
  - Soldier registration with email and a public callsign. Real names and emails are never displayed publicly.
  - Role-based authorization: `soldier` and `admin`. Admin roles are granted strictly inside the database.
- **Server-Side Phase Enforcement (PostgreSQL Triggers & RLS)**:
  - **Phase 1: Pre-Enlistment**: Landing page with live countdown to October 1. Registration is open; enlistment is locked.
  - **Phase 2: Enlistment Window (October 1 – October 31)**: One-tap enlistment active during the October window when the admin switch is ON. Generates atomic sequential service numbers (`NNN-0001`, `NNN-0002`, ...). Enlistment closes automatically after October 31; late enlistments via UI or direct API calls are rejected by database triggers.
  - **Phase 3: Active Challenge (Nov 1 to Nov 30)**: Enlistment remains locked. Enlisted troops can report a casualty with reason, day fallen, and field notes.
  - **Phase 4: Final Roll**: Read-only memorial mode. Showcases Survivors (Medal of Honor), The Fallen with their highest reached tiers, and final stats.
- **Strict Data Integrity (Zero Seeded/Fake Data)**:
  - All counters (Enlisted, Still Standing, Casualties, Survival Rate) start at `0`.
  - Every list shows friendly empty states until real troops create records.
  - 1 enlistment per user, 1 casualty report per user, 1 salute per entry.
  - Complete "Delete my account and data" feature with cascading purge.
- **Interactive Memorial Wall & Salutes**:
  - Comedic memorial plaques with real-time salute counts.
  - Keyboard shortcut: press `[F]` anytime to salute fallen comrades.
  - Falling-flag animation banner and Web Audio API Taps sound effect on casualty declaration.
- **Command Admin Panel**:
  - Master Enlistment ON/OFF switch.
  - Enlistment start/end dates (default Oct 1 – Oct 31), challenge end date (default Nov 30), and timezone configuration.
  - Enlistee registry and casualty content moderation.
  - User reports queue for flagged posts.
  - Lifecycle buttons: "Publish Final Roll" and "Close Challenge Early".
- **Safety & Moderation**:
  - Client-side and server-side PG-13 profanity sanitization (`[REDACTED]`).
  - 140-character limit on field notes.
  - Community flagging [Report] button.
  - Transparent Privacy explanation modal.

---

## Quick Start

1. Install dependencies:
   ```powershell
   cmd /c "npm install"
   ```
2. Set up your free Supabase database following [SETUP_GUIDE.md](./SETUP_GUIDE.md) and apply `supabase/schema.sql`.
3. Create a `.env` file from `.env.example`:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
4. Start the development server:
   ```powershell
   cmd /c "npm run dev"
   ```
5. Build for production:
   ```powershell
   cmd /c "npm run build"
   ```

---

## Tone & Philosophy
> *"Self-improvement is a personal journey. This site is for entertainment."*
