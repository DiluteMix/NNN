import React from 'react';
import { Shield, Award, Skull } from 'lucide-react';
import { useCampaign } from '../context/CampaignContext';
import { useAuth } from '../context/AuthContext';

interface HeroSectionProps {
  onOpenCasualtyModal: () => void;
  onOpenAuth: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenCasualtyModal, onOpenAuth }) => {
  const { phase, myEnlistment, myCasualty } = useCampaign();
  const { user } = useAuth();

  return (
    <section className="text-center pt-8 pb-10 relative">
      {/* Tactical Badge */}
      <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-military-olive/20 border border-military-metal text-gold-bright text-xs font-tech tracking-wider uppercase mb-5 shadow-gold">
        <Shield className="w-3.5 h-3.5 text-gold-accent" />
        <span>DEFENSE INITIATIVE // OPERATION AUTUMN FORTITUDE</span>
      </div>

      {/* Hero Title */}
      <h1 className="font-stencil text-4xl sm:text-6xl lg:text-7xl uppercase text-white tracking-wider leading-[1.05] drop-shadow-lg mb-4">
        Enlist. Endure.<br />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold-bright via-gold-accent to-amber-500">
          Survive November.
        </span>
      </h1>

      <div className="font-heading font-bold text-base sm:text-xl text-gold-accent tracking-widest uppercase mb-4">
        "Stay Hydrated. Stay Focused. Stand Firm."
      </div>

      <p className="max-w-2xl mx-auto text-sm sm:text-base text-text-muted leading-relaxed mb-8">
        Welcome to the official command headquarters for the community endurance gauntlet.
        Enlist between October 1 and October 31, withstand the digital temptations through November, and earn your place
        on the Roll of Honor.
      </p>

      {/* Dynamic Hero Actions based on Phase and Enlistment status */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {phase === 'PRE_ENLISTMENT' && (
          <>
            {!user ? (
              <button
                onClick={onOpenAuth}
                className="py-3 px-6 bg-gradient-to-r from-gold-accent to-gold-muted text-black font-heading font-bold text-sm tracking-wider uppercase rounded shadow-gold hover:brightness-110 active:scale-95 transition-all flex items-center gap-2"
              >
                <Shield className="w-4 h-4" />
                Register Callsign (Pre-Enlistment)
              </button>
            ) : (
              <a
                href="#enlist"
                className="py-3 px-6 bg-military-olive text-white font-heading font-bold text-sm tracking-wider uppercase rounded border border-military-metal hover:bg-military-oliveLight transition-colors flex items-center gap-2"
              >
                <span>🪖</span> View Enlistment Station
              </a>
            )}
            <a
              href="#wall"
              className="py-3 px-5 bg-bg-surface hover:bg-military-border text-white font-heading font-bold text-sm tracking-wider uppercase rounded border border-military-metal transition-colors"
            >
              Inspect Memorial Wall
            </a>
          </>
        )}

        {phase === 'ENLISTMENT_DAY' && (
          <>
            <a
              href="#enlist"
              className="py-3 px-7 bg-gradient-to-r from-gold-bright to-gold-accent text-black font-heading font-bold text-sm tracking-wider uppercase rounded shadow-gold hover:brightness-110 active:scale-95 transition-all flex items-center gap-2 animate-pulse"
            >
              <span>🪖</span> Enlist Now (Oct 1–31)
            </a>
            <a
              href="#sitrep"
              className="py-3 px-5 bg-bg-surface hover:bg-military-border text-white font-heading font-bold text-sm tracking-wider uppercase rounded border border-military-metal transition-colors"
            >
              Live SitRep
            </a>
          </>
        )}

        {phase === 'CHALLENGE_ACTIVE' && (
          <>
            {myEnlistment && !myCasualty && (
              <button
                onClick={onOpenCasualtyModal}
                className="py-3 px-6 bg-gradient-to-r from-hazard-red to-red-700 text-white font-heading font-bold text-sm tracking-wider uppercase rounded shadow-lg hover:brightness-110 active:scale-95 transition-all flex items-center gap-2"
              >
                <Skull className="w-4 h-4" />
                Report Casualty (Declare Defeat)
              </button>
            )}
            <a
              href="#wall"
              className="py-3 px-6 bg-bg-surface hover:bg-military-border text-gold-accent font-heading font-bold text-sm tracking-wider uppercase rounded border border-military-metal transition-colors flex items-center gap-2"
            >
              <span>🥀</span> Wall of Casualties
            </a>
            <a
              href="#honor"
              className="py-3 px-5 bg-bg-card hover:bg-bg-surface text-white font-heading font-bold text-sm tracking-wider uppercase rounded border border-military-border transition-colors flex items-center gap-1.5"
            >
              <Award className="w-4 h-4 text-gold-bright" />
              Medal Tiers
            </a>
          </>
        )}

        {phase === 'FINAL_ROLL' && (
          <>
            <a
              href="#final-roll"
              className="py-3 px-7 bg-gradient-to-r from-gold-bright to-gold-accent text-black font-heading font-bold text-sm tracking-wider uppercase rounded shadow-gold hover:brightness-110 active:scale-95 transition-all flex items-center gap-2"
            >
              <Award className="w-4 h-4" />
              View Final Roll of Survivors
            </a>
            <a
              href="#wall"
              className="py-3 px-5 bg-bg-surface hover:bg-military-border text-white font-heading font-bold text-sm tracking-wider uppercase rounded border border-military-metal transition-colors"
            >
              The Fallen Archive
            </a>
          </>
        )}
      </div>
    </section>
  );
};
