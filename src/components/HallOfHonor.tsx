import React from 'react';
import { CheckCircle } from 'lucide-react';
import { useCampaign } from '../context/CampaignContext';

export const HallOfHonor: React.FC = () => {
  const { stats, myEnlistment, myCasualty } = useCampaign();

  // Determine user's highest reached tier
  const userDays = myEnlistment
    ? myCasualty
      ? myCasualty.day_fallen
      : stats.currentDay
    : 0;

  const tiers = [
    {
      day: 7,
      name: 'Iron Will Ribbon',
      badge: '🥉 Bronze',
      color: 'border-[#cd7f32] text-[#cd7f32]',
      desc: 'Weathered the initial 7 days of the gauntlet without faltering.',
    },
    {
      day: 14,
      name: 'Fortitude Cross',
      badge: '🥈 Silver',
      color: 'border-[#c0c0c0] text-[#c0c0c0]',
      desc: 'Halfway through the November wasteland. Two full weeks unbroken.',
    },
    {
      day: 21,
      name: 'Steadfast Star',
      badge: '🥇 Gold',
      color: 'border-gold-accent text-gold-bright',
      desc: 'Three grueling weeks standing firm. Only the final stretch remains.',
    },
    {
      day: 30,
      name: 'Medal of Honor',
      badge: '🎖️ Supreme',
      color: 'border-gold-bright text-gold-bright',
      desc: 'Supreme triumph. Survived all 30 days. Immortalized on the Final Roll.',
    },
  ];

  return (
    <section id="honor" className="mb-14 scroll-mt-20">
      <div className="flex items-center justify-between border-b-2 border-military-border pb-3 mb-6">
        <h2 className="font-stencil text-2xl text-gold-bright tracking-wider uppercase flex items-center gap-2.5">
          <span>🎖️</span> 4. Hall of Honor & Survivor Medals
        </h2>
        <span className="font-tech text-xs bg-bg-surface border border-military-metal px-2.5 py-1 rounded text-text-muted">
          COMMENDATION TIERS
        </span>
      </div>

      <div className="bg-bg-card border-2 border-military-border rounded-lg p-6 shadow-metal font-tech">
        <p className="text-xs text-text-muted max-w-2xl mb-6 leading-relaxed">
          The campaign honors every soldier's discipline. Anyone who falls earlier retains the highest medal tier they reached.
          Only troops who withstand all 30 days are awarded the prestigious <strong>Medal of Honor</strong>.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tiers.map((t) => {
            const isUnlocked = userDays >= t.day;
            const isCurrentCampaignDayReached = stats.currentDay >= t.day;

            return (
              <div
                key={t.day}
                className={`border-2 rounded-lg p-5 text-center transition-all ${
                  isUnlocked
                    ? 'bg-military-olive/20 border-gold-accent shadow-gold'
                    : isCurrentCampaignDayReached
                    ? 'bg-bg-dark border-military-metal'
                    : 'bg-bg-dark/50 border-military-border/50 opacity-60'
                }`}
              >
                <div className="text-3xl mb-2">{t.badge.split(' ')[0]}</div>
                <div className="text-[10px] text-text-dim uppercase tracking-wider font-bold mb-1">
                  DAY {t.day} UNLOCK
                </div>
                <div className="font-stencil text-base text-white uppercase mb-2">
                  {t.name}
                </div>
                <p className="text-xs text-text-muted leading-relaxed mb-4">
                  {t.desc}
                </p>

                {myEnlistment ? (
                  isUnlocked ? (
                    <span className="inline-flex items-center gap-1 text-[11px] text-green-300 font-bold bg-green-950/70 border border-green-500/60 px-2 py-0.5 rounded uppercase">
                      <CheckCircle className="w-3.5 h-3.5" />
                      Awarded (Day {t.day}+)
                    </span>
                  ) : (
                    <span className="text-[11px] text-text-dim border border-military-border px-2 py-0.5 rounded uppercase">
                      Requires Day {t.day}
                    </span>
                  )
                ) : (
                  <span className="text-[11px] text-text-dim border border-military-border px-2 py-0.5 rounded uppercase">
                    Day {t.day} Milestone
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
