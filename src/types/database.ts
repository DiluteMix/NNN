export type UserRole = 'soldier' | 'admin';

export type CasualtyReason = 
  | 'Weak moment'
  | 'Peer pressure'
  | 'Algorithm betrayed me'
  | 'Bad decision at 2AM'
  | 'Other';

export interface CampaignConfig {
  id: number;
  enlistment_open: boolean;
  enlistment_start_date?: string; // YYYY-MM-DD (Default: Oct 1)
  enlistment_date: string; // YYYY-MM-DD (Enlistment End Date, Default: Oct 31)
  challenge_end_date: string; // YYYY-MM-DD
  timezone: string;
  challenge_closed: boolean;
  final_roll_published: boolean;
  updated_at: string;
}

export interface Profile {
  id: string;
  callsign: string;
  role: UserRole;
  created_at: string;
}

export interface Enlistment {
  id: string;
  user_id: string;
  service_number: string;
  rank_title: string;
  enlisted_at: string;
  profile?: Profile;
}

export interface Casualty {
  id: string;
  user_id: string;
  day_fallen: number;
  reason: CasualtyReason;
  notes: string | null;
  is_hidden: boolean;
  salute_count: number;
  reported_at: string;
  updated_at: string;
  profile?: Profile;
  user_has_saluted?: boolean;
}

export interface Salute {
  id: string;
  casualty_id: string;
  user_id: string;
  created_at: string;
}

export interface UserReport {
  id: string;
  reporter_id: string;
  casualty_id: string;
  reason: string;
  status: 'pending' | 'reviewed' | 'dismissed';
  created_at: string;
  casualty?: Casualty;
}

export type CampaignPhase = 
  | 'PRE_ENLISTMENT' 
  | 'ENLISTMENT_DAY' 
  | 'CHALLENGE_ACTIVE' 
  | 'FINAL_ROLL';

export interface SitRepStats {
  enlisted: number;
  standing: number;
  casualties: number;
  survivalRate: number;
  currentDay: number; // 1 to 30
  progressPercent: number;
}

