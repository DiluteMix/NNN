import React, { useState, useEffect } from 'react';
import { X, ShieldAlert, Settings, Users, AlertTriangle, Eye, EyeOff, Trash2, CheckCircle2, ShieldOff, Flag, Play, RotateCcw } from 'lucide-react';
import { useCampaign } from '../context/CampaignContext';
import { useAuth } from '../context/AuthContext';
import { UserReport } from '../types/database';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const COMMON_TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Tokyo',
  'Asia/Singapore',
  'Australia/Sydney',
];

export const AdminPanel: React.FC<AdminPanelProps> = ({ isOpen, onClose }) => {
  const { isAdmin } = useAuth();
  const {
    config,
    phase,
    enlistments,
    casualties,
    updateConfig,
    moderateCasualty,
    deleteCasualtyByAdmin,
    fetchReports,
    reviewReport,
  } = useCampaign();

  const [activeTab, setActiveTab] = useState<'controls' | 'enlistees' | 'moderation' | 'reports'>('controls');
  const [reports, setReports] = useState<UserReport[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Form states for config
  const [enlistmentOpen, setEnlistmentOpen] = useState<boolean>(config?.enlistment_open ?? false);
  const [enlistmentStartDate, setEnlistmentStartDate] = useState<string>(config?.enlistment_start_date ?? '2026-10-01');
  const [enlistmentDate, setEnlistmentDate] = useState<string>(config?.enlistment_date ?? '2026-10-31');
  const [challengeEndDate, setChallengeEndDate] = useState<string>(config?.challenge_end_date ?? '2026-11-30');
  const [timezone, setTimezone] = useState<string>(config?.timezone ?? 'UTC');

  useEffect(() => {
    if (config) {
      setEnlistmentOpen(config.enlistment_open);
      setEnlistmentStartDate(config.enlistment_start_date ?? '2026-10-01');
      setEnlistmentDate(config.enlistment_date);
      setChallengeEndDate(config.challenge_end_date);
      setTimezone(config.timezone);
    }
  }, [config]);

  useEffect(() => {
    if (isOpen && isAdmin) {
      fetchReports().then(setReports);
    }
  }, [isOpen, isAdmin, fetchReports]);

  if (!isOpen || !isAdmin) return null;

  const handleSaveControls = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setNotice(null);

    const { error } = await updateConfig({
      enlistment_open: enlistmentOpen,
      enlistment_start_date: enlistmentStartDate,
      enlistment_date: enlistmentDate,
      challenge_end_date: challengeEndDate,
      timezone: timezone,
    });

    setLoading(false);
    if (error) {
      setNotice(`Error saving: ${error.message}`);
    } else {
      setNotice('Campaign configuration saved to database successfully!');
      setTimeout(() => setNotice(null), 3500);
    }
  };

  const handleToggleEnlistmentQuick = async () => {
    const nextVal = !enlistmentOpen;
    setEnlistmentOpen(nextVal);
    await updateConfig({ enlistment_open: nextVal });
    setNotice(`Enlistment gates are now ${nextVal ? 'OPEN' : 'CLOSED'}.`);
    setTimeout(() => setNotice(null), 3000);
  };

  const handleResumeChallenge = async () => {
    await updateConfig({
      challenge_closed: false,
      final_roll_published: false,
      enlistment_open: false,
      enlistment_start_date: '2026-10-01',
      enlistment_date: '2026-10-31',
      challenge_end_date: '2026-11-30',
      timezone: 'UTC',
    });
    setNotice('Challenge resumed! Phase set to Active Challenge (Nov 1–30).');
  };

  const handleOpenEnlistmentToday = async () => {
    const today = new Date().toISOString().split('T')[0];
    await updateConfig({
      challenge_closed: false,
      final_roll_published: false,
      enlistment_open: true,
      enlistment_start_date: today,
      enlistment_date: today,
    });
    setEnlistmentOpen(true);
    setEnlistmentStartDate(today);
    setEnlistmentDate(today);
    setNotice(`Enlistment gates are now OPEN for today (${today})! Soldiers can enlist now.`);
  };

  const handleResetDefaults = async () => {
    await updateConfig({
      enlistment_open: false,
      enlistment_start_date: '2026-10-01',
      enlistment_date: '2026-10-31',
      challenge_end_date: '2026-11-30',
      timezone: 'UTC',
      challenge_closed: false,
      final_roll_published: false,
    });
    setEnlistmentOpen(false);
    setEnlistmentStartDate('2026-10-01');
    setEnlistmentDate('2026-10-31');
    setChallengeEndDate('2026-11-30');
    setTimezone('UTC');
    setNotice('Campaign settings reset to default 2026 schedule.');
  };

  const handleCloseChallenge = async () => {
    if (!confirm('DANGER: Close the challenge early? This stops all enlistments and casualty reporting immediately.')) return;
    await updateConfig({ challenge_closed: true, final_roll_published: false, enlistment_open: false });
    setNotice('Challenge officially closed by Command (Memorial Mode active).');
  };

  const handlePublishFinalRoll = async () => {
    if (!confirm('Publish Final Roll of Honor? This seals the memorial and unlocks the read-only survivor rolls.')) return;
    await updateConfig({ final_roll_published: true, challenge_closed: false, enlistment_open: false });
    setNotice('Final Roll of Honor published!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in font-tech">
      <div className="w-full max-w-4xl bg-bg-card border-2 border-hazard-yellow rounded-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-[#1a170d] px-6 py-4 border-b-2 border-hazard-yellow flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 text-hazard-yellow">
            <ShieldAlert className="w-5 h-5" />
            <h3 className="font-stencil text-base tracking-wider text-white uppercase">
              High Command Control Panel // Admin Console
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-white p-1 rounded hover:bg-bg-surface transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Active Phase Alert Banner */}
        <div className="bg-bg-dark border-b border-military-border px-6 py-2 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="text-text-dim uppercase font-bold">Current Active Phase:</span>
            <span className="font-heading font-bold text-gold-bright uppercase bg-bg-surface px-2 py-0.5 rounded border border-military-metal">
              {phase}
            </span>
          </div>
          <div className="text-text-muted text-[11px]">
            Challenge Closed: <strong className={config?.challenge_closed ? 'text-red-400' : 'text-green-400'}>{String(config?.challenge_closed)}</strong> | Final Roll: <strong className={config?.final_roll_published ? 'text-gold-bright' : 'text-text-dim'}>{String(config?.final_roll_published)}</strong>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-bg-dark border-b border-military-border px-6 flex items-center gap-2 overflow-x-auto shrink-0 text-xs">
          <button
            onClick={() => setActiveTab('controls')}
            className={`py-3 px-4 border-b-2 font-heading font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
              activeTab === 'controls'
                ? 'border-gold-accent text-gold-bright'
                : 'border-transparent text-text-muted hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4" />
            Campaign Controls & Lifecycle
          </button>
          <button
            onClick={() => setActiveTab('enlistees')}
            className={`py-3 px-4 border-b-2 font-heading font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
              activeTab === 'enlistees'
                ? 'border-gold-accent text-gold-bright'
                : 'border-transparent text-text-muted hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            Enlistee Registry ({enlistments.length})
          </button>
          <button
            onClick={() => setActiveTab('moderation')}
            className={`py-3 px-4 border-b-2 font-heading font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
              activeTab === 'moderation'
                ? 'border-gold-accent text-gold-bright'
                : 'border-transparent text-text-muted hover:text-white'
            }`}
          >
            <AlertTriangle className="w-4 h-4" />
            Casualty Moderation ({casualties.length})
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`py-3 px-4 border-b-2 font-heading font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
              activeTab === 'reports'
                ? 'border-gold-accent text-gold-bright'
                : 'border-transparent text-text-muted hover:text-white'
            }`}
          >
            <Flag className="w-4 h-4" />
            User Reports ({reports.length})
          </button>
        </div>

        {/* Notice Banner */}
        {notice && (
          <div className="p-3 bg-hazard-yellow/20 border-b border-hazard-yellow text-amber-200 text-xs px-6 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-hazard-yellow shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs">
          {/* TAB 1: CAMPAIGN CONTROLS & LIFECYCLE */}
          {activeTab === 'controls' && (
            <div className="space-y-6">
              {/* Lifecycle Operations (Top priority) */}
              <div className="p-4 bg-bg-dark border border-gold-accent/40 rounded-lg space-y-3">
                <div className="font-heading font-bold text-sm text-gold-bright uppercase flex items-center gap-2">
                  <Play className="w-4 h-4 text-gold-accent" />
                  Fast Phase Control & Testing
                </div>
                <p className="text-text-muted leading-relaxed">
                  Use these buttons to switch the site between Active Challenge, Enlistment Day, or Final Memorial Roll:
                </p>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleResumeChallenge}
                    className="py-2 px-3.5 bg-military-olive hover:bg-military-oliveLight text-white font-heading font-bold text-xs uppercase rounded border border-green-500/50 shadow flex items-center gap-1.5"
                  >
                    <span>🟢</span> Resume Active Challenge (Nov 1–30)
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenEnlistmentToday}
                    className="py-2 px-3.5 bg-gold-accent hover:bg-gold-bright text-black font-heading font-bold text-xs uppercase rounded shadow flex items-center gap-1.5"
                  >
                    <span>🪖</span> Test Enlistment (Open Gates Today)
                  </button>

                  <button
                    type="button"
                    onClick={handlePublishFinalRoll}
                    className="py-2 px-3.5 bg-bg-surface hover:bg-military-border text-gold-bright border border-gold-accent/50 font-heading font-bold text-xs uppercase rounded shadow flex items-center gap-1.5"
                  >
                    <span>🏆</span> Publish Final Roll (Memorial Mode)
                  </button>

                  <button
                    type="button"
                    onClick={handleCloseChallenge}
                    className="py-2 px-3.5 bg-red-950/60 hover:bg-red-900 border border-hazard-red text-red-300 font-heading font-bold text-xs uppercase rounded shadow flex items-center gap-1.5"
                  >
                    <span>⚠️</span> Close Challenge Early
                  </button>

                  <button
                    type="button"
                    onClick={handleResetDefaults}
                    className="py-2 px-3.5 bg-bg-surface hover:bg-military-border text-text-muted border border-military-border font-heading font-bold text-xs uppercase rounded flex items-center gap-1.5 ml-auto"
                    title="Reset configuration to original 2026 dates"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset to 2026 Defaults
                  </button>
                </div>
              </div>

              {/* Quick Toggle */}
              <div className="p-4 bg-bg-dark border border-military-border rounded-lg flex items-center justify-between">
                <div>
                  <div className="font-heading font-bold text-sm text-white uppercase">
                    Enlistment Switch (Master Gate)
                  </div>
                  <div className="text-text-muted text-xs">
                    Controls whether soldiers can tap "Enlist" on the enlistment date. Enforced at database level.
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleToggleEnlistmentQuick}
                  className={`px-4 py-2 rounded font-heading font-bold text-xs uppercase tracking-wider transition-colors ${
                    enlistmentOpen
                      ? 'bg-green-600 hover:bg-green-700 text-white shadow-lg'
                      : 'bg-red-900/60 border border-hazard-red text-red-300 hover:bg-red-800'
                  }`}
                >
                  {enlistmentOpen ? 'GATE IS OPEN (ON)' : 'GATE IS CLOSED (OFF)'}
                </button>
              </div>

              {/* Server-Side Date & Timezone Form */}
              <form onSubmit={handleSaveControls} className="p-4 bg-bg-dark border border-military-border rounded-lg space-y-4">
                <div className="font-heading font-bold text-sm text-gold-bright uppercase border-b border-military-border/60 pb-2">
                  Server-Enforced Timing & Timezone
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-text-main font-bold mb-1">
                      Enlistment Start (Oct 1)
                    </label>
                    <input
                      type="date"
                      value={enlistmentStartDate}
                      onChange={(e) => setEnlistmentStartDate(e.target.value)}
                      className="w-full bg-bg-surface border border-military-metal rounded px-3 py-2 text-white"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-text-main font-bold mb-1">
                      Enlistment End (Oct 31)
                    </label>
                    <input
                      type="date"
                      value={enlistmentDate}
                      onChange={(e) => setEnlistmentDate(e.target.value)}
                      className="w-full bg-bg-surface border border-military-metal rounded px-3 py-2 text-white"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-text-main font-bold mb-1">
                      Challenge End Date (Default: Nov 30)
                    </label>
                    <input
                      type="date"
                      value={challengeEndDate}
                      onChange={(e) => setChallengeEndDate(e.target.value)}
                      className="w-full bg-bg-surface border border-military-metal rounded px-3 py-2 text-white"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-text-main font-bold mb-1">
                      Enforced Timezone
                    </label>
                    <select
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className="w-full bg-bg-surface border border-military-metal rounded px-3 py-2 text-white"
                    >
                      {COMMON_TIMEZONES.map((tz) => (
                        <option key={tz} value={tz}>
                          {tz}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="py-2 px-5 bg-gold-accent hover:bg-gold-bright text-black font-heading font-bold text-xs uppercase rounded shadow"
                >
                  {loading ? 'Saving...' : 'Save Configuration Changes'}
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: ENLISTEE REGISTRY */}
          {activeTab === 'enlistees' && (
            <div>
              <div className="font-heading font-bold text-sm text-white uppercase mb-3">
                Registered & Enlisted Soldiers ({enlistments.length})
              </div>

              {enlistments.length > 0 ? (
                <div className="border border-military-border rounded overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-bg-dark text-text-dim text-[10px] uppercase border-b border-military-border">
                      <tr>
                        <th className="py-2 px-3">Service #</th>
                        <th className="py-2 px-3">Callsign</th>
                        <th className="py-2 px-3">Rank</th>
                        <th className="py-2 px-3">Enlisted At</th>
                        <th className="py-2 px-3">Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-military-border/50">
                      {enlistments.map((e) => (
                        <tr key={e.id} className="hover:bg-bg-surface/50">
                          <td className="py-2 px-3 font-bold text-gold-bright">{e.service_number}</td>
                          <td className="py-2 px-3 font-heading font-bold text-white uppercase">{e.profile?.callsign}</td>
                          <td className="py-2 px-3 text-text-muted">{e.rank_title}</td>
                          <td className="py-2 px-3 text-text-dim">{new Date(e.enlisted_at).toLocaleDateString()}</td>
                          <td className="py-2 px-3">
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-military-olive/30 border border-military-metal uppercase">
                              {e.profile?.role}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-text-muted">No enlistments recorded in the database yet.</p>
              )}
            </div>
          )}

          {/* TAB 3: CASUALTY MODERATION */}
          {activeTab === 'moderation' && (
            <div>
              <div className="font-heading font-bold text-sm text-white uppercase mb-3">
                Memorial Wall Posts Moderation ({casualties.length})
              </div>

              {casualties.length > 0 ? (
                <div className="space-y-2">
                  {casualties.map((c) => (
                    <div
                      key={c.id}
                      className="p-3 bg-bg-dark border border-military-border rounded flex items-center justify-between gap-4"
                    >
                      <div>
                        <div className="font-heading font-bold text-white uppercase flex items-center gap-2">
                          <span>{c.profile?.callsign}</span>
                          <span className="text-[10px] text-red-400 font-tech">Fell Day {c.day_fallen}</span>
                          {c.is_hidden && (
                            <span className="text-[10px] bg-hazard-yellow/20 text-hazard-yellow border border-hazard-yellow px-1 rounded">
                              HIDDEN
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-gold-accent">{c.reason}</div>
                        {c.notes && <div className="text-xs text-text-muted italic">"{c.notes}"</div>}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => moderateCasualty(c.id, !c.is_hidden)}
                          className={`px-2.5 py-1 rounded text-xs flex items-center gap-1 border ${
                            c.is_hidden
                              ? 'bg-military-olive border-green-500 text-white'
                              : 'bg-bg-surface border-military-metal text-hazard-yellow'
                          }`}
                        >
                          {c.is_hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          {c.is_hidden ? 'Unhide' : 'Hide'}
                        </button>

                        <button
                          onClick={() => {
                            if (confirm('Delete this memorial plaque permanently?')) {
                              deleteCasualtyByAdmin(c.id);
                            }
                          }}
                          className="px-2.5 py-1 bg-red-950/60 border border-hazard-red text-red-300 hover:bg-hazard-red hover:text-white rounded text-xs flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-text-muted">No casualties reported yet.</p>
              )}
            </div>
          )}

          {/* TAB 4: USER REPORTS */}
          {activeTab === 'reports' && (
            <div>
              <div className="font-heading font-bold text-sm text-white uppercase mb-3">
                User Community Flags & Reports ({reports.length})
              </div>

              {reports.length > 0 ? (
                <div className="space-y-2">
                  {reports.map((r) => (
                    <div
                      key={r.id}
                      className="p-3 bg-bg-dark border border-military-border rounded flex items-center justify-between gap-4"
                    >
                      <div>
                        <div className="text-xs text-hazard-yellow font-bold">
                          Flagged Casualty: {r.casualty?.profile?.callsign || 'Unknown'} (Status: {r.status})
                        </div>
                        <div className="text-xs text-white">Reason: {r.reason}</div>
                        <div className="text-[10px] text-text-dim">
                          Reported on {new Date(r.created_at).toLocaleString()}
                        </div>
                      </div>

                      {r.status === 'pending' && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => reviewReport(r.id, 'reviewed')}
                            className="px-2 py-1 bg-green-950/50 border border-green-500 text-green-300 rounded text-xs"
                          >
                            Mark Reviewed
                          </button>
                          <button
                            onClick={() => reviewReport(r.id, 'dismissed')}
                            className="px-2 py-1 bg-bg-surface border border-military-metal text-text-muted rounded text-xs"
                          >
                            Dismiss
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-text-muted">No flagged posts or user reports in queue.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
