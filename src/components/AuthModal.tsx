import React, { useState } from 'react';
import { X, Shield, Lock, Mail, User, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { soundFX } from '../lib/soundFX';
import { sanitizeText } from '../lib/profanity';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup';
  onOpenPrivacy: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'signup',
  onOpenPrivacy,
}) => {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [callsign, setCallsign] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      if (mode === 'signup') {
        const cleanCallsign = sanitizeText(callsign);
        if (cleanCallsign.length < 3 || cleanCallsign.length > 24) {
          setErrorMsg('Callsign must be between 3 and 24 characters.');
          setLoading(false);
          return;
        }

        const { error } = await signUp(cleanCallsign, email, password);
        if (error) {
          setErrorMsg(error.message);
        } else {
          soundFX.playFanfare();
          onClose();
        }
      } else {
        const { error } = await signIn(email, password);
        if (error) {
          setErrorMsg(error.message);
        } else {
          soundFX.playClink();
          onClose();
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-bg-card border-2 border-military-metal rounded-lg shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="bg-[#141a13] px-6 py-4 border-b-2 border-military-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-gold-accent" />
            <h3 className="font-stencil text-base tracking-wider text-white uppercase">
              {mode === 'signup' ? 'Soldier Registration' : 'Troop Check-In'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-white p-1 rounded hover:bg-bg-surface transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {errorMsg && (
            <div className="mb-4 p-3 bg-red-950/50 border border-hazard-red rounded flex items-start gap-2.5 text-xs text-red-200 font-tech">
              <AlertCircle className="w-4 h-4 text-hazard-red shrink-0 mt-0.5" />
              <div>{errorMsg}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-heading font-bold uppercase tracking-wider text-text-main mb-1">
                  Public Callsign / Nickname *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim" />
                  <input
                    type="text"
                    required
                    value={callsign}
                    onChange={(e) => setCallsign(e.target.value)}
                    maxLength={24}
                    placeholder="e.g. IronGlance, ColdShower42"
                    className="w-full bg-bg-dark border border-military-metal rounded pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-gold-accent font-tech"
                  />
                </div>
                <p className="mt-1 text-[11px] text-text-dim font-tech">
                  This callsign will appear on your Dog Tag and memorial plaques. Real names are never shown.
                </p>
              </div>
            )}

            <div>
              <label className="block text-xs font-heading font-bold uppercase tracking-wider text-text-main mb-1">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="soldier@defense.nnn"
                  className="w-full bg-bg-dark border border-military-metal rounded pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-gold-accent font-tech"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-heading font-bold uppercase tracking-wider text-text-main mb-1">
                Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  minLength={6}
                  className="w-full bg-bg-dark border border-military-metal rounded pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-gold-accent font-tech"
                />
              </div>
            </div>

            {mode === 'signup' && (
              <p className="text-[11px] text-text-dim font-tech leading-relaxed">
                By registering, you agree to the comedic rules of engagement. Learn what is stored in our{' '}
                <button
                  type="button"
                  onClick={onOpenPrivacy}
                  className="text-gold-accent hover:underline inline"
                >
                  Privacy Note
                </button>.
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-gold-accent to-gold-muted text-black font-heading font-bold text-sm tracking-wider uppercase rounded shadow-gold hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {loading ? 'Processing Orders...' : mode === 'signup' ? 'Complete Registration' : 'Enter Defense Command'}
            </button>
          </form>

          {/* Switch Mode */}
          <div className="mt-5 pt-4 border-t border-military-border/60 text-center font-tech text-xs text-text-muted">
            {mode === 'signup' ? (
              <span>
                Already enlisted?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setMode('signin');
                  }}
                  className="text-gold-bright font-bold hover:underline"
                >
                  Sign In here
                </button>
              </span>
            ) : (
              <span>
                New recruit?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setMode('signup');
                  }}
                  className="text-gold-bright font-bold hover:underline"
                >
                  Register Callsign
                </button>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

