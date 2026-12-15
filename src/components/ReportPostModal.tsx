import React, { useState } from 'react';
import { X, Flag, AlertCircle } from 'lucide-react';
import { useCampaign } from '../context/CampaignContext';

interface ReportPostModalProps {
  casualtyId: string | null;
  onClose: () => void;
}

export const ReportPostModal: React.FC<ReportPostModalProps> = ({ casualtyId, onClose }) => {
  const { reportInappropriatePost } = useCampaign();
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!casualtyId) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;

    setLoading(true);
    setErrorMsg(null);

    const { error } = await reportInappropriatePost(casualtyId, reason);
    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
    } else {
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in font-tech">
      <div className="w-full max-w-md bg-bg-card border-2 border-hazard-yellow rounded-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-[#1a170d] px-6 py-4 border-b-2 border-hazard-yellow flex items-center justify-between">
          <div className="flex items-center gap-2 text-hazard-yellow">
            <Flag className="w-5 h-5" />
            <h3 className="font-stencil text-base tracking-wider text-white uppercase">
              Flag Memorial for Review
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-white p-1 rounded hover:bg-bg-surface transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {success ? (
            <div className="p-4 bg-green-950/60 border border-green-500 rounded text-center text-green-300 text-xs">
              Report submitted to High Command. Thank you for maintaining discipline.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-xs text-text-muted leading-relaxed">
                If this memorial contains explicit language, harassment, or violates the PG-13 community rules, report it below for moderator action.
              </p>

              {errorMsg && (
                <div className="p-2.5 bg-red-950/60 border border-hazard-red text-red-200 text-xs rounded flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-hazard-red shrink-0" />
                  <div>{errorMsg}</div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-text-main mb-1">
                  Reason for flag *
                </label>
                <textarea
                  required
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Inappropriate language, explicit imagery reference, harassment..."
                  className="w-full bg-bg-dark border border-military-metal rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-hazard-yellow"
                />
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2 px-3 bg-bg-surface hover:bg-military-border text-white text-xs font-heading font-bold uppercase rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2 px-3 bg-hazard-yellow hover:bg-amber-500 text-black text-xs font-heading font-bold uppercase rounded flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {loading ? 'Submitting...' : 'Submit Report'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

