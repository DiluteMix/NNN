import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { useCampaign } from '../context/CampaignContext';
import { CasualtyPlaque } from './CasualtyPlaque';
import { Casualty } from '../types/database';

interface WallOfCasualtiesProps {
  onOpenCasualtyModal: () => void;
  onEditCasualty: (casualty: Casualty) => void;
  onReportCasualty: (casualtyId: string) => void;
}

export const WallOfCasualties: React.FC<WallOfCasualtiesProps> = ({
  onOpenCasualtyModal,
  onEditCasualty,
  onReportCasualty,
}) => {
  const { casualties, myEnlistment, myCasualty, phase } = useCampaign();
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState<string>('');

  // Keyboard shortcut: Pressing 'F' salutes the first plaque
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }
      if (e.key === 'f' || e.key === 'F') {
        const firstSaluteBtn = document.querySelector('[title="Press [F] to pay respects"]') as HTMLButtonElement;
        if (firstSaluteBtn) {
          firstSaluteBtn.click();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filteredCasualties = casualties.filter((c) => {
    const matchesFilter = filter === 'all' || c.reason === filter;
    const matchesSearch =
      !search ||
      c.profile?.callsign?.toLowerCase().includes(search.toLowerCase()) ||
      c.reason.toLowerCase().includes(search.toLowerCase()) ||
      (c.notes && c.notes.toLowerCase().includes(search.toLowerCase()));

    return matchesFilter && matchesSearch;
  });

  return (
    <section id="wall" className="mb-14 scroll-mt-20">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-military-border pb-3 mb-6 gap-3">
        <h2 className="font-stencil text-2xl text-gold-bright tracking-wider uppercase flex items-center gap-2.5">
          <span>🥀</span> 2. Wall of Casualties
        </h2>

        {phase === 'CHALLENGE_ACTIVE' && myEnlistment && !myCasualty && (
          <button
            onClick={onOpenCasualtyModal}
            className="py-1.5 px-4 bg-hazard-red hover:bg-red-700 text-white font-heading font-bold text-xs uppercase rounded shadow self-start sm:self-auto"
          >
            Report a Casualty
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 font-tech">
        {/* Filter Pills */}
        <div className="flex flex-wrap gap-1.5 text-xs">
          {['all', 'Algorithm betrayed me', 'Weak moment', 'Peer pressure', 'Bad decision at 2AM', 'Other'].map(
            (r) => (
              <button
                key={r}
                onClick={() => setFilter(r)}
                className={`px-3 py-1.5 rounded border transition-colors ${
                  filter === r
                    ? 'bg-military-olive text-white border-gold-accent font-bold'
                    : 'bg-bg-card border-military-border text-text-muted hover:border-military-metal'
                }`}
              >
                {r === 'all' ? 'All Casualties' : r}
              </button>
            )
          )}
        </div>

        {/* Search */}
        <div className="relative min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search callsign or quote..."
            className="w-full bg-bg-dark border border-military-metal rounded pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-gold-accent"
          />
        </div>
      </div>

      {/* Plaques Grid or Friendly Empty State */}
      {filteredCasualties.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCasualties.map((c) => (
            <CasualtyPlaque
              key={c.id}
              casualty={c}
              onEdit={onEditCasualty}
              onReport={onReportCasualty}
            />
          ))}
        </div>
      ) : (
        /* Friendly Empty State (Zero Seeded/Fake Data) */
        <div className="bg-bg-card border-2 border-dashed border-military-border rounded-lg p-12 text-center font-tech space-y-3">
          <div className="w-14 h-14 rounded-full bg-military-olive/20 border border-military-metal text-green-400 flex items-center justify-center mx-auto text-2xl">
            🛡️
          </div>
          <h3 className="font-heading font-bold text-base text-white uppercase tracking-wider">
            {search || filter !== 'all'
              ? 'No Casualties Found Matching Filters'
              : 'No casualties yet. Stay strong, soldier.'}
          </h3>
          <p className="text-xs text-text-muted max-w-md mx-auto leading-relaxed">
            {search || filter !== 'all'
              ? 'Try adjusting your search criteria or filter pills above.'
              : 'The front lines are holding unbroken. When comrades fall during November, their comedic memorial plaques will appear here for respects [F].'}
          </p>
        </div>
      )}
    </section>
  );
};
