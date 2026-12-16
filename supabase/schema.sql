-- ==============================================================================
-- OPERATION AUTUMN FORTITUDE (NNN) — DATABASE SCHEMA & SERVER-SIDE RULES
-- PostgreSQL / Supabase
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. CAMPAIGN CONFIGURATION (SINGLETON ROW)
-- Enforces server-side dates, times, and admin switches
CREATE TABLE IF NOT EXISTS public.campaign_config (
    id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    enlistment_open BOOLEAN NOT NULL DEFAULT false,
    enlistment_start_date DATE NOT NULL DEFAULT '2026-10-01',
    enlistment_date DATE NOT NULL DEFAULT '2026-10-31',
    challenge_end_date DATE NOT NULL DEFAULT '2026-11-30',
    timezone TEXT NOT NULL DEFAULT 'UTC',
    challenge_closed BOOLEAN NOT NULL DEFAULT false,
    final_roll_published BOOLEAN NOT NULL DEFAULT false,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Seed initial config singleton row
INSERT INTO public.campaign_config (id, enlistment_open, enlistment_start_date, enlistment_date, challenge_end_date, timezone, challenge_closed, final_roll_published)
VALUES (1, false, '2026-10-01', '2026-10-31', '2026-11-30', 'UTC', false, false)
ON CONFLICT (id) DO NOTHING;

-- 3. PROFILES TABLE (PUBLIC CALLSIGNS — REAL NAMES / EMAILS NEVER EXPOSED)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    callsign TEXT NOT NULL UNIQUE CHECK (length(callsign) >= 3 AND length(callsign) <= 24),
    role TEXT NOT NULL DEFAULT 'soldier' CHECK (role IN ('soldier', 'admin')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for fast callsign lookups
CREATE INDEX IF NOT EXISTS idx_profiles_callsign ON public.profiles(callsign);

-- 4. SERVICE NUMBER SEQUENCE (NNN-0001, NNN-0002, ...)
CREATE SEQUENCE IF NOT EXISTS service_number_seq START 1;

-- 5. ENLISTMENTS TABLE (ONE PER USER, ASSIGNED SEQUENTIAL SERVICE NUMBER)
CREATE TABLE IF NOT EXISTS public.enlistments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
    service_number TEXT NOT NULL UNIQUE,
    rank_title TEXT NOT NULL DEFAULT 'Recruit',
    enlisted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_enlistments_user ON public.enlistments(user_id);
CREATE INDEX IF NOT EXISTS idx_enlistments_serial ON public.enlistments(service_number);

-- 6. CASUALTIES TABLE (ONE PER USER, COMEDIC MEMORIAL ENTRY)
CREATE TABLE IF NOT EXISTS public.casualties (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
    day_fallen INT NOT NULL CHECK (day_fallen >= 1 AND day_fallen <= 30),
    reason TEXT NOT NULL CHECK (reason IN (
        'Weak moment',
        'Peer pressure',
        'Algorithm betrayed me',
        'Bad decision at 2AM',
        'Other'
    )),
    notes TEXT CHECK (length(notes) <= 140),
    is_hidden BOOLEAN NOT NULL DEFAULT false,
    salute_count INT NOT NULL DEFAULT 0,
    reported_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_casualties_user ON public.casualties(user_id);
CREATE INDEX IF NOT EXISTS idx_casualties_day ON public.casualties(day_fallen);
CREATE INDEX IF NOT EXISTS idx_casualties_hidden ON public.casualties(is_hidden);

-- 7. SALUTES TABLE (ONE SALUTE PER USER PER CASUALTY ENTRY)
CREATE TABLE IF NOT EXISTS public.salutes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    casualty_id UUID NOT NULL REFERENCES public.casualties(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT unique_user_casualty_salute UNIQUE (casualty_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_salutes_casualty ON public.salutes(casualty_id);
CREATE INDEX IF NOT EXISTS idx_salutes_user ON public.salutes(user_id);

-- 8. USER REPORTS TABLE (MODERATION FLAGS)
CREATE TABLE IF NOT EXISTS public.user_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    casualty_id UUID NOT NULL REFERENCES public.casualties(id) ON DELETE CASCADE,
    reason TEXT NOT NULL CHECK (length(reason) >= 3 AND length(reason) <= 200),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'dismissed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ==============================================================================
-- SERVER-SIDE TRIGGERS & PHASE ENFORCEMENT
-- ==============================================================================

-- 9. ENLISTMENT PHASE ENFORCEMENT & ATOMIC SERVICE NUMBER ASSIGNMENT
CREATE OR REPLACE FUNCTION public.handle_new_enlistment()
RETURNS TRIGGER AS $$
DECLARE
    cfg RECORD;
    current_campaign_date DATE;
BEGIN
    SELECT * INTO cfg FROM public.campaign_config WHERE id = 1;

    -- Check if challenge was closed early
    IF cfg.challenge_closed THEN
        RAISE EXCEPTION 'Enlistment denied: The campaign has been officially closed by High Command.';
    END IF;

    -- Check if admin has enabled the enlistment switch
    IF NOT cfg.enlistment_open THEN
        RAISE EXCEPTION 'Enlistment denied: Gates are currently closed. Awaiting Commander authorization.';
    END IF;

    -- Check server-side date window (Oct 1 to Oct 31 by default) according to configured timezone
    current_campaign_date := (now() AT TIME ZONE cfg.timezone)::date;
    IF current_campaign_date < cfg.enlistment_start_date OR current_campaign_date > cfg.enlistment_date THEN
        RAISE EXCEPTION 'Enlistment denied: Enlistment is strictly permitted from % to % (Current campaign date: %, Timezone: %).',
            cfg.enlistment_start_date, cfg.enlistment_date, current_campaign_date, cfg.timezone;
    END IF;

    -- Assign atomic sequential service number
    NEW.service_number := 'NNN-' || lpad(nextval('public.service_number_seq')::text, 4, '0');
    NEW.enlisted_at := now();

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_enlistment_check ON public.enlistments;
CREATE TRIGGER trg_enlistment_check
BEFORE INSERT ON public.enlistments
FOR EACH ROW EXECUTE FUNCTION public.handle_new_enlistment();

-- 10. CASUALTY REPORTING PHASE ENFORCEMENT
CREATE OR REPLACE FUNCTION public.handle_new_casualty()
RETURNS TRIGGER AS $$
DECLARE
    cfg RECORD;
    current_campaign_date DATE;
    challenge_start_date DATE;
    is_enlisted BOOLEAN;
BEGIN
    SELECT * INTO cfg FROM public.campaign_config WHERE id = 1;

    -- Check if user is an enlisted soldier
    SELECT EXISTS (SELECT 1 FROM public.enlistments WHERE user_id = NEW.user_id) INTO is_enlisted;
    IF NOT is_enlisted THEN
        RAISE EXCEPTION 'Casualty report denied: Soldier is not enlisted in Operation Autumn Fortitude.';
    END IF;

    -- If challenge ended or final roll published, read-only memorial mode
    IF cfg.final_roll_published OR cfg.challenge_closed THEN
        RAISE EXCEPTION 'Casualty report denied: The campaign has concluded. Memorial rolls are finalized.';
    END IF;

    -- Challenge runs from day after enlistment (Nov 1) through challenge_end_date (Nov 30)
    current_campaign_date := (now() AT TIME ZONE cfg.timezone)::date;
    challenge_start_date := cfg.enlistment_date + INTERVAL '1 day';

    IF current_campaign_date < challenge_start_date THEN
        RAISE EXCEPTION 'Casualty report denied: Challenge has not commenced yet. Stand firm, soldier!';
    END IF;

    IF current_campaign_date > cfg.challenge_end_date THEN
        RAISE EXCEPTION 'Casualty report denied: Challenge duration has expired. Final Roll is in effect.';
    END IF;

    -- Validate day fallen matches valid window
    IF NEW.day_fallen < 1 OR NEW.day_fallen > 30 THEN
        RAISE EXCEPTION 'Casualty report denied: Day fallen must be between 1 and 30.';
    END IF;

    NEW.reported_at := now();
    NEW.updated_at := now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_casualty_check ON public.casualties;
CREATE TRIGGER trg_casualty_check
BEFORE INSERT ON public.casualties
FOR EACH ROW EXECUTE FUNCTION public.handle_new_casualty();

-- 11. ATOMIC SALUTE COUNTER TRIGGER
CREATE OR REPLACE FUNCTION public.handle_salute_change()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.casualties
        SET salute_count = salute_count + 1
        WHERE id = NEW.casualty_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE public.casualties
        SET salute_count = GREATEST(0, salute_count - 1)
        WHERE id = OLD.casualty_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_salute_count ON public.salutes;
CREATE TRIGGER trg_salute_count
AFTER INSERT OR DELETE ON public.salutes
FOR EACH ROW EXECUTE FUNCTION public.handle_salute_change();

-- 12. AUTOMATIC PROFILE CREATION TRIGGER ON AUTH SIGNUP
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    requested_callsign TEXT;
BEGIN
    -- Extract callsign from raw_user_meta_data if passed during supabase.auth.signUp()
    requested_callsign := NEW.raw_user_meta_data->>'callsign';

    IF requested_callsign IS NULL OR length(trim(requested_callsign)) < 3 THEN
        requested_callsign := 'Soldier-' || substr(NEW.id::text, 1, 6);
    ELSE
        requested_callsign := trim(requested_callsign);
    END IF;

    INSERT INTO public.profiles (id, callsign, role)
    VALUES (NEW.id, requested_callsign, 'soldier')
    ON CONFLICT (id) DO NOTHING;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.campaign_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enlistments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.casualties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salutes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_reports ENABLE ROW LEVEL SECURITY;

-- Helper to check if caller is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Campaign Config Policies:
-- Anyone can view configuration
CREATE POLICY "Public can view campaign config"
ON public.campaign_config FOR SELECT
USING (true);

-- Only admins can update configuration
CREATE POLICY "Admins can update campaign config"
ON public.campaign_config FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Profiles Policies:
-- Public can view all profiles (callsign & role only)
CREATE POLICY "Public can view profiles"
ON public.profiles FOR SELECT
USING (true);

-- Users can update their own callsign, but CANNOT escalate role to admin
CREATE POLICY "Users can update own profile callsign"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (
    auth.uid() = id AND
    role = (SELECT role FROM public.profiles WHERE id = auth.uid()) -- Role cannot be changed by user
);

-- Enlistments Policies:
-- Public can view enlistments
CREATE POLICY "Public can view enlistments"
ON public.enlistments FOR SELECT
USING (true);

-- Authenticated user can enlist themselves (trigger enforces date & toggle)
CREATE POLICY "Users can enlist themselves"
ON public.enlistments FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Users can withdraw/delete their own enlistment
CREATE POLICY "Users can withdraw own enlistment"
ON public.enlistments FOR DELETE
TO authenticated
USING (auth.uid() = user_id OR public.is_admin());

-- Casualties Policies:
-- Public can view non-hidden casualties
CREATE POLICY "Public can view visible casualties"
ON public.casualties FOR SELECT
USING (is_hidden = false OR public.is_admin());

-- Authenticated soldier can report their own casualty (trigger enforces active challenge)
CREATE POLICY "Users can report own casualty"
ON public.casualties FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Users can edit their own casualty report during challenge; Admins can edit (e.g. hide)
CREATE POLICY "Users can edit own casualty or Admins can moderate"
ON public.casualties FOR UPDATE
TO authenticated
USING (auth.uid() = user_id OR public.is_admin())
WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- Users can delete own casualty, Admins can delete
CREATE POLICY "Users or Admins can delete casualty"
ON public.casualties FOR DELETE
TO authenticated
USING (auth.uid() = user_id OR public.is_admin());

-- Salutes Policies:
-- Public can view salutes
CREATE POLICY "Public can view salutes"
ON public.salutes FOR SELECT
USING (true);

-- Authenticated user can salute (1 per casualty)
CREATE POLICY "Authenticated users can salute"
ON public.salutes FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Authenticated user can remove their salute (toggle)
CREATE POLICY "Users can remove own salute"
ON public.salutes FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- User Reports Policies:
-- Authenticated users can submit reports
CREATE POLICY "Users can submit reports"
ON public.user_reports FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = reporter_id);

-- Admins can view and moderate reports
CREATE POLICY "Admins can view and manage reports"
ON public.user_reports FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ==============================================================================
-- SECURE RPC: USER DELETE ACCOUNT AND CASCADE PURGE
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.delete_user_account()
RETURNS VOID AS $$
DECLARE
    target_user_id UUID;
BEGIN
    target_user_id := auth.uid();
    IF target_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated.';
    END IF;

    -- Delete from public.profiles (cascades to enlistments, casualties, salutes, reports)
    DELETE FROM public.profiles WHERE id = target_user_id;

    -- Delete from auth.users
    DELETE FROM auth.users WHERE id = target_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- TABLE & SEQUENCE PERMISSIONS (RLS policies still enforce row-level access)
-- ==============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.campaign_config, public.profiles, public.enlistments, public.casualties, public.salutes TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.campaign_config, public.profiles, public.enlistments, public.casualties, public.salutes, public.user_reports TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.service_number_seq TO authenticated;


