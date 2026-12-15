import React, { useEffect } from 'react';
import { Award, Skull, BarChart2, Sparkles } from 'lucide-react';
import { useCampaign } from '../context/CampaignContext';
import { triggerSurvivorConfetti } from '../lib/confetti';
import { soundFX } from '../lib/soundFX';

export const FinalRoll: React.FC = () => {
  const { enlistments, casualties, stats } = useCampaign();

  // Survivors: troops who enlisted and never declared a casualty
  const fallenUserIds = new Set(casualties.map((c) => c.user_id));
  const survivors = enlistments.filter((e) => !fallenUserIds.has(e.user_id));

  // The Fallen with their highest reached medal tier
  const fallenList = casualties.map((c) => {
    let medalTier = 'None (Fell before Day 7)';
    let medalBadge = '🪖';
    if (c.day_fallen >= 21) {
      medalTier = 'Gold (Steadfast Star)';
      medalBadge = '🥇';
    } else if (c.day_fallen >= 14) {
      medalTier = 'Silver (Fortitude Cross)';
      medalBadge = '🥈';
    } else if (c.day_fallen >= 7) {
      medalTier = 'Bronze (Iron Will Ribbon)';
      medalBadge = '🥉';
    }

    return {
      callsign: c.profile?.callsign || 'Comrade',
      dayFallen: c.day_fallen,
      reason: c.reason,
      notes: c.notes,
      medalTier,
      medalBadge,
    };
  });

  // Trigger celebratory confetti on initial render of final roll
  useEffect(() => {
    if (survivors.length > 0) {
      triggerSurvivorConfetti();
      soundFX.playFanfare();
    }
  }, [survivors.length]);

  return (
    <section id="final-roll" className="mb-14 scroll-mt-20 font-tech">
      {/* Memorial Sealed Notice */}
      <div className="mb-8 p-4 bg-gold-accent/15 border-2 border-gold-bright rounded-lg shadow-gold text-center">
        <div className="text-2xl mb-1">🎖️ 📜</div>
        <h2 className="font-stencil text-2xl text-gold-bright tracking-wider uppercase mb-1">
          Final Roll of Honor // Official Memorial Archive
        </h2>
        <p className="text-xs text-text-muted max-w-xl mx-auto">
          The November campaign has reached its conclusion. Operation Autumn Fortitude is now a permanent, read-only war memorial.
          Enlistment, reporting, and saluting are officially sealed.
        </p>
      </div>

      {/* Section 1: SURVIVORS (MEDAL OF HONOR) */}
      <div className="mb-10 bg-bg-card border-2 border-gold-accent rounded-lg p-6 shadow-metal">
        <div className="flex flex-col sm:flex-row items-center justify-between pb-4 border-b border-military-border gap-3 mb-6">
          <div>
            <h3 className="font-stencil text-xl text-gold-bright uppercase flex items-center gap-2">
              <Award className="w-6 h-6 text-gold-accent" />
              <span>1. The Survivors (Medal of Honor)</span>
            </h3>
            <div className="text-xs text-text-muted mt-0.5">
              These soldiers endured all 30 grueling days of November with unbroken discipline.
            </div>
          </div>

          {survivors.length > 0 && (
            <button
              onClick={() => {
                triggerSurvivorConfetti();
                soundFX.playFanfare();
              }}
              className="px-4 py-2 bg-gradient-to-r from-gold-accent to-gold-muted text-black font-heading font-bold text-xs uppercase rounded shadow-gold hover:brightness-110 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Salute Survivors (Confetti)
            </button>
          )}
        </div>

        {survivors.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {survivors.map((s) => (
              <div
                key={s.id}
                className="p-3.5 bg-bg-dark border border-gold-accent/50 rounded flex items-center justify-between hover:border-gold-bright transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-gold-accent/20 border border-gold-accent flex items-center justify-center text-sm font-bold text-gold-bright">
                    🎖️
                  </div>
                  <div>
                    <div className="font-heading font-bold text-sm text-white uppercase">
                      {s.rank_title} {s.profile?.callsign}
                    </div>
                    <div className="text-[10px] text-text-dim">
                      SERIAL: {s.service_number}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] bg-green-950/70 border border-green-500 text-green-300 px-2 py-0.5 rounded uppercase font-bold">
                  Surv. Day 30
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-xs text-text-muted space-y-2">
            <div className="text-3xl">🥀</div>
            <div className="font-heading font-bold text-white uppercase">No 30-Day Survivors Recorded</div>
            <p className="max-w-md mx-auto">
              No soldiers managed to endure all 30 days in this campaign cycle. The gauntlet claimed the entire regiment.
            </p>
          </div>
        )}
      </div>

      {/* Section 2: THE FALLEN */}
      <div className="mb-10 bg-bg-card border-2 border-military-border rounded-lg p-6 shadow-metal">
        <div className="pb-4 border-b border-military-border mb-6">
          <h3 className="font-stencil text-xl text-red-400 uppercase flex items-center gap-2">
            <Skull className="w-6 h-6 text-hazard-red" />
            <span>2. The Fallen (Roll of Veterans)</span>
          </h3>
          <div className="text-xs text-text-muted mt-0.5">
            Honoring every soldier who fought and fell. Highest medal tier earned before defeat is permanently recorded.
          </div>
        </div>

        {fallenList.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-bg-dark text-text-dim uppercase text-[10px] border-b border-military-border">
                <tr>
                  <th className="py-2.5 px-3 font-heading">Soldier Callsign</th>
                  <th className="py-2.5 px-3 font-heading">Day Fallen</th>
                  <th className="py-2.5 px-3 font-heading">Primary Reason</th>
                  <th className="py-2.5 px-3 font-heading">Highest Medal Tier</th>
                  <th className="py-2.5 px-3 font-heading">Field Quote</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-military-border/50">
                {fallenList.map((f, i) => (
                  <tr key={i} className="hover:bg-bg-surface/50 transition-colors">
                    <td className="py-2.5 px-3 font-heading font-bold text-white uppercase">
                      {f.callsign}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-red-400">
                      Day {f.dayFallen}
                    </td>
                    <td className="py-2.5 px-3 text-gold-bright">
                      {f.reason}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="inline-flex items-center gap-1 bg-bg-dark border border-military-border px-2 py-0.5 rounded text-[11px] text-text-muted">
                        <span>{f.medalBadge}</span>
                        <span>{f.medalTier}</span>
                      </span>
                    </td>
                    <td className="py-2.5 px-3 italic text-text-dim max-w-xs truncate">
                      {f.notes ? `"${f.notes}"` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-xs text-text-muted space-y-2">
            <div className="font-heading font-bold text-white uppercase">No Casualties Reported</div>
            <p>No casualties were declared during this campaign cycle.</p>
          </div>
        )}
      </div>

      {/* Section 3: FINAL CAMPAIGN STATS */}
      <div className="p-6 bg-bg-card border border-military-border rounded-lg shadow-metal">
        <h3 className="font-stencil text-lg text-gold-bright uppercase mb-4 flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-gold-accent" />
          <span>Final Campaign Intelligence Summary</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="p-3 bg-bg-dark border border-military-border rounded">
            <div className="text-[10px] text-text-dim uppercase">Total Enlisted</div>
            <div className="font-stencil text-2xl text-white">{stats.enlisted}</div>
          </div>
          <div className="p-3 bg-bg-dark border border-military-border rounded">
            <div className="text-[10px] text-text-dim uppercase">Total Casualties</div>
            <div className="font-stencil text-2xl text-red-400">{stats.casualties}</div>
          </div>
          <div className="p-3 bg-bg-dark border border-military-border rounded">
            <div className="text-[10px] text-text-dim uppercase">Total Survivors</div>
            <div className="font-stencil text-2xl text-gold-bright">{survivors.length}</div>
          </div>
          <div className="p-3 bg-bg-dark border border-military-border rounded">
            <div className="text-[10px] text-text-dim uppercase">Final Survival Rate</div>
            <div className="font-stencil text-2xl text-sky-400">{stats.survivalRate}%</div>
          </div>
        </div>
      </div>
    </section>
  );
};
