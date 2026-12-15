import React, { useState } from 'react';
import { X, Trash2, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCampaign } from '../context/CampaignContext';
import { soundFX } from '../lib/soundFX';

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({ isOpen, onClose }) => {
  const { profile, deleteAccount } = useAuth();
  const { refreshData } = useCampaign();
  const [confirmCallsign, setConfirmCallsign] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (confirmCallsign.trim() !== profile?.callsign) {
      setErrorMsg(`Please type your exact callsign "${profile?.callsign}" to confirm.`);
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const { error } = await deleteAccount();
      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
      } else {
        soundFX.playClink();
        await refreshData();
        onClose();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error deleting account.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in font-tech">
      <div className="w-full max-w-md bg-bg-card border-2 border-hazard-red rounded-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-red-950/70 px-6 py-4 border-b-2 border-hazard-red flex items-center justify-between">
          <div className="flex items-center gap-2 text-hazard-red">
            <AlertTriangle className="w-5 h-5" />
            <h3 className="font-stencil text-base tracking-wider uppercase text-white">
              Permanent Account Deletion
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
          <p className="text-xs text-text-muted leading-relaxed mb-4">
            This action is <strong className="text-white">permanent and irreversible</strong>.
            Your account will be removed from Supabase Auth, and a cascade purge will delete:
          </p>

          <ul className="list-disc pl-5 text-xs text-text-muted space-y-1 mb-4">
            <li>Your public callsign <strong>({profile?.callsign})</strong></li>
            <li>Your enlistment record and minted Dog Tag</li>
            <li>Any casualty report posted to the Memorial Wall</li>
            <li>All [F] salutes paid to fallen comrades</li>
          </ul>

          {errorMsg && (
            <div className="mb-4 p-2.5 bg-red-950/60 border border-hazard-red text-red-200 text-xs rounded">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleDelete} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-text-main mb-1">
                Type your callsign <strong className="text-gold-bright">"{profile?.callsign}"</strong> to confirm:
              </label>
              <input
                type="text"
                required
                value={confirmCallsign}
                onChange={(e) => setConfirmCallsign(e.target.value)}
                placeholder={profile?.callsign}
                className="w-full bg-bg-dark border border-hazard-red rounded px-3 py-2 text-sm text-white focus:outline-none"
              />
            </div>

            <div className="flex gap-2 pt-2">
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
                className="flex-1 py-2 px-3 bg-hazard-red hover:bg-red-700 text-white text-xs font-heading font-bold uppercase rounded flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                {loading ? 'Purging Data...' : 'Purge All Data'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

