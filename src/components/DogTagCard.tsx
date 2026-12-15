import React from 'react';
import { Enlistment, Casualty, CampaignPhase } from '../types/database';

interface DogTagCardProps {
  enlistment?: Enlistment | null;
  casualty?: Casualty | null;
  callsign?: string;
  rankTitle?: string;
  phase?: CampaignPhase;
}

export const DogTagCard: React.FC<DogTagCardProps> = ({
  enlistment,
  casualty,
  callsign = 'RECRUIT ANONYMOUS',
  rankTitle = 'Recruit',
  phase = 'CHALLENGE_ACTIVE',
}) => {
  const isEnlisted = Boolean(enlistment);
  const serial = enlistment?.service_number || (phase === 'FINAL_ROLL' ? 'UNCOMMISSIONED' : 'NNN-PENDING');
  const displayCallsign = enlistment?.profile?.callsign || callsign;
  const displayRank = enlistment?.rank_title || rankTitle;
  const isFallen = Boolean(casualty);

  const formattedDate = enlistment?.enlisted_at
    ? new Date(enlistment.enlisted_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  const renderStatus = () => {
    // 1. If user actually enlisted
    if (isEnlisted) {
      if (isFallen) {
        return (
          <span className="bg-red-950/70 border border-hazard-red text-red-300 px-2 py-0.5 rounded flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-hazard-red animate-pulse" />
            STATUS: CASUALTY (FELL ON DAY {casualty?.day_fallen})
          </span>
        );
      }

      if (phase === 'FINAL_ROLL') {
        return (
          <span className="bg-gold-accent/20 border border-gold-bright text-gold-bright px-2 py-0.5 rounded flex items-center gap-1 shadow-gold">
            <span className="text-xs">🎖️</span>
            STATUS: 30-DAY SURVIVOR // MEDAL OF HONOR
          </span>
        );
      }

      return (
        <span className="bg-military-olive/40 border border-green-500 text-green-300 px-2 py-0.5 rounded flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-green-400" />
          STATUS: ACTIVE & STANDING FIRM
        </span>
      );
    }

    // 2. If user is NOT enlisted
    if (phase === 'FINAL_ROLL') {
      return (
        <span className="bg-bg-dark border border-military-metal text-text-dim px-2 py-0.5 rounded flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-text-dim" />
          STATUS: NOT ENLISTED (CAMPAIGN SEALED)
        </span>
      );
    }

    if (phase === 'CHALLENGE_ACTIVE') {
      return (
        <span className="bg-yellow-950/40 border border-hazard-yellow/60 text-amber-300 px-2 py-0.5 rounded flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-hazard-yellow" />
          STATUS: UNENLISTED (GATES CLOSED)
        </span>
      );
    }

    if (phase === 'ENLISTMENT_DAY') {
      return (
        <span className="bg-green-950/50 border border-green-500 text-green-300 px-2 py-0.5 rounded flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          STATUS: READY TO ENLIST TODAY
        </span>
      );
    }

    return (
      <span className="bg-bg-dark border border-gold-accent/50 text-gold-accent px-2 py-0.5 rounded flex items-center gap-1">
        <span className="w-2 h-2 rounded-full bg-gold-accent" />
        STATUS: REGISTERED // PENDING ENLISTMENT
      </span>
    );
  };

  return (
    <div className="dog-tag-metal border-2 border-military-metal rounded-2xl p-6 relative font-tech transition-transform duration-300 hover:scale-[1.01] flex flex-col justify-between min-h-[220px]">
      {/* Hole for Chain */}
      <div className="absolute top-4 left-4 w-4 h-4 bg-bg-darkest rounded-full border border-military-metal shadow-inner" />

      {/* Rivets */}
      <div className="absolute top-4 right-4 flex gap-1.5">
        <div className="w-1.5 h-1.5 rounded-full bg-[#8b9986] shadow-sm" />
        <div className="w-1.5 h-1.5 rounded-full bg-[#8b9986] shadow-sm" />
      </div>

      {/* Header */}
      <div className="pl-6 text-[10px] text-[#9eb198] tracking-widest uppercase">
        DEPT. OF DEFENSE // NNN BATTALION CORPS
      </div>

      {/* Body */}
      <div className="my-4">
        <div className="text-gold-bright font-stencil text-xl tracking-widest font-bold">
          {serial}
        </div>
        <div className="text-white font-stencil text-2xl uppercase tracking-wider drop-shadow-md my-1">
          {displayRank} {displayCallsign}
        </div>

        {/* Status Badge */}
        <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
          {renderStatus()}
        </div>
      </div>

      {/* Footer */}
      <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-[#71826b]">
        <span>
          {isEnlisted && formattedDate
            ? `ENLISTED: ${formattedDate.toUpperCase()}`
            : 'COMMISSION: UNENLISTED'}
        </span>
        <span>BLOOD TYPE: COFFEE</span>
      </div>
    </div>
  );
};
