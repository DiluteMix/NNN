import React from 'react';
import { Award, TrendingUp, BarChart2 } from 'lucide-react';
import { useCampaign } from '../context/CampaignContext';

export const Leaderboard: React.FC = () => {
  const { enlistments, casualties, stats } = useCampaign();

  // 1. Longest Active Streaks (Real data only)
  // Build streak items from real enlistments
  const streaks = enlistments.map((enlistment) => {
    const casualty = casualties.find((c) => c.user_id === enlistment.user_id);
    const days = casualty ? casualty.day_fallen : stats.currentDay;
    const isFallen = Boolean(casualty);

    return {
      callsign: enlistment.profile?.callsign || 'Unknown Soldier',
      serial: enlistment.service_number,
      rank: enlistment.rank_title,
      days,
      isFallen,
    };
  });

  // Sort descending by days, then active soldiers first
  streaks.sort((a, b) => {
    if (b.days !== a.days) return b.days - a.days;
    return (a.isFallen ? 1 : 0) - (b.isFallen ? 1 : 0);
  });

  const topStreaks = streaks.slice(0, 7);

  // 2. Casualty Root Causes Bar Chart (Real data only)
  const reasonCounts: Record<string, number> = {};
  casualties.forEach((c) => {
    reasonCounts[c.reason] = (reasonCounts[c.reason] || 0) + 1;
  });

  const totalCasualties = casualties.length;
  const sortedReasons = Object.entries(reasonCounts).sort((a, b) => b[1] - a[1]);

  return (
    <section id="leaderboard" className="mb-14 scroll-mt-20">
      <div className="flex items-center justify-between border-b-2 border-military-border pb-3 mb-6">
        <h2 className="font-stencil text-2xl text-gold-bright tracking-wider uppercase flex items-center gap-2.5">
          <span>📊</span> 3. Tactical Leaderboard & Root Causes
        </h2>
        <span className="font-tech text-xs bg-bg-surface border border-military-metal px-2.5 py-1 rounded text-text-muted">
          REAL TROOP METRICS
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start font-tech">
        {/* Left: Longest Active Streaks */}
        <div className="bg-bg-card border border-military-border rounded-lg p-6 shadow-metal">
          <h3 className="font-stencil text-lg text-gold-accent uppercase mb-4 flex items-center gap-2 border-b border-military-border/60 pb-2">
            <Award className="w-5 h-5 text-gold-bright" />
            <span>Longest Endurance Streaks</span>
          </h3>

          {topStreaks.length > 0 ? (
            <div className="space-y-2">
              {topStreaks.map((s, idx) => (
                <div
                  key={s.serial}
                  className="flex items-center justify-between p-2.5 bg-bg-dark border border-military-border/60 rounded hover:border-military-metal transition-colors text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-stencil text-sm text-gold-bright w-5">
                      #{idx + 1}
                    </span>
                    <div>
                      <div className="font-heading font-bold text-white uppercase text-sm">
                        {s.rank} {s.callsign}
                      </div>
                      <div className="text-[10px] text-text-dim">
                        SERIAL: {s.serial} {s.isFallen ? '• CASUALTY' : '• STANDING'}
                      </div>
                    </div>
                  </div>

                  <div className={`px-2.5 py-1 rounded font-bold ${
                    s.isFallen
                      ? 'bg-red-950/40 text-red-300 border border-hazard-red/40'
                      : 'bg-green-950/40 text-green-300 border border-green-500/50'
                  }`}>
                    {s.days} Days
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-text-muted space-y-2">
              <TrendingUp className="w-8 h-8 text-text-dim mx-auto mb-1 opacity-50" />
              <div className="font-heading font-bold uppercase text-white">No active troops yet</div>
              <p>Leaderboard will populate as real soldiers register and enlist for the campaign.</p>
            </div>
          )}
        </div>

        {/* Right: Casualty Root Causes Bar Chart */}
        <div className="bg-bg-card border border-military-border rounded-lg p-6 shadow-metal">
          <h3 className="font-stencil text-lg text-gold-accent uppercase mb-4 flex items-center gap-2 border-b border-military-border/60 pb-2">
            <BarChart2 className="w-5 h-5 text-hazard-red" />
            <span>Casualty Root Causes Analysis</span>
          </h3>

          {sortedReasons.length > 0 ? (
            <div className="space-y-3.5">
              {sortedReasons.map(([reasonName, count]) => {
                const pct = Math.round((count / totalCasualties) * 100);
                return (
                  <div key={reasonName} className="space-y-1 text-xs">
                    <div className="flex justify-between items-baseline font-heading">
                      <span className="font-bold text-white">{reasonName}</span>
                      <span className="text-gold-accent font-tech font-bold">
                        {count} fallen ({pct}%)
                      </span>
                    </div>
                    <div className="h-3 bg-[#0d120e] border border-military-border rounded overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-hazard-red to-hazard-yellow rounded transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-text-muted space-y-2">
              <div className="w-8 h-8 rounded-full bg-military-olive/20 text-green-400 flex items-center justify-center mx-auto text-lg">
                🛡️
              </div>
              <div className="font-heading font-bold uppercase text-white">No casualties recorded</div>
              <p>When soldiers report casualties during November, the root causes breakdown will chart here.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

