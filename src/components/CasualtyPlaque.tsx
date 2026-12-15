import React, { useState } from 'react';
import { Flag, Trash2, Edit2, EyeOff } from 'lucide-react';
import { Casualty } from '../types/database';
import { useAuth } from '../context/AuthContext';
import { useCampaign } from '../context/CampaignContext';
import { soundFX } from '../lib/soundFX';

interface CasualtyPlaqueProps {
  casualty: Casualty;
  onEdit: (casualty: Casualty) => void;
  onReport: (casualtyId: string) => void;
}

export const CasualtyPlaque: React.FC<CasualtyPlaqueProps> = ({
  casualty,
  onEdit,
  onReport,
}) => {
  const { user, isAdmin } = useAuth();
  const { userSaluteIds, toggleSalute, deleteCasualty, moderateCasualty, deleteCasualtyByAdmin } = useCampaign();
  const [salutePop, setSalutePop] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isAuthor = user?.id === casualty.user_id;
  const hasSaluted = userSaluteIds.has(casualty.id);

  const handleSalute = async () => {
    soundFX.playSalute();
    setSalutePop(true);
    setTimeout(() => setSalutePop(false), 800);
    await toggleSalute(casualty.id);
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this casualty memorial plaque?')) return;
    setIsDeleting(true);
    if (isAdmin && !isAuthor) {
      await deleteCasualtyByAdmin(casualty.id);
    } else {
      await deleteCasualty(casualty.id);
    }
    setIsDeleting(false);
  };

  const formattedDate = new Date(casualty.reported_at).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      className={`memorial-plaque border-2 rounded p-5 relative font-tech transition-all duration-300 hover:-translate-y-1 ${
        casualty.is_hidden
          ? 'border-yellow-600/50 opacity-60 bg-yellow-950/20'
          : 'border-military-border hover:border-military-metal'
      }`}
    >
      {/* Red Hazard Border on Left */}
      <div className="absolute top-0 bottom-0 left-0 w-1 bg-hazard-red rounded-l" />

      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <div className="font-stencil text-base text-white tracking-wide uppercase">
            {casualty.profile?.callsign || 'Fallen Comrade'}
          </div>
          <div className="text-[11px] text-text-dim">
            RECORDED AT {formattedDate} HRS
          </div>
        </div>

        <div className="bg-red-950/50 border border-hazard-red/70 text-red-300 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider whitespace-nowrap">
          FELL ON DAY {casualty.day_fallen}
        </div>
      </div>

      {/* Reason Badge */}
      <div className="mb-3">
        <span className="inline-block bg-gold-accent/15 border border-gold-accent/30 text-gold-bright text-xs px-2 py-0.5 rounded font-heading font-semibold">
          ⚠️ {casualty.reason}
        </span>
      </div>

      {/* Incident Quote */}
      {casualty.notes && (
        <div className="italic text-xs text-text-muted border-l-2 border-military-metal pl-2.5 py-0.5 mb-4 leading-relaxed">
          "{casualty.notes}"
        </div>
      )}

      {/* Admin Notice if Hidden */}
      {casualty.is_hidden && (
        <div className="text-[11px] text-hazard-yellow bg-hazard-yellow/10 border border-hazard-yellow/40 rounded p-1.5 mb-3 flex items-center gap-1.5">
          <EyeOff className="w-3.5 h-3.5" />
          <span>[HIDDEN BY MODERATOR] Visible to administrators only.</span>
        </div>
      )}

      {/* Footer & Actions */}
      <div className="pt-3 border-t border-military-border/50 flex items-center justify-between text-xs">
        {/* Salute Button */}
        <button
          onClick={handleSalute}
          className={`relative px-3 py-1.5 rounded border text-xs font-bold font-tech flex items-center gap-1.5 transition-all ${
            hasSaluted
              ? 'bg-gold-accent/25 border-gold-bright text-gold-bright shadow-gold'
              : 'bg-bg-surface border-military-metal text-text-main hover:border-gold-accent hover:text-gold-bright'
          }`}
          title="Press [F] to pay respects"
        >
          <span>🫡</span>
          <span>Salute [F]</span>
          <span className="bg-black/40 px-1.5 py-0.2 rounded text-[11px]">
            {casualty.salute_count}
          </span>

          {salutePop && (
            <span className="absolute -top-6 right-2 text-gold-bright font-bold text-sm pointer-events-none animate-bounce">
              🫡 +1
            </span>
          )}
        </button>

        {/* Edit / Delete / Report Actions */}
        <div className="flex items-center gap-1.5 text-text-dim">
          {isAuthor && (
            <>
              <button
                onClick={() => onEdit(casualty)}
                className="p-1.5 rounded hover:text-gold-bright hover:bg-bg-surface transition-colors"
                title="Edit Report"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="p-1.5 rounded hover:text-hazard-red hover:bg-bg-surface transition-colors"
                title="Delete Report"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          {!isAuthor && (
            <button
              onClick={() => onReport(casualty.id)}
              className="p-1.5 rounded hover:text-hazard-yellow hover:bg-bg-surface transition-colors"
              title="Report Inappropriate Memorial"
            >
              <Flag className="w-3.5 h-3.5" />
            </button>
          )}

          {isAdmin && !isAuthor && (
            <div className="flex items-center gap-1 ml-2 border-l border-military-border pl-2">
              <button
                onClick={() => moderateCasualty(casualty.id, !casualty.is_hidden)}
                className="p-1 text-hazard-yellow hover:text-white"
                title={casualty.is_hidden ? 'Unhide Plaque' : 'Hide Plaque'}
              >
                <EyeOff className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleDelete}
                className="p-1 text-hazard-red hover:text-white"
                title="Admin Delete Plaque"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
