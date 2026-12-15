import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { CampaignProvider, useCampaign } from './context/CampaignContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CountdownBanner } from './components/CountdownBanner';
import { SitRepCounters } from './components/SitRepCounters';
import { EnlistmentStation } from './components/EnlistmentStation';
import { WallOfCasualties } from './components/WallOfCasualties';
import { Leaderboard } from './components/Leaderboard';
import { HallOfHonor } from './components/HallOfHonor';
import { FinalRoll } from './components/FinalRoll';
import { Footer } from './components/Footer';
import { MobileDock } from './components/MobileDock';
import { AuthModal } from './components/AuthModal';
import { ReportCasualtyModal } from './components/ReportCasualtyModal';
import { PrivacyModal } from './components/PrivacyModal';
import { DeleteAccountModal } from './components/DeleteAccountModal';
import { SupabaseConfigModal } from './components/SupabaseConfigModal';
import { AdminPanel } from './components/AdminPanel';
import { ReportPostModal } from './components/ReportPostModal';
import { FallingFlagOverlay } from './components/FallingFlagOverlay';
import { Casualty } from './types/database';

const MainLayout: React.FC = () => {
  const { phase } = useCampaign();

  // Modals state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup');
  const [casualtyModalOpen, setCasualtyModalOpen] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [deleteAccountModalOpen, setDeleteAccountModalOpen] = useState(false);
  const [configModalOpen, setConfigModalOpen] = useState(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);
  const [reportPostId, setReportPostId] = useState<string | null>(null);

  // Casualty event for falling flag banner
  const [fallingFlagEvent, setFallingFlagEvent] = useState<{
    soldierName: string;
    day: number;
    reason: string;
  } | null>(null);

  const handleOpenAuth = (mode: 'signin' | 'signup' = 'signup') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleEditCasualty = (_casualty: Casualty) => {
    setCasualtyModalOpen(true);
  };

  const handleCasualtyReported = (soldierName: string, day: number, reason: string) => {
    setFallingFlagEvent({ soldierName, day, reason });
  };

  return (
    <div className="flex flex-col min-h-screen pb-20 lg:pb-0">
      {/* Navigation Header */}
      <Navbar
        onOpenAuth={handleOpenAuth}
        onOpenAdmin={() => setAdminPanelOpen(true)}
        onOpenConfig={() => setConfigModalOpen(true)}
        onOpenPrivacy={() => setPrivacyModalOpen(true)}
        onOpenDeleteAccount={() => setDeleteAccountModalOpen(true)}
      />

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 w-full flex-grow">
        <HeroSection
          onOpenCasualtyModal={() => setCasualtyModalOpen(true)}
          onOpenAuth={() => handleOpenAuth('signup')}
        />

        <CountdownBanner />

        <SitRepCounters />

        <EnlistmentStation
          onOpenAuth={() => handleOpenAuth('signup')}
          onOpenCasualtyModal={() => setCasualtyModalOpen(true)}
        />

        {phase === 'FINAL_ROLL' && <FinalRoll />}

        <WallOfCasualties
          onOpenCasualtyModal={() => setCasualtyModalOpen(true)}
          onEditCasualty={handleEditCasualty}
          onReportCasualty={(id) => setReportPostId(id)}
        />

        <Leaderboard />

        <HallOfHonor />
      </main>

      {/* Footer */}
      <Footer onOpenPrivacy={() => setPrivacyModalOpen(true)} />

      {/* Mobile Bottom Dock */}
      <MobileDock
        onOpenCasualtyModal={() => setCasualtyModalOpen(true)}
      />

      {/* Modals & Overlays */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authMode}
        onOpenPrivacy={() => {
          setAuthModalOpen(false);
          setPrivacyModalOpen(true);
        }}
      />

      <ReportCasualtyModal
        isOpen={casualtyModalOpen}
        onClose={() => setCasualtyModalOpen(false)}
        onCasualtyReported={handleCasualtyReported}
      />

      <PrivacyModal
        isOpen={privacyModalOpen}
        onClose={() => setPrivacyModalOpen(false)}
        onOpenDeleteAccount={() => setDeleteAccountModalOpen(true)}
      />

      <DeleteAccountModal
        isOpen={deleteAccountModalOpen}
        onClose={() => setDeleteAccountModalOpen(false)}
      />

      <SupabaseConfigModal
        isOpen={configModalOpen}
        onClose={() => setConfigModalOpen(false)}
      />

      <AdminPanel
        isOpen={adminPanelOpen}
        onClose={() => setAdminPanelOpen(false)}
      />

      <ReportPostModal
        casualtyId={reportPostId}
        onClose={() => setReportPostId(null)}
      />

      <FallingFlagOverlay
        casualtyEvent={fallingFlagEvent}
        onClear={() => setFallingFlagEvent(null)}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <CampaignProvider>
        <MainLayout />
      </CampaignProvider>
    </AuthProvider>
  );
};

export default App;
