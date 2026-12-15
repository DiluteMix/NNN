# Supabase Setup Guide for Operation Autumn Fortitude (NNN)

## 1. Create a Supabase Project
1. Log in to [Supabase](https://supabase.com) and click **"New Project"**.
2. Give it a name (e.g. `nnn-fortitude`) and a strong database password.
3. Select your preferred region and create the project.

## 2. Run Database Migration
1. In your Supabase project dashboard, open the **SQL Editor** from the left navigation bar.
2. Click **"New query"**.
3. Copy the entire contents of `supabase/schema.sql` and paste it into the editor.
4. Click **Run** (or press Ctrl+Enter / Cmd+Enter).
5. All tables, functions, triggers, and Row Level Security (RLS) policies are now active!

## 3. Configure Authentication
1. Go to **Authentication -> Providers -> Email** in the Supabase dashboard.
2. Ensure **"Enable Email provider"** is checked.
3. (Optional / Recommended for testing): Under **Authentication -> Email Templates / Sign In**, you can uncheck **"Confirm email"** if you want new soldiers to be able to log in immediately without waiting for an email confirmation link.

## 4. Designate Your First Admin Account
1. Register an account on the website (or in Supabase Auth -> Users) with your email and desired callsign.
2. In the Supabase dashboard, open the **SQL Editor** and run:
   ```sql
   UPDATE public.profiles
   SET role = 'admin'
   WHERE callsign = 'YourCallsign';
   ```
   *(Or query by your email via `auth.users`)*:
   ```sql
   UPDATE public.profiles
   SET role = 'admin'
   WHERE id = (SELECT id FROM auth.users WHERE email = 'your-email@example.com');
   ```
3. Refresh the web app. Your soldier callsign will now carry the `[COMMANDER]` badge and unlock the full **Command Admin Panel**!

## 5. Connect Frontend App
In the root directory, create a `.env` file (or copy `.env.example`):
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```
You can find these in **Project Settings -> API** under **Project URL** and **Project API keys (`anon` / `public`)**.

