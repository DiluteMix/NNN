import React, { useEffect, useState } from 'react';

interface FallingFlagOverlayProps {
  casualtyEvent: {
    soldierName: string;
    day: number;
    reason: string;
  } | null;
  onClear: () => void;
}

export const FallingFlagOverlay: React.FC<FallingFlagOverlayProps> = ({ casualtyEvent, onClear }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (casualtyEvent) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        onClear();
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [casualtyEvent, onClear]);

  if (!visible || !casualtyEvent) return null;

  return (
    <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center p-4">
      <div className="animate-drop-flag bg-red-950/95 border-4 border-gold-bright rounded-xl p-8 max-w-lg text-center shadow-[0_20px_60px_rgba(0,0,0,0.9),0_0_40px_rgba(220,38,38,0.6)] font-tech">
        <div className="text-4xl mb-2">🫡 🚩</div>
        <div className="font-stencil text-2xl sm:text-3xl text-white tracking-widest uppercase mb-1">
          Casualty Incident Recorded
        </div>
        <div className="text-lg text-gold-bright font-bold uppercase tracking-wider mb-2">
          {casualtyEvent.soldierName} Fell on Day {casualtyEvent.day}
        </div>
        <div className="text-sm text-amber-200 bg-black/40 border border-hazard-red/50 py-1.5 px-3 rounded inline-block mb-3">
          Cause: {casualtyEvent.reason}
        </div>
        <p className="text-xs text-[#fecaca] leading-relaxed">
          Taps sounded across all battalions. Memorial plaque permanently etched on the Wall of Casualties.
        </p>
      </div>
    </div>
  );
};

