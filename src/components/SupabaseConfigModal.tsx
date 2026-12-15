import React, { useState } from 'react';
import { X, KeyRound, Database, CheckCircle, ExternalLink } from 'lucide-react';
import { supabaseUrl, supabaseAnonKey, isSupabaseConfigured, updateSupabaseCredentials, clearSupabaseCredentials } from '../lib/supabase';

interface SupabaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({ isOpen, onClose }) => {
  const [url, setUrl] = useState(supabaseUrl);
  const [anonKey, setAnonKey] = useState(supabaseAnonKey);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (url && anonKey) {
      updateSupabaseCredentials(url, anonKey);
    }
  };

  const handleClear = () => {
    clearSupabaseCredentials();
  };

  const configured = isSupabaseConfigured();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in font-tech">
      <div className="w-full max-w-lg bg-bg-card border-2 border-military-metal rounded-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-[#141a13] px-6 py-4 border-b-2 border-military-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-gold-accent" />
            <h3 className="font-stencil text-base tracking-wider text-white uppercase">
              Supabase Backend Connection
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
        <div className="p-6 space-y-4">
          <div className={`p-3 rounded border text-xs flex items-start gap-2.5 ${
            configured
              ? 'bg-green-950/40 border-green-600 text-green-300'
              : 'bg-hazard-yellow/20 border-hazard-yellow text-amber-200'
          }`}>
            {configured ? (
              <>
                <CheckCircle className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                <div>
                  <strong>Backend Connected:</strong> Real authentication and database are active! All server-side phase checks and atomic sequence rules are enforced by PostgreSQL.
                </div>
              </>
            ) : (
              <>
                <KeyRound className="w-4 h-4 text-hazard-yellow shrink-0 mt-0.5" />
                <div>
                  <strong>Credentials Needed:</strong> Connect your Supabase project to enable real authentication, database storage, and atomic sequential service numbers (`NNN-0001`).
                </div>
              </>
            )}
          </div>

          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-text-main mb-1">
                Project URL (VITE_SUPABASE_URL):
              </label>
              <input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://xyzcompany.supabase.co"
                className="w-full bg-bg-dark border border-military-metal rounded px-3 py-2 text-white font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-text-main mb-1">
                Project Anon Key (VITE_SUPABASE_ANON_KEY):
              </label>
              <input
                type="text"
                required
                value={anonKey}
                onChange={(e) => setAnonKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                className="w-full bg-bg-dark border border-military-metal rounded px-3 py-2 text-white font-mono"
              />
            </div>

            <p className="text-[11px] text-text-dim">
              Found in your Supabase Dashboard: <strong>Project Settings -&gt; API</strong> under Project URL and <code>anon</code>/<code>public</code> key.
              You can also define these in your <code>.env</code> file.
            </p>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 py-2 px-3 bg-gradient-to-r from-gold-accent to-gold-muted text-black font-heading font-bold uppercase rounded shadow-gold hover:brightness-110"
              >
                Save & Connect
              </button>

              {configured && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="py-2 px-3 bg-bg-surface hover:bg-red-950/50 text-red-300 border border-military-metal rounded text-xs"
                >
                  Clear
                </button>
              )}
            </div>
          </form>

          <div className="pt-3 border-t border-military-border/60 text-center">
            <a
              href="https://supabase.com"
              target="_blank"
              rel="noreferrer"
              className="text-gold-accent hover:underline inline-flex items-center gap-1 text-xs"
            >
              Open Supabase Dashboard <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

