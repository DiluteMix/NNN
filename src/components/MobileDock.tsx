import React from 'react';
import { Shield, Skull, Award } from 'lucide-react';
import { useCampaign } from '../context/CampaignContext';

interface MobileDockProps {
  onOpenCasualtyModal: () => void;
}

export const MobileDock: React.FC<MobileDockProps> = ({
  onOpenCasualtyModal,
}) => {
  const { phase, myEnlistment, myCasualty } = useCampaign();

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#10140f]/95 backdrop-blur-md border-t-2 border-military-border px-3 py-2 flex items-center justify-around shadow-2xl font-heading text-[11px] font-bold uppercase">
      <a
        href="#sitrep"
        className="flex flex-col items-center gap-1 text-text-muted hover:text-gold-bright p-1 min-w-[54px] min-h-[44px] justify-center"
      >
        <Shield className="w-5 h-5 text-gold-accent" />
        <span>SitRep</span>
      </a>

      <a
        href="#enlist"
        className="flex flex-col items-center gap-1 text-text-muted hover:text-gold-bright p-1 min-w-[54px] min-h-[44px] justify-center"
      >
        <span className="text-base leading-none">🪖</span>
        <span>Enlist</span>
      </a>

      {phase === 'CHALLENGE_ACTIVE' && myEnlistment && !myCasualty && (
        <button
          onClick={onOpenCasualtyModal}
          className="flex flex-col items-center gap-1 text-hazard-red p-1 min-w-[54px] min-h-[44px] justify-center"
        >
          <Skull className="w-5 h-5" />
          <span>Report</span>
        </button>
      )}

      <a
        href="#wall"
        className="flex flex-col items-center gap-1 text-text-muted hover:text-gold-bright p-1 min-w-[54px] min-h-[44px] justify-center"
      >
        <span className="text-base leading-none">🥀</span>
        <span>Wall</span>
      </a>

      <a
        href="#honor"
        className="flex flex-col items-center gap-1 text-text-muted hover:text-gold-bright p-1 min-w-[54px] min-h-[44px] justify-center"
      >
        <Award className="w-5 h-5 text-gold-bright" />
        <span>Medals</span>
      </a>
    </div>
  );
};
