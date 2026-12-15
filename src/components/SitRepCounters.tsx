import React from 'react';
import { Shield, Users, Skull, Activity, Calendar } from 'lucide-react';
import { useCampaign } from '../context/CampaignContext';

export const SitRepCounters: React.FC = () => {
  const { stats, phase } = useCampaign();

  return (
    <section id="sitrep" className="mb-14 scroll-mt-20">
      <div className="bg-bg-card border-2 border-military-border rounded-lg p-6 shadow-metal relative font-tech">
        {/* Top Tag */}
        <div className="absolute -top-3 left-6 bg-military-border text-gold-bright text-[11px] px-2.5 py-0.5 rounded tracking-widest font-bold">
          TACTICAL SITREP // REAL-TIME INTELLIGENCE
        </div>

        {/* Progress Bar Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <div className="font-stencil text-lg text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-gold-accent" />
              <span>
                {phase === 'PRE_ENLISTMENT'
                  ? 'DAY 0 OF 30 (CAMPAIGN STANDBY)'
                  : phase === 'ENLISTMENT_DAY'
                  ? 'DAY 0 (ENLISTMENT DAY)'
                  : `DAY ${stats.currentDay} OF 30 (NOVEMBER)`}
              </span>
            </div>
            <div className="font-stencil text-gold-bright text-base">
              {stats.progressPercent}% COMPLETED
            </div>
          </div>

          <div className="h-5 bg-[#0d120e] border border-military-metal rounded overflow-hidden p-0.5 shadow-inner">
            <div
              className="h-full bg-gradient-to-r from-military-olive via-military-oliveLight to-gold-accent rounded transition-all duration-700 relative"
              style={{ width: `${stats.progressPercent}%` }}
            >
              <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_6px,rgba(255,255,255,0.15)_6px,rgba(255,255,255,0.15)_12px)]" />
            </div>
          </div>
        </div>

        {/* 4 Intel Counter Cards (Starting at 0, Real Data Only) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Enlisted */}
          <div className="bg-bg-dark border border-military-border rounded p-4 text-center relative overflow-hidden">
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-military-olive" />
            <div className="text-xs text-text-muted uppercase tracking-wider mb-1 flex items-center justify-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-military-oliveLight" />
              <span>Enlisted Troops</span>
            </div>
            <div className="font-stencil text-3xl text-white tracking-wider my-0.5">
              {stats.enlisted}
            </div>
            <div className="text-[10px] text-text-dim">Registered soldiers</div>
          </div>

          {/* Still Standing */}
          <div className="bg-bg-dark border border-military-border rounded p-4 text-center relative overflow-hidden">
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gold-accent" />
            <div className="text-xs text-text-muted uppercase tracking-wider mb-1 flex items-center justify-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-gold-accent" />
              <span>Still Standing</span>
            </div>
            <div className="font-stencil text-3xl text-gold-bright tracking-wider my-0.5">
              {stats.standing}
            </div>
            <div className="text-[10px] text-text-dim">Unbroken resolve</div>
          </div>

          {/* Casualties */}
          <div className="bg-bg-dark border border-military-border rounded p-4 text-center relative overflow-hidden">
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-hazard-red" />
            <div className="text-xs text-text-muted uppercase tracking-wider mb-1 flex items-center justify-center gap-1.5">
              <Skull className="w-3.5 h-3.5 text-hazard-red" />
              <span>Casualties</span>
            </div>
            <div className="font-stencil text-3xl text-red-400 tracking-wider my-0.5">
              {stats.casualties}
            </div>
            <div className="text-[10px] text-text-dim">Fell in battle</div>
          </div>

          {/* Survival Rate */}
          <div className="bg-bg-dark border border-military-border rounded p-4 text-center relative overflow-hidden">
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-sky-500" />
            <div className="text-xs text-text-muted uppercase tracking-wider mb-1 flex items-center justify-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-sky-400" />
              <span>Survival Rate</span>
            </div>
            <div className="font-stencil text-3xl text-sky-300 tracking-wider my-0.5">
              {stats.survivalRate}%
            </div>
            <div className="text-[10px] text-text-dim">Battalion retention</div>
          </div>
        </div>
      </div>
    </section>
  );
};

