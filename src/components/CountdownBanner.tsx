import React, { useState, useEffect } from 'react';
import { Clock, ShieldAlert, CheckCircle2, Lock } from 'lucide-react';
import { useCampaign } from '../context/CampaignContext';

export const CountdownBanner: React.FC = () => {
  const { phase, config } = useCampaign();
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number }>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    if (phase !== 'PRE_ENLISTMENT' || !config) return;

    const calculateTimeLeft = () => {
      // Calculate target time for enlistment start (October 1 00:00:00) in config timezone
      const startEnlistDate = config.enlistment_start_date || '2026-10-01';
      const targetStr = `${startEnlistDate}T00:00:00`;
      const targetDate = new Date(targetStr).getTime();
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [phase, config]);

  if (phase === 'PRE_ENLISTMENT') {
    return (
      <div className="mb-8 p-4 bg-bg-card border-2 border-military-border rounded-lg shadow-metal font-tech">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-military-olive/20 border border-military-metal flex items-center justify-center text-gold-accent shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="font-heading font-bold text-sm text-gold-bright uppercase tracking-wider">
                Phase 1: Pre-Enlistment Deployment
              </div>
              <div className="text-xs text-text-muted">
                Registration is open. Enlisting opens October 1–31 (Server Time: {config?.timezone}).
              </div>
            </div>
          </div>

          {/* Countdown Blocks */}
          <div className="flex items-center gap-2 text-center">
            <div className="px-3 py-1.5 bg-bg-dark border border-military-border rounded">
              <div className="font-stencil text-lg text-white leading-none">{timeLeft.days}</div>
              <div className="text-[9px] text-text-dim uppercase">Days</div>
            </div>
            <span className="text-gold-accent font-bold">:</span>
            <div className="px-3 py-1.5 bg-bg-dark border border-military-border rounded">
              <div className="font-stencil text-lg text-white leading-none">{timeLeft.hours}</div>
              <div className="text-[9px] text-text-dim uppercase">Hours</div>
            </div>
            <span className="text-gold-accent font-bold">:</span>
            <div className="px-3 py-1.5 bg-bg-dark border border-military-border rounded">
              <div className="font-stencil text-lg text-white leading-none">{timeLeft.minutes}</div>
              <div className="text-[9px] text-text-dim uppercase">Mins</div>
            </div>
            <span className="text-gold-accent font-bold">:</span>
            <div className="px-3 py-1.5 bg-bg-dark border border-military-border rounded">
              <div className="font-stencil text-lg text-gold-bright leading-none">{timeLeft.seconds}</div>
              <div className="text-[9px] text-text-dim uppercase">Secs</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'ENLISTMENT_DAY') {
    return (
      <div className={`mb-8 p-4 rounded-lg border-2 shadow-metal font-tech ${
        config?.enlistment_open
          ? 'bg-green-950/40 border-green-500 text-green-200'
          : 'bg-hazard-yellow/20 border-hazard-yellow text-amber-200'
      }`}>
        <div className="flex items-center gap-3">
          {config?.enlistment_open ? (
            <CheckCircle2 className="w-6 h-6 text-green-400 shrink-0" />
          ) : (
            <ShieldAlert className="w-6 h-6 text-hazard-yellow shrink-0" />
          )}
          <div>
            <div className="font-heading font-bold text-sm tracking-wider uppercase text-white">
              {config?.enlistment_open ? 'Enlistment Gates Are Open!' : 'October Enlistment Window — Awaiting Command Switch'}
            </div>
            <div className="text-xs">
              {config?.enlistment_open
                ? 'Enlistment is open October 1–31! Tap "Enlist" below to mint your sequential service number before November 1!'
                : 'The October enlistment window has arrived, but the admin switch is currently OFF. Please wait for the commander to open the gates.'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'CHALLENGE_ACTIVE') {
    return (
      <div className="mb-8 p-3 bg-red-950/30 border border-hazard-red/60 rounded-lg shadow-metal font-tech flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 text-red-200">
          <Lock className="w-4 h-4 text-hazard-red" />
          <span>
            <strong>Enlistment Locked:</strong> November campaign is in progress. Only enlisted troops may declare casualties.
          </span>
        </div>
        <span className="hidden sm:inline font-bold text-gold-accent">Nov 1 – Nov 30</span>
      </div>
    );
  }

  return null;
};

