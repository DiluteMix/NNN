import React, { useState } from 'react';
import { Lock, Check, AlertCircle, Award, Flag } from 'lucide-react';
import { useCampaign } from '../context/CampaignContext';
import { useAuth } from '../context/AuthContext';
import { DogTagCard } from './DogTagCard';
import { soundFX } from '../lib/soundFX';
import { triggerEnlistmentConfetti } from '../lib/confetti';

interface EnlistmentStationProps {
  onOpenAuth: () => void;
  onOpenCasualtyModal: () => void;
}

const RANK_OPTIONS = [
  'Recruit',
  'Pvt.',
  'Cpl.',
  'Sgt.',
  'Master Sgt.',
  'Lt.',
  'Capt.',
  'Major',
  'Col.',
  'Gen.',
  'Operative',
  'Cyber Scout',
];

export const EnlistmentStation: React.FC<EnlistmentStationProps> = ({
  onOpenAuth,
  onOpenCasualtyModal,
}) => {
  const { user, profile } = useAuth();
  const { phase, config, myEnlistment, myCasualty, enlist } = useCampaign();
  const [selectedRank, setSelectedRank] = useState('Recruit');
  const [oathPledge, setOathPledge] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleEnlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onOpenAuth();
      return;
    }
    if (!oathPledge) {
      setErrorMsg('You must affirm the comedic oath of endurance.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    const { error } = await enlist(selectedRank);
    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
    } else {
      soundFX.playFanfare();
      triggerEnlistmentConfetti();
    }
  };

  const isEnlistmentActive = phase === 'ENLISTMENT_DAY' && config?.enlistment_open;

  return (
    <section id="enlist" className="mb-14 scroll-mt-20">
      <div className="flex items-center justify-between border-b-2 border-military-border pb-3 mb-6">
        <h2 className="font-stencil text-2xl text-gold-bright tracking-wider uppercase flex items-center gap-2.5">
          <span>🪖</span> 1. Enlistment Station
        </h2>
        <span className="font-tech text-xs bg-bg-surface border border-military-metal px-2.5 py-1 rounded text-text-muted uppercase">
          {phase === 'FINAL_ROLL'
            ? 'CAMPAIGN SEALED'
            : phase === 'CHALLENGE_ACTIVE'
            ? 'GATES LOCKED'
            : phase === 'ENLISTMENT_DAY'
            ? 'OCTOBER 1–31 (ACTIVE)'
            : 'OCTOBER 1–31 ONLY'}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Form or Active Duty Card */}
        <div className="lg:col-span-7 bg-bg-card border border-military-border rounded-lg p-6 shadow-metal">
          {!user ? (
            /* Unauthenticated state */
            <div className="text-center py-8 font-tech space-y-4">
              <div className="w-12 h-12 rounded-full bg-military-olive/20 border border-military-metal text-gold-accent flex items-center justify-center mx-auto text-xl">
                🪖
              </div>
              <div>
                <h3 className="font-heading font-bold text-lg text-white uppercase tracking-wider">
                  Soldier Registration Required
                </h3>
                <p className="text-xs text-text-muted max-w-md mx-auto mt-1">
                  Enlistment uses a real database backend. Register with a public callsign to mint your Dog Tag and secure your sequential service number.
                </p>
              </div>
              <button
                onClick={onOpenAuth}
                className="py-2.5 px-6 bg-gradient-to-r from-gold-accent to-gold-muted text-black font-heading font-bold text-xs uppercase rounded shadow-gold hover:brightness-110 active:scale-95 transition-all"
              >
                Register or Sign In to Enlist
              </button>
            </div>
          ) : phase === 'FINAL_ROLL' && !myEnlistment ? (
            /* Final Roll mode: user did NOT enlist */
            <div className="font-tech space-y-4 py-4">
              <div className="flex items-center justify-between border-b border-military-border/60 pb-3">
                <span className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-1.5">
                  <Flag className="w-4 h-4 text-text-dim" />
                  CAMPAIGN CONCLUDED // UNCOMMISSIONED RECRUIT
                </span>
                <span className="text-[11px] bg-bg-dark border border-military-border text-text-dim px-2 py-0.5 rounded font-bold">
                  NOT ENLISTED
                </span>
              </div>

              <p className="text-xs text-text-muted leading-relaxed">
                Recruit <strong className="text-white">{profile?.callsign}</strong>, the November challenge has concluded and the site is in read-only memorial mode.
                Because you did not enlist during October (Oct 1–31), your record is uncommissioned for this campaign cycle.
              </p>

              <div className="p-3 bg-bg-surface border border-military-border rounded text-xs text-text-dim flex items-center gap-2">
                <Lock className="w-4 h-4 text-gold-accent shrink-0" />
                <span>Enlistment gates are sealed until next campaign. Inspect the Final Roll of Honor above.</span>
              </div>
            </div>
          ) : myEnlistment ? (
            /* Already Enlisted state */
            <div className="font-tech space-y-4">
              <div className="flex items-center justify-between border-b border-military-border/60 pb-3">
                <span className="text-xs font-bold text-gold-bright uppercase tracking-wider flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-green-400" />
                  BATTALION COMMISSION RECORD
                </span>
                <span className="text-[11px] bg-green-950/70 border border-green-500 text-green-300 px-2 py-0.5 rounded font-bold">
                  {phase === 'FINAL_ROLL' ? (myCasualty ? 'VETERAN' : 'SURVIVOR') : 'ENLISTED'}
                </span>
              </div>

              <p className="text-xs text-text-muted leading-relaxed">
                Soldier <strong className="text-white">{myEnlistment.rank_title} {profile?.callsign}</strong>, your commission is locked in the defense registry under service number <strong className="text-gold-bright">{myEnlistment.service_number}</strong>.
              </p>

              {phase === 'CHALLENGE_ACTIVE' && !myCasualty && (
                <div className="p-3 bg-red-950/30 border border-hazard-red/50 rounded flex flex-col sm:flex-row items-center justify-between gap-3 mt-4">
                  <div className="text-xs text-red-200">
                    Did temptation breach your perimeter? Report your incident to the Memorial Wall.
                  </div>
                  <button
                    onClick={onOpenCasualtyModal}
                    className="py-2 px-4 bg-hazard-red hover:bg-red-700 text-white font-heading font-bold text-xs uppercase rounded shadow shrink-0"
                  >
                    Report Casualty
                  </button>
                </div>
              )}

              {phase === 'FINAL_ROLL' && !myCasualty && (
                <div className="p-3.5 bg-gold-accent/15 border border-gold-bright rounded text-xs text-gold-bright flex items-center gap-2">
                  <Award className="w-5 h-5 text-gold-bright shrink-0" />
                  <div>
                    <strong>FULL SURVIVOR COMMENDATION:</strong> You stood firm through all 30 days! Your Medal of Honor is inscribed on the Final Roll.
                  </div>
                </div>
              )}

              {myCasualty && (
                <div className="p-3 bg-bg-surface border border-military-metal rounded text-xs text-text-muted">
                  You declared yourself a casualty on <strong>Day {myCasualty.day_fallen}</strong> ({myCasualty.reason}).
                  Your memorial plaque is etched on the Wall of Casualties.
                </div>
              )}
            </div>
          ) : (
            /* Eligible to enlist form */
            <form onSubmit={handleEnlist} className="space-y-4">
              {errorMsg && (
                <div className="p-3 bg-red-950/60 border border-hazard-red rounded flex items-start gap-2 text-xs text-red-200 font-tech">
                  <AlertCircle className="w-4 h-4 text-hazard-red shrink-0 mt-0.5" />
                  <div>{errorMsg}</div>
                </div>
              )}

              <div>
                <label className="block text-xs font-heading font-bold uppercase tracking-wider text-text-main mb-1">
                  Assigned Military Rank (Optional)
                </label>
                <select
                  value={selectedRank}
                  onChange={(e) => setSelectedRank(e.target.value)}
                  disabled={!isEnlistmentActive}
                  className="w-full bg-bg-dark border border-military-metal rounded px-3 py-2 text-sm text-white font-tech focus:outline-none focus:border-gold-accent disabled:opacity-50"
                >
                  {RANK_OPTIONS.map((rank) => (
                    <option key={rank} value={rank}>
                      {rank}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-heading font-bold uppercase tracking-wider text-text-main mb-1">
                  Enlisting Soldier Callsign
                </label>
                <input
                  type="text"
                  disabled
                  value={profile?.callsign || ''}
                  className="w-full bg-bg-surface border border-military-metal/50 rounded px-3 py-2 text-sm text-text-muted font-tech cursor-not-allowed"
                />
              </div>

              <div className="flex items-start gap-2 pt-1">
                <input
                  type="checkbox"
                  id="oath"
                  checked={oathPledge}
                  onChange={(e) => setOathPledge(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-gold-accent"
                />
                <label htmlFor="oath" className="text-xs text-text-muted leading-relaxed font-tech">
                  I solemnly pledge on my comedic honor to resist algorithms, late-night doomscrolling, and all November temptations until victory or casualty.
                </label>
              </div>

              {/* State feedback banner if outside enlistment window */}
              {!isEnlistmentActive && (
                <div className="p-3 bg-bg-surface border border-military-border rounded text-xs font-tech text-text-dim flex items-center gap-2">
                  <Lock className="w-4 h-4 text-gold-accent shrink-0" />
                  <span>
                    {phase === 'PRE_ENLISTMENT'
                      ? 'Enlistment is open October 1–31. Registration is open now so you can be ready!'
                      : phase === 'FINAL_ROLL'
                      ? 'The campaign has concluded. Enlistment is sealed for this season.'
                      : 'Enlistment window has closed. The November campaign is in progress.'}
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={!isEnlistmentActive || loading}
                className="w-full py-3 px-4 bg-gradient-to-r from-gold-accent to-gold-muted text-black font-heading font-bold text-sm tracking-wider uppercase rounded shadow-gold hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <span>🪖</span>
                {loading
                  ? 'Minting Sequential Service Number...'
                  : isEnlistmentActive
                  ? 'Enlist Now (October 1–31)'
                  : phase === 'FINAL_ROLL'
                  ? 'Campaign Concluded (Enlistment Closed)'
                  : 'Enlistment Locked by Server Rules'}
              </button>
            </form>
          )}
        </div>

        {/* Right Column: Dog Tag Preview */}
        <div className="lg:col-span-5">
          <DogTagCard
            enlistment={myEnlistment}
            casualty={myCasualty}
            callsign={profile?.callsign}
            rankTitle={selectedRank}
            phase={phase}
          />
        </div>
      </div>
    </section>
  );
};
