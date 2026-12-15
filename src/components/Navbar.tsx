import React, { useState } from 'react';
import { Volume2, VolumeX, LogOut, ShieldAlert, KeyRound, Menu, X, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCampaign } from '../context/CampaignContext';
import { soundFX } from '../lib/soundFX';
import { isSupabaseConfigured } from '../lib/supabase';

interface NavbarProps {
  onOpenAuth: (mode?: 'signin' | 'signup') => void;
  onOpenAdmin: () => void;
  onOpenConfig: () => void;
  onOpenPrivacy: () => void;
  onOpenDeleteAccount: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenAuth,
  onOpenAdmin,
  onOpenConfig,
  onOpenDeleteAccount,
}) => {
  const { user, profile, isAdmin, signOut } = useAuth();
  const { phase, config } = useCampaign();
  const [audioActive, setAudioActive] = useState<boolean>(soundFX.enabled);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState<boolean>(false);

  const toggleAudio = () => {
    const newState = soundFX.toggle();
    setAudioActive(newState);
  };

  const getPhaseBadge = () => {
    switch (phase) {
      case 'PRE_ENLISTMENT':
        return {
          label: 'PRE-ENLISTMENT COUNTDOWN',
          color: 'bg-military-olive/30 text-gold-accent border-military-metal',
        };
      case 'ENLISTMENT_DAY':
        return {
          label: config?.enlistment_open ? 'ENLISTMENT DAY // ACTIVE' : 'ENLISTMENT DAY // GATES CLOSED',
          color: config?.enlistment_open ? 'bg-green-950/60 text-green-400 border-green-500 animate-pulse' : 'bg-hazard-yellow/20 text-hazard-yellow border-hazard-yellow',
        };
      case 'CHALLENGE_ACTIVE':
        return {
          label: 'DEFCON 2 // CAMPAIGN ACTIVE',
          color: 'bg-red-950/40 text-hazard-red border-hazard-red',
        };
      case 'FINAL_ROLL':
        return {
          label: 'FINAL ROLL // MEMORIAL MODE',
          color: 'bg-gold-accent/20 text-gold-bright border-gold-accent',
        };
    }
  };

  const phaseBadge = getPhaseBadge();

  return (
    <header className="sticky top-0 z-50 bg-[#121711]/95 backdrop-blur-md border-b-2 border-military-border shadow-lg">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Brand & Badge */}
        <div className="flex items-center gap-3">
          <a href="#" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 bg-gradient-to-br from-gold-accent to-[#735914] flex items-center justify-center font-stencil text-black font-bold text-lg rounded shadow-gold border border-gold-bright transition-transform group-hover:scale-105">
              NNN
            </div>
            <div>
              <div className="font-stencil text-base tracking-wider text-gold-bright uppercase leading-none">
                Defense Command
              </div>
              <div className="font-tech text-[10px] text-text-muted tracking-widest text-[#95a391] uppercase">
                Operation Autumn Fortitude
              </div>
            </div>
          </a>

          {/* Phase Badge */}
          <div className={`hidden md:inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-tech font-bold border tracking-wider uppercase ${phaseBadge.color}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5"></span>
            {phaseBadge.label}
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 font-heading font-semibold text-xs uppercase tracking-wider text-[#95a391]">
          <a href="#sitrep" className="px-3 py-1.5 rounded hover:text-gold-bright hover:bg-bg-surface transition-colors">
            SitRep
          </a>
          <a href="#enlist" className="px-3 py-1.5 rounded hover:text-gold-bright hover:bg-bg-surface transition-colors">
            Enlist
          </a>
          <a href="#wall" className="px-3 py-1.5 rounded hover:text-gold-bright hover:bg-bg-surface transition-colors">
            Memorial Wall
          </a>
          <a href="#leaderboard" className="px-3 py-1.5 rounded hover:text-gold-bright hover:bg-bg-surface transition-colors">
            Leaderboard
          </a>
          <a href="#honor" className="px-3 py-1.5 rounded hover:text-gold-bright hover:bg-bg-surface transition-colors">
            Hall of Honor
          </a>
          {isAdmin && (
            <button
              onClick={onOpenAdmin}
              className="px-3 py-1.5 rounded bg-hazard-yellow/20 text-hazard-yellow border border-hazard-yellow/50 hover:bg-hazard-yellow/30 flex items-center gap-1"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Admin
            </button>
          )}
        </nav>

        {/* Controls & Auth State */}
        <div className="flex items-center gap-2">
          {/* Supabase backend status pill */}
          {!isSupabaseConfigured() && (
            <button
              onClick={onOpenConfig}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 text-xs font-tech font-bold bg-hazard-yellow/20 text-hazard-yellow border border-hazard-yellow rounded hover:bg-hazard-yellow/30 animate-pulse"
              title="Configure Supabase Credentials"
            >
              <KeyRound className="w-3 h-3" />
              <span>Connect DB</span>
            </button>
          )}

          {/* Audio toggle button */}
          <button
            onClick={toggleAudio}
            className={`p-2 rounded border text-xs font-tech flex items-center gap-1 transition-colors ${
              audioActive
                ? 'border-gold-accent text-gold-bright bg-bg-surface'
                : 'border-military-border text-text-muted hover:border-military-metal'
            }`}
            title={audioActive ? 'Mute Military Audio' : 'Unmute Military Audio'}
            aria-label="Toggle Audio"
          >
            {audioActive ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* User Profile / Auth buttons */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 bg-bg-card border border-military-metal rounded hover:border-gold-accent transition-colors"
              >
                <div className="w-6 h-6 rounded bg-military-olive flex items-center justify-center text-xs font-bold font-stencil text-white">
                  {profile?.callsign?.charAt(0).toUpperCase() || 'S'}
                </div>
                <div className="text-left font-tech">
                  <div className="text-xs font-bold text-white flex items-center gap-1">
                    {profile?.callsign || 'Soldier'}
                    {isAdmin && (
                      <span className="text-[9px] bg-gold-accent/20 text-gold-bright border border-gold-accent/50 px-1 rounded uppercase">
                        Cmdr
                      </span>
                    )}
                  </div>
                </div>
              </button>

              {/* User Dropdown */}
              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-bg-card border border-military-border rounded shadow-2xl py-2 z-50 font-tech">
                  <div className="px-3 py-2 border-b border-military-border text-xs text-text-muted">
                    Signed in as <strong className="text-white block">{profile?.callsign}</strong>
                    <span className="text-[10px] text-text-dim block">{user.email}</span>
                  </div>

                  {isAdmin && (
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        onOpenAdmin();
                      }}
                      className="w-full px-3 py-2 text-left text-xs text-hazard-yellow hover:bg-bg-surface flex items-center gap-2"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      Command Admin Panel
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      onOpenDeleteAccount();
                    }}
                    className="w-full px-3 py-2 text-left text-xs text-red-400 hover:bg-bg-surface flex items-center gap-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Account & Data
                  </button>

                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      signOut();
                    }}
                    className="w-full px-3 py-2 text-left text-xs text-text-muted hover:text-white hover:bg-bg-surface flex items-center gap-2 border-t border-military-border mt-1"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onOpenAuth('signin')}
                className="px-3 py-1.5 text-xs font-heading font-bold uppercase rounded border border-military-metal text-[#e2e8e0] hover:border-gold-accent hover:text-gold-bright transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => onOpenAuth('signup')}
                className="px-3 py-1.5 text-xs font-heading font-bold uppercase rounded bg-gradient-to-r from-gold-accent to-gold-muted text-black shadow-gold hover:brightness-110 transition-transform active:scale-95"
              >
                Register
              </button>
            </div>
          )}

          {/* Mobile menu hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-text-muted hover:text-white"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-bg-card border-t border-military-border px-4 py-3 space-y-2 font-heading uppercase text-xs">
          <div className={`p-2 rounded text-[11px] font-tech text-center border ${phaseBadge.color}`}>
            {phaseBadge.label}
          </div>
          <a
            href="#sitrep"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-text-muted hover:text-gold-bright"
          >
            Tactical SitRep
          </a>
          <a
            href="#enlist"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-text-muted hover:text-gold-bright"
          >
            Enlistment Station
          </a>
          <a
            href="#wall"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-text-muted hover:text-gold-bright"
          >
            Memorial Wall
          </a>
          <a
            href="#leaderboard"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-text-muted hover:text-gold-bright"
          >
            Leaderboard
          </a>
          <a
            href="#honor"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-text-muted hover:text-gold-bright"
          >
            Hall of Honor
          </a>
          {isAdmin && (
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="w-full py-2 text-left text-hazard-yellow flex items-center gap-2"
            >
              <ShieldAlert className="w-4 h-4" />
              Command Admin Panel
            </button>
          )}
        </div>
      )}
    </header>
  );
};
