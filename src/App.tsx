
import React, { useState, useEffect } from 'react';
import { Palette } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import Landing from './components/Landing';
import Dashboard from './components/Dashboard';
import DeckView from './components/DeckView';
import StudySession from './components/StudySession';
import { AppView, StudyMode, InteractionMode } from './types';
import type { Deck, Theme, Card } from './types';
import { getDecks } from './services/Storage';
import { Button } from '@/components/ui/stateful-button';
import { CustomCursor } from '@/components/ui/CustomCursor';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.LANDING);
  const [decks, setDecks] = useState<Deck[]>([]);
  const [currentDeck, setCurrentDeck] = useState<Deck | null>(null);
  const [studySessionConfig, setStudySessionConfig] = useState<{ mode: StudyMode; cards: Card[]; interactionMode: InteractionMode; timerLimit: number } | null>(null);
  const [theme, setTheme] = useState<Theme>('tropical');

  // Load decks on mount
  useEffect(() => {
    const fetchDecks = async () => {
      const loadedDecks = await getDecks();
      setDecks(loadedDecks);
    };
    fetchDecks();

    // Set initial class
    document.body.className = `theme-${theme}`;
  }, []);

  // Sync theme to body class
  useEffect(() => {
    document.body.className = `theme-${theme}`;
  }, [theme]);

  const toggleTheme = async () => {
    setTheme((prev: Theme) => prev === 'tropical' ? 'electric' : 'tropical');
  };

  const handleEnterApp = () => {
    setView(AppView.DASHBOARD);
  };

  const handleSelectDeck = (deck: Deck) => {
    setCurrentDeck(deck);
    setView(AppView.DECK_VIEW);
  };

  const handleBackToDashboard = () => {
    setCurrentDeck(null);
    setView(AppView.DASHBOARD);
  };

  const handleUpdateDeck = (updatedDeck: Deck) => {
    const newDecks = decks.map(d => d.id === updatedDeck.id ? updatedDeck : d);
    setDecks(newDecks);
    setCurrentDeck(updatedDeck);
  };

  const handleStartStudy = (mode: StudyMode, count: number, interactionMode: InteractionMode, timerLimit: number) => {
    if (!currentDeck) return;

    // Shuffle and slice cards
    const shuffled = [...currentDeck.cards].sort(() => 0.5 - Math.random());
    const sessionCards = shuffled.slice(0, count);

    setStudySessionConfig({
      mode,
      cards: sessionCards,
      interactionMode,
      timerLimit
    });
    setView(AppView.STUDY_SESSION);
  };

  const handleExitStudy = () => {
    setStudySessionConfig(null);
    setView(AppView.DECK_VIEW);
  };

  const pageVariants = {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 },
    transition: { duration: 0.3 }
  };

  return (
    <div className="min-h-screen text-white font-sans selection:bg-theme-secondary selection:text-slate-900 overflow-x-hidden cursor-none">
      <CustomCursor />

      {/* Theme Switcher Button */}
      <div className="fixed top-6 right-6 z-50">
        <Button
          onClick={toggleTheme}
          className="w-12 h-12 bg-white/10 backdrop-blur-lg border border-white/20 rounded-full flex items-center justify-center text-white hover:bg-white hover:text-slate-900 transition-all shadow-xl hover:rotate-90 cursor-none"
          title={`Switch to ${theme === 'tropical' ? 'Electric' : 'Tropical'} theme`}
        >
          <Palette className="w-5 h-5" />
        </Button>
      </div>

      <AnimatePresence mode="wait">
        {view === AppView.LANDING && (
          <motion.div key="landing" {...pageVariants} className="w-full min-h-screen">
            <Landing onEnter={handleEnterApp} theme={theme} />
          </motion.div>
        )}

        {view === AppView.DASHBOARD && (
          <motion.div key="dashboard" {...pageVariants} className="w-full min-h-screen">
            <Dashboard
              decks={decks}
              setDecks={setDecks}
              onSelectDeck={handleSelectDeck}
              onNavigate={setView}
            />
          </motion.div>
        )}

        {view === AppView.DECK_VIEW && currentDeck && (
          <motion.div key="deck-view" {...pageVariants} className="w-full min-h-screen">
            <DeckView
              deck={currentDeck}
              onBack={handleBackToDashboard}
              onUpdateDeck={handleUpdateDeck}
              onStartStudy={handleStartStudy}
            />
          </motion.div>
        )}

        {view === AppView.STUDY_SESSION && studySessionConfig && (
          <motion.div key="study-session" {...pageVariants} className="w-full min-h-screen">
            <StudySession
              cards={studySessionConfig.cards}
              mode={studySessionConfig.mode}
              interactionMode={studySessionConfig.interactionMode}
              timerLimit={studySessionConfig.timerLimit}
              onExit={handleExitStudy}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
