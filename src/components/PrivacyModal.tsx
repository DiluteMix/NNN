import React from 'react';
import { X, ShieldCheck, Lock, Database, Trash2 } from 'lucide-react';

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenDeleteAccount: () => void;
}

export const PrivacyModal: React.FC<PrivacyModalProps> = ({
  isOpen,
  onClose,
  onOpenDeleteAccount,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg bg-bg-card border-2 border-military-metal rounded-lg shadow-2xl overflow-hidden font-tech">
        {/* Header */}
        <div className="bg-[#141a13] px-6 py-4 border-b-2 border-military-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-gold-accent" />
            <h3 className="font-stencil text-base tracking-wider text-white uppercase">
              Privacy & Data Architecture Note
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
        <div className="p-6 space-y-4 text-xs text-text-muted max-h-[75vh] overflow-y-auto">
          <div className="p-3 bg-bg-surface border border-military-border rounded text-[#e2e8e0]">
            <strong className="text-gold-bright block mb-1">TL;DR:</strong>
            We do not sell data, track browsing activity, or share information with third parties.
            Your public callsign is the only piece of information shown to other users.
          </div>

          <div>
            <h4 className="font-heading font-bold text-white text-sm uppercase mb-1 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-military-oliveLight" />
              1. What We Store
            </h4>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Email address & password hash:</strong> Used solely by Supabase Auth to authenticate your login sessions.</li>
              <li><strong>Public callsign:</strong> Displayed on your Dog Tag, the Wall of Casualties, and leaderboard.</li>
              <li><strong>Gameplay actions:</strong> Your single enlistment record, optional casualty submission, and [F] salutes.</li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-bold text-white text-sm uppercase mb-1 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-military-oliveLight" />
              2. What We Never Store or Expose
            </h4>
            <ul className="list-disc pl-5 space-y-1">
              <li>Real names, physical addresses, or phone numbers.</li>
              <li>Browsing telemetry or tracking cookies.</li>
              <li>No external advertising pixels.</li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-bold text-white text-sm uppercase mb-1 flex items-center gap-1.5">
              <Trash2 className="w-4 h-4 text-hazard-red" />
              3. Right to Complete Deletion
            </h4>
            <p className="leading-relaxed">
              In accordance with our honor code and privacy standards, you can click "Delete my account and data" at any time.
              This executes a server-side cascade purge that removes your user record, callsign, dog tag, casualty plaque, and salutes permanently from the database.
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={() => {
                onClose();
                onOpenDeleteAccount();
              }}
              className="text-hazard-red hover:underline flex items-center gap-1 font-bold"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Go to Account & Data Deletion
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-[#141a13] px-6 py-3 border-t border-military-border flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-bg-surface hover:bg-military-border text-white text-xs font-heading uppercase rounded"
          >
            Understood, Soldier
          </button>
        </div>
      </div>
    </div>
  );
};

