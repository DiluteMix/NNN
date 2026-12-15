import React, { useState, useEffect } from 'react';
import { X, Skull, AlertCircle } from 'lucide-react';
import { useCampaign } from '../context/CampaignContext';
import { useAuth } from '../context/AuthContext';
import { CasualtyReason } from '../types/database';
import { soundFX } from '../lib/soundFX';
import { sanitizeText } from '../lib/profanity';

interface ReportCasualtyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCasualtyReported: (soldierName: string, day: number, reason: string) => void;
}

const REASONS: CasualtyReason[] = [
  'Weak moment',
  'Peer pressure',
  'Algorithm betrayed me',
  'Bad decision at 2AM',
  'Other',
];

export const ReportCasualtyModal: React.FC<ReportCasualtyModalProps> = ({
  isOpen,
  onClose,
  onCasualtyReported,
}) => {
  const { profile } = useAuth();
  const { stats, myCasualty, reportCasualty, editCasualty } = useCampaign();

  const [dayFallen, setDayFallen] = useState<number>(stats.currentDay || 1);
  const [reason, setReason] = useState<CasualtyReason>('Algorithm betrayed me');
  const [notes, setNotes] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (myCasualty) {
      setDayFallen(myCasualty.day_fallen);
      setReason(myCasualty.reason);
      setNotes(myCasualty.notes || '');
    } else {
      setDayFallen(stats.currentDay || 1);
      setReason('Algorithm betrayed me');
      setNotes('');
    }
  }, [myCasualty, stats.currentDay]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const cleanNotes = sanitizeText(notes);

    try {
      if (myCasualty) {
        // Edit existing casualty
        const { error } = await editCasualty(myCasualty.id, dayFallen, reason, cleanNotes);
        if (error) {
          setErrorMsg(error.message);
          setLoading(false);
          return;
        }
      } else {
        // New casualty report
        const { error } = await reportCasualty(dayFallen, reason, cleanNotes);
        if (error) {
          setErrorMsg(error.message);
          setLoading(false);
          return;
        }
      }

      soundFX.playTaps();
      onCasualtyReported(profile?.callsign || 'A Soldier', dayFallen, reason);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error recording casualty.');
    } finally {
      setLoading(false);
    }
  };

  const charsLeft = 140 - notes.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in font-tech">
      <div className="w-full max-w-md bg-bg-card border-2 border-hazard-red rounded-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-red-950/60 px-6 py-4 border-b-2 border-hazard-red flex items-center justify-between">
          <div className="flex items-center gap-2 text-hazard-red">
            <Skull className="w-5 h-5" />
            <h3 className="font-stencil text-base tracking-wider text-white uppercase">
              {myCasualty ? 'Update Casualty Report' : 'Declare Casualty Incident'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-white p-1 rounded hover:bg-bg-surface transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6">
          {errorMsg && (
            <div className="mb-4 p-2.5 bg-red-950/70 border border-hazard-red rounded flex items-start gap-2 text-xs text-red-200">
              <AlertCircle className="w-4 h-4 text-hazard-red shrink-0 mt-0.5" />
              <div>{errorMsg}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-heading font-bold uppercase tracking-wider text-text-main mb-1">
                Fallen Soldier Callsign
              </label>
              <input
                type="text"
                disabled
                value={profile?.callsign || ''}
                className="w-full bg-bg-surface border border-military-metal/40 rounded px-3 py-2 text-sm text-text-dim cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-heading font-bold uppercase tracking-wider text-text-main mb-1">
                Day Fallen (November 1 - 30) *
              </label>
              <select
                value={dayFallen}
                onChange={(e) => setDayFallen(parseInt(e.target.value, 10))}
                className="w-full bg-bg-dark border border-military-metal rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-hazard-red"
              >
                {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>
                    Day {d} of November
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-heading font-bold uppercase tracking-wider text-text-main mb-1">
                Primary Cause of Fall *
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value as CasualtyReason)}
                className="w-full bg-bg-dark border border-military-metal rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-hazard-red"
              >
                {REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-heading font-bold uppercase tracking-wider text-text-main mb-1">
                Incident Field Notes / Last Words (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={140}
                rows={3}
                placeholder="e.g. YouTube recommendation algorithm set a tactical trap..."
                className="w-full bg-bg-dark border border-military-metal rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-hazard-red"
              />
              <div className="text-right text-[11px] text-text-dim mt-0.5">
                {charsLeft} characters remaining
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-hazard-red to-red-700 text-white font-heading font-bold text-sm tracking-wider uppercase rounded shadow-lg hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <span>🎺</span>
              {loading
                ? 'Sounding Taps...'
                : myCasualty
                ? 'Update Incident Report'
                : 'Sound Taps & Post Memorial Plaque'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

