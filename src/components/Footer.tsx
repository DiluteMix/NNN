import React from 'react';
import { Shield, Lock } from 'lucide-react';

interface FooterProps {
  onOpenPrivacy: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenPrivacy }) => {
  return (
    <footer className="mt-20 border-t-2 border-military-border bg-[#090c0a] py-12 text-center text-text-muted text-xs">
      <div className="max-w-4xl mx-auto px-4 space-y-4">
        {/* Core Mandatory Disclaimer */}
        <div className="font-heading font-semibold text-sm text-[#e2e8e0] tracking-wide">
          "Self-improvement is a personal journey. This site is for entertainment."
        </div>

        <p className="max-w-2xl mx-auto leading-relaxed text-[#95a391]">
          Operation Autumn Fortitude is a lighthearted, meme-style endurance campaign played for comedy.
          All content is strictly PG-13. Respect your fellow soldiers, stay hydrated, and endure November with camaraderie.
        </p>

        {/* Links & Attribution */}
        <div className="flex items-center justify-center gap-6 pt-2 font-tech text-xs">
          <button
            onClick={onOpenPrivacy}
            className="flex items-center gap-1.5 hover:text-gold-bright transition-colors text-gold-accent"
          >
            <Lock className="w-3.5 h-3.5" />
            Privacy & Data Architecture
          </button>
          <span>•</span>
          <span className="flex items-center gap-1 text-[#647360]">
            <Shield className="w-3.5 h-3.5" />
            100% Self-Reported Honor System
          </span>
        </div>

        <div className="text-[11px] text-[#647360] font-tech pt-4 border-t border-military-border/50">
          DEPT. OF MEMETIC DEFENSE // NNN CORPS // PRESS [F] ANYTIME TO PAY RESPECTS
        </div>
      </div>
    </footer>
  );
};

