# Operation Autumn Fortitude (NNN) — Full-Stack Setup Guide

Welcome to the command instructions for deploying and configuring **Operation Autumn Fortitude**, the mobile-friendly, comedic military endurance challenge website.

---

## 1. Architecture Summary

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons, Canvas Confetti.
- **Backend**: Supabase (PostgreSQL 15+, Auth, Row Level Security, Triggers, Sequences).
- **Enforcement Layer**:
  - **Single enlistment per user**: Enforced by `UNIQUE (user_id)` in PostgreSQL.
  - **Single casualty report per user**: Enforced by `UNIQUE (user_id)` in PostgreSQL.
  - **Single salute per casualty per user**: Enforced by `UNIQUE (casualty_id, user_id)` in PostgreSQL.
  - **Sequential atomic service numbers**: Generated on the database server via PostgreSQL sequence (`NNN-0001`, `NNN-0002`, ...).
  - **Enlistment Day enforcement**: PostgreSQL `BEFORE INSERT` trigger strictly verifies that `enlistment_open = true`, the campaign is not closed, and `CURRENT_DATE = enlistment_date` in the configured timezone. Direct API calls outside this window fail with a database exception.
  - **Casualty reporting window**: Trigger verifies that the current date is within the active challenge period (Nov 1 – Nov 30).
  - **Zero fake data**: Live counters and lists start at `0` and show friendly empty states until real troops create records.
  - **Account & Data Deletion**: Server-side RPC function `delete_user_account()` executes a cascading purge of the user's profile, callsign, dog tag, casualty plaque, and salutes.

---

## 2. Supabase Backend Setup (5 Minutes)

### Step 1: Create a Free Supabase Project
1. Go to [https://supabase.com](https://supabase.com) and log in.
2. Click **"New Project"**.
3. Choose an organization, enter a name (e.g. `nnn-fortitude`), set a secure database password, and pick your region.
4. Click **"Create new project"**.

### Step 2: Apply the Database Schema & Rules
1. In your Supabase dashboard, click **SQL Editor** on the left menu.
2. Click **"New query"**.
3. Open `supabase/schema.sql` from this codebase, copy the entire text, and paste it into the editor.
4. Click **Run** (or press Ctrl+Enter).
5. All tables, functions, triggers, and Row Level Security (RLS) policies are now active.

### Step 3: Configure Auth Provider
1. Go to **Authentication -> Providers -> Email**.
2. Make sure **"Enable Email provider"** is checked.
3. *(Recommended for local / rapid testing)*: Under **Authentication -> Email Templates / Sign In**, uncheck **"Confirm email"** so newly registered soldiers can log in immediately without waiting for an email confirmation link.

### Step 4: Get Your API Keys
1. Go to **Project Settings -> API**.
2. Copy:
   - **Project URL** (e.g., `https://xyzcompany.supabase.co`)
   - **Project API keys -> `anon` / `public`**

---

## 3. Connecting the Frontend

### Method A: Using `.env` (Standard)
In the project root, create a file named `.env`:
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### Method B: Using In-App Connection Modal (Zero Restart)
If you run the app before configuring `.env`, click the **"Connect DB"** button in the top navigation bar. Paste your URL and anon key, and click **Save & Connect**. The app will reload and connect immediately.

---

## 4. Designating the First Admin (Commander)

Admins are assigned in the database only, never through the public registration form:

1. Register an account on the website with your email and public callsign (e.g. `GeneralIron`).
2. In the Supabase dashboard, open the **SQL Editor** and run:
   ```sql
   UPDATE public.profiles
   SET role = 'admin'
   WHERE callsign = 'GeneralIron';
   ```
3. Refresh the website. Your callsign in the navbar will now show the `[CMDR]` badge and unlock the **Command Admin Panel**.

---

## 5. Admin Panel & Campaign Lifecycle Controls

Open the **Command Admin Panel** (available to admins in the navbar or profile menu) to manage the challenge:

1. **Master Enlistment Switch (Gate ON/OFF)**:
   - Toggle to open or close the gates on October 31.
2. **Server-Enforced Timing & Timezone**:
   - Change the enlistment date, challenge end date, or target timezone (e.g., `UTC`, `America/New_York`, `Asia/Tokyo`).
   - All server-side triggers calculate dates using this timezone.
3. **Enlistee Registry**:
   - Inspect all registered soldiers and their sequential service numbers (`NNN-0001`, `NNN-0002`).
4. **Casualty Moderation**:
   - View all casualty plaques on the Memorial Wall.
   - Click **Hide** to make inappropriate posts visible to moderators only.
   - Click **Delete** to permanently purge violating posts.
5. **Community User Reports**:
   - Review posts flagged by soldiers using the [Flag] button, and mark them reviewed or dismissed.
6. **Publish Final Roll**:
   - Transitions the site into read-only memorial mode, reveals the **Survivors** decorated with the Medal of Honor, the Roll of the Fallen with their highest reached tiers, and final analytics.
7. **Close Challenge Early**:
   - Emergency halt if needed.

---

## 6. Development & Production Commands

Run the development server:
```powershell
cmd /c "npm run dev"
```

Compile TypeScript and build the production bundle:
```powershell
cmd /c "npm run build"
```

Preview the production build locally:
```powershell
cmd /c "npm run preview"
```

---

## 7. Deploying to Production

Your Supabase backend is already hosted in the cloud, so you only need to deploy the compiled frontend (`dist/`). A `.gitignore` file is included so `.env` and `node_modules` are never pushed to Git.

### Step 1: Build the Production Bundle
Make sure your latest changes compile cleanly into `dist/index.html`:
```powershell
cmd /c "npm run build"
```

### Step 2: Choose a Hosting Option

#### Option A: Netlify Drop (Fastest — No Git Required)
1. Go to [https://app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag and drop the **`dist`** folder (`c:\Users\Client\Documents\NNN\dist`) directly onto the page.
3. Your site will be live in seconds with a free HTTPS URL (e.g., `https://your-site.netlify.app`).
   *(Because `vite-plugin-singlefile` bundles everything into `dist/index.html` and Vite bakes in your `.env` values during `npm run build`, it works out of the box).*

#### Option B: Vercel CLI (1-Command Deploy)
1. Run from the project root:
   ```powershell
   cmd /c "npx vercel --prod"
   ```
2. Follow the prompts to log in and link a project (accept defaults: Framework `Vite`, Output Directory `dist`).
3. Set your environment variables in **Vercel Dashboard -> Project Settings -> Environment Variables** (or via CLI):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

#### Option C: GitHub + Vercel / Netlify (Automatic CI/CD)
1. Push your project to a GitHub repository (`.gitignore` excludes `.env` and `node_modules`):
   ```powershell
   git init
   git add .
   git commit -m "Initial NNN Defense Command release"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. Import the repository in **Vercel** or **Netlify**:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Environment Variables**: Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (using your project's public/anon key).
3. Click **Deploy**.

### Step 3: Update Supabase Auth Redirect URLs (Crucial!)
Once you have your live production URL (e.g., `https://your-app.vercel.app` or `https://your-site.netlify.app`):
1. Open your **Supabase Dashboard -> Authentication -> URL Configuration**.
2. Set **Site URL** to your live URL (e.g. `https://your-app.vercel.app`).
3. Under **Redirect URLs**, add:
   - `https://your-app.vercel.app/**`
   - `http://localhost:3000/**` (keep local dev working)
4. Click **Save**.

### Step 4: Verify Production Smoke Test
- Open your live URL on mobile and desktop.
- Confirm live SitRep counters load from Supabase (no console errors).
- Sign in as your admin account (`GeneralIron`) and verify the **Command Admin Panel** opens and updates `campaign_config`.


