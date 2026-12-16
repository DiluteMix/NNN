import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from './AuthContext';
import {
  CampaignConfig,
  CampaignPhase,
  Enlistment,
  Casualty,
  CasualtyReason,
  SitRepStats,
  UserReport,
} from '../types/database';

interface CampaignContextType {
  config: CampaignConfig | null;
  phase: CampaignPhase;
  stats: SitRepStats;
  loading: boolean;
  myEnlistment: Enlistment | null;
  myCasualty: Casualty | null;
  casualties: Casualty[];
  enlistments: Enlistment[];
  userSaluteIds: Set<string>;
  enlist: (rankTitle?: string) => Promise<{ error: Error | null; serviceNumber?: string }>;
  reportCasualty: (dayFallen: number, reason: CasualtyReason, notes?: string) => Promise<{ error: Error | null }>;
  editCasualty: (id: string, dayFallen: number, reason: CasualtyReason, notes?: string) => Promise<{ error: Error | null }>;
  deleteCasualty: (id: string) => Promise<{ error: Error | null }>;
  toggleSalute: (casualtyId: string) => Promise<{ error: Error | null }>;
  reportInappropriatePost: (casualtyId: string, reason: string) => Promise<{ error: Error | null }>;
  updateConfig: (patch: Partial<CampaignConfig>) => Promise<{ error: Error | null }>;
  moderateCasualty: (casualtyId: string, isHidden: boolean) => Promise<{ error: Error | null }>;
  deleteCasualtyByAdmin: (casualtyId: string) => Promise<{ error: Error | null }>;
  fetchReports: () => Promise<UserReport[]>;
  reviewReport: (reportId: string, status: 'reviewed' | 'dismissed') => Promise<{ error: Error | null }>;
  refreshData: () => Promise<void>;
}

const defaultConfig: CampaignConfig = {
  id: 1,
  enlistment_open: false,
  enlistment_start_date: '2026-10-01',
  enlistment_date: '2026-10-31',
  challenge_end_date: '2026-11-30',
  timezone: 'UTC',
  challenge_closed: false,
  final_roll_published: false,
  updated_at: new Date().toISOString(),
};

const CampaignContext = createContext<CampaignContextType | undefined>(undefined);

export const CampaignProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAdmin } = useAuth();
  const [config, setConfig] = useState<CampaignConfig>(defaultConfig);
  const [enlistments, setEnlistments] = useState<Enlistment[]>([]);
  const [casualties, setCasualties] = useState<Casualty[]>([]);
  const [userSaluteIds, setUserSaluteIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState<boolean>(true);

  // 1. Determine Current Phase based on Server-Side Config and Target Timezone
  const phase: CampaignPhase = useMemo(() => {
    if (config.final_roll_published || config.challenge_closed) {
      return 'FINAL_ROLL';
    }

    // Determine current date in configured timezone
    let nowInTz: Date;
    try {
      const nowStr = new Date().toLocaleString('en-US', { timeZone: config.timezone });
      nowInTz = new Date(nowStr);
    } catch (e) {
      nowInTz = new Date();
    }

    const y = nowInTz.getFullYear();
    const m = String(nowInTz.getMonth() + 1).padStart(2, '0');
    const d = String(nowInTz.getDate()).padStart(2, '0');
    const todayStr = `${y}-${m}-${d}`;

    const startEnlistDate = config.enlistment_start_date || '2026-10-01';

    if (todayStr < startEnlistDate) {
      return 'PRE_ENLISTMENT';
    } else if (todayStr >= startEnlistDate && todayStr <= config.enlistment_date) {
      return config.enlistment_open ? 'ENLISTMENT_DAY' : 'PRE_ENLISTMENT';
    } else if (todayStr > config.enlistment_date && todayStr <= config.challenge_end_date) {
      return 'CHALLENGE_ACTIVE';
    } else {
      return 'FINAL_ROLL';
    }
  }, [config]);

  // 2. Fetch Campaign Config
  const fetchConfig = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    try {
      const { data, error } = await supabase
        .from('campaign_config')
        .select('*')
        .eq('id', 1)
        .single();

      if (!error && data) {
        setConfig(data as CampaignConfig);
      }
    } catch (err) {
      console.error('Error fetching config:', err);
    }
  }, []);

  // 3. Fetch Enlistments (Real data only)
  const fetchEnlistments = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    try {
      const { data, error } = await supabase
        .from('enlistments')
        .select('*, profile:profiles(id, callsign, role)')
        .order('enlisted_at', { ascending: true });

      if (!error && data) {
        setEnlistments(data as Enlistment[]);
      }
    } catch (err) {
      console.error('Error fetching enlistments:', err);
    }
  }, []);

  // 4. Fetch Casualties (Real data only)
  const fetchCasualties = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    try {
      let query = supabase
        .from('casualties')
        .select('*, profile:profiles(id, callsign, role)')
        .order('reported_at', { ascending: false });

      // Non-admins see only non-hidden casualties
      if (!isAdmin) {
        query = query.eq('is_hidden', false);
      }

      const { data, error } = await query;
      if (!error && data) {
        setCasualties(data as Casualty[]);
      }
    } catch (err) {
      console.error('Error fetching casualties:', err);
    }
  }, [isAdmin]);

  // 5. Fetch Current User's Salutes
  const fetchUserSalutes = useCallback(async () => {
    if (!isSupabaseConfigured() || !user) {
      setUserSaluteIds(new Set());
      return;
    }
    try {
      const { data, error } = await supabase
        .from('salutes')
        .select('casualty_id')
        .eq('user_id', user.id);

      if (!error && data) {
        setUserSaluteIds(new Set(data.map((s: { casualty_id: string }) => s.casualty_id)));
      }
    } catch (err) {
      console.error('Error fetching salutes:', err);
    }
  }, [user]);

  const refreshData = useCallback(async () => {
    setLoading(true);
    await Promise.all([
      fetchConfig(),
      fetchEnlistments(),
      fetchCasualties(),
      fetchUserSalutes(),
    ]);
    setLoading(false);
  }, [fetchConfig, fetchEnlistments, fetchCasualties, fetchUserSalutes]);

  // Initialize and Setup Realtime Listeners
  useEffect(() => {
    refreshData();

    if (!isSupabaseConfigured()) return;

    // Realtime channel for live memorial updates
    const channel = supabase
      .channel('nnn_live_feed')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'campaign_config' }, () => {
        fetchConfig();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'enlistments' }, () => {
        fetchEnlistments();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'casualties' }, () => {
        fetchCasualties();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'salutes' }, () => {
        fetchCasualties();
        fetchUserSalutes();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refreshData, fetchConfig, fetchEnlistments, fetchCasualties, fetchUserSalutes]);

  // Current user's records
  const myEnlistment = useMemo(() => {
    if (!user) return null;
    return enlistments.find((e) => e.user_id === user.id) ?? null;
  }, [user, enlistments]);

  const myCasualty = useMemo(() => {
    if (!user) return null;
    return casualties.find((c) => c.user_id === user.id) ?? null;
  }, [user, casualties]);

  // Real-time SitRep Calculations (strictly starting from 0, no seeded fake data)
  const stats: SitRepStats = useMemo(() => {
    const totalEnlisted = enlistments.length;
    const totalCasualties = casualties.length;
    const stillStanding = Math.max(0, totalEnlisted - totalCasualties);
    const survivalRate = totalEnlisted > 0 ? Number(((stillStanding / totalEnlisted) * 100).toFixed(1)) : 0;

    // Calculate current day of November in configured timezone
    let currentDay = 1;
    try {
      const nowStr = new Date().toLocaleString('en-US', { timeZone: config.timezone });
      const nowInTz = new Date(nowStr);
      if (nowInTz.getMonth() === 10) { // November is month 10 (0-indexed)
        currentDay = Math.min(30, Math.max(1, nowInTz.getDate()));
      } else if (nowInTz.getMonth() > 10 || nowInTz.getFullYear() > 2026) {
        currentDay = 30;
      }
    } catch (e) {
      currentDay = 1;
    }

    const progressPercent = Math.min(100, Math.round((currentDay / 30) * 100));

    return {
      enlisted: totalEnlisted,
      standing: stillStanding,
      casualties: totalCasualties,
      survivalRate,
      currentDay,
      progressPercent,
    };
  }, [enlistments, casualties, config]);

  // ==========================================
  // Actions with Database Enforcement
  // ==========================================

  const enlist = async (rankTitle = 'Recruit') => {
    if (!user) return { error: new Error('You must be registered and logged in to enlist.') };
    if (!isSupabaseConfigured()) return { error: new Error('Backend database not connected.') };

    try {
      // The Postgres BEFORE INSERT trigger handle_new_enlistment() will verify:
      // 1. enlistment_open is true
      // 2. server date matches enlistment_date in config timezone
      // 3. campaign is not closed
      // And assigns sequential service_number atomically!
      const { data, error } = await supabase
        .from('enlistments')
        .insert({
          user_id: user.id,
          rank_title: rankTitle,
        })
        .select()
        .single();

      if (error) return { error };

      await fetchEnlistments();
      return { error: null, serviceNumber: data?.service_number };
    } catch (err: any) {
      return { error: err };
    }
  };

  const reportCasualty = async (dayFallen: number, reason: CasualtyReason, notes?: string) => {
    if (!user) return { error: new Error('You must be logged in to report a casualty.') };
    if (!myEnlistment) return { error: new Error('Only enlisted soldiers can report casualties.') };

    try {
      // The Postgres trigger handle_new_casualty() will verify:
      // 1. Soldier is enlisted
      // 2. Challenge is active (Nov 1 - Nov 30)
      // 3. Challenge not closed or finalized
      const { error } = await supabase
        .from('casualties')
        .insert({
          user_id: user.id,
          day_fallen: dayFallen,
          reason,
          notes: notes ? notes.trim() : null,
        });

      if (error) return { error };

      await fetchCasualties();
      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  };

  const editCasualty = async (id: string, dayFallen: number, reason: CasualtyReason, notes?: string) => {
    if (!user) return { error: new Error('You must be logged in.') };

    try {
      const { error } = await supabase
        .from('casualties')
        .update({
          day_fallen: dayFallen,
          reason,
          notes: notes ? notes.trim() : null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .eq('user_id', user.id); // Protected by RLS

      if (error) return { error };

      await fetchCasualties();
      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  };

  const deleteCasualty = async (id: string) => {
    if (!user) return { error: new Error('You must be logged in.') };

    try {
      const { error } = await supabase
        .from('casualties')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) return { error };

      await fetchCasualties();
      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  };

  const toggleSalute = async (casualtyId: string) => {
    if (!user) return { error: new Error('Log in to pay respects [F].') };
    if (phase === 'FINAL_ROLL') {
      return { error: new Error('Campaign has concluded. The memorial roll is sealed.') };
    }

    try {
      const hasSaluted = userSaluteIds.has(casualtyId);

      if (hasSaluted) {
        // Remove salute
        const { error } = await supabase
          .from('salutes')
          .delete()
          .eq('casualty_id', casualtyId)
          .eq('user_id', user.id);

        if (error) return { error };
        userSaluteIds.delete(casualtyId);
        setUserSaluteIds(new Set(userSaluteIds));
      } else {
        // Add salute (1 per casualty enforced by DB UNIQUE constraint)
        const { error } = await supabase
          .from('salutes')
          .insert({
            casualty_id: casualtyId,
            user_id: user.id,
          });

        if (error) return { error };
        userSaluteIds.add(casualtyId);
        setUserSaluteIds(new Set(userSaluteIds));
      }

      await fetchCasualties();
      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  };

  const reportInappropriatePost = async (casualtyId: string, reason: string) => {
    if (!user) return { error: new Error('Log in to submit a report.') };

    try {
      const { error } = await supabase
        .from('user_reports')
        .insert({
          reporter_id: user.id,
          casualty_id: casualtyId,
          reason: reason.trim(),
        });

      if (error) return { error };
      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  };

  // Admin Operations
  const updateConfig = async (patch: Partial<CampaignConfig>) => {
    if (!isAdmin) return { error: new Error('Unauthorized: Admin access required.') };

    try {
      const { error } = await supabase
        .from('campaign_config')
        .update({
          ...patch,
          updated_at: new Date().toISOString(),
        })
        .eq('id', 1);

      if (error) return { error };

      await fetchConfig();
      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  };

  const moderateCasualty = async (casualtyId: string, isHidden: boolean) => {
    if (!isAdmin) return { error: new Error('Admin authorization required.') };

    try {
      const { error } = await supabase
        .from('casualties')
        .update({ is_hidden: isHidden })
        .eq('id', casualtyId);

      if (error) return { error };

      await fetchCasualties();
      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  };

  const deleteCasualtyByAdmin = async (casualtyId: string) => {
    if (!isAdmin) return { error: new Error('Admin authorization required.') };

    try {
      const { error } = await supabase
        .from('casualties')
        .delete()
        .eq('id', casualtyId);

      if (error) return { error };

      await fetchCasualties();
      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  };

  const fetchReports = async (): Promise<UserReport[]> => {
    if (!isAdmin) return [];
    try {
      const { data, error } = await supabase
        .from('user_reports')
        .select('*, casualty:casualties(*, profile:profiles(callsign))')
        .order('created_at', { ascending: false });

      if (error || !data) return [];
      return data as UserReport[];
    } catch (err) {
      return [];
    }
  };

  const reviewReport = async (reportId: string, status: 'reviewed' | 'dismissed') => {
    if (!isAdmin) return { error: new Error('Admin authorization required.') };

    try {
      const { error } = await supabase
        .from('user_reports')
        .update({ status })
        .eq('id', reportId);

      if (error) return { error };
      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  };

  return (
    <CampaignContext.Provider
      value={{
        config,
        phase,
        stats,
        loading,
        myEnlistment,
        myCasualty,
        casualties,
        enlistments,
        userSaluteIds,
        enlist,
        reportCasualty,
        editCasualty,
        deleteCasualty,
        toggleSalute,
        reportInappropriatePost,
        updateConfig,
        moderateCasualty,
        deleteCasualtyByAdmin,
        fetchReports,
        reviewReport,
        refreshData,
      }}
    >
      {children}
    </CampaignContext.Provider>
  );
};

export const useCampaign = () => {
  const context = useContext(CampaignContext);
  if (!context) {
    throw new Error('useCampaign must be used within a CampaignProvider');
  }
  return context;
};

