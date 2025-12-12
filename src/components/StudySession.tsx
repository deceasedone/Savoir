
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, RotateCw, Lightbulb, Clock, Home, ChevronRight, Timer as TimerIcon, SkipForward } from 'lucide-react';
import type { Card, StudyResult } from '../types';
import { StudyMode, InteractionMode } from '../types';
import { FlipCard, FlipCardFront, FlipCardBack } from './FlipCard';
import { Button } from '@/components/ui/stateful-button';

interface StudySessionProps {
  cards: Card[];
  mode: StudyMode;
  interactionMode: InteractionMode;
  timerLimit?: number; // 0 or undefined for no limit
  onExit: () => void;
}

// Component to handle dynamic text sizing
const FitText: React.FC<{ text: string; className?: string }> = ({ text, className = "" }) => {
  const [fontSizeClass, setFontSizeClass] = useState("text-2xl");

  useEffect(() => {
    const len = text.length;
    if (len < 20) setFontSizeClass("text-5xl md:text-6xl");
    else if (len < 50) setFontSizeClass("text-4xl md:text-5xl");
    else if (len < 100) setFontSizeClass("text-3xl md:text-4xl");
    else setFontSizeClass("text-xl md:text-2xl");
  }, [text]);

  return (
    <div className={`font-bold text-center leading-tight text-theme-card-text break-words w-full ${fontSizeClass} ${className}`}>
      {text}
    </div>
  );
};

const CardContent: React.FC<{ text: string; image?: string }> = ({ text, image }) => {
  const hasText = !!text && text.trim().length > 0;
  const hasImage = !!image;

  if (hasImage && !hasText) {
    // Image Only - Maximize image size
    return (
      <div className="w-full h-full flex items-center justify-center p-2">
        <img src={image} alt="Card visual" className="w-full h-full object-contain rounded-xl" />
      </div>
    );
  }

  if (!hasImage && hasText) {
    // Text Only - Centered text
    return (
      <div className="w-full h-full flex items-center justify-center p-4 overflow-y-auto custom-scrollbar">
        <FitText text={text} />
      </div>
    );
  }

  if (hasImage && hasText) {
    // Both - Split view
    return (
      <div className="w-full h-full flex flex-col overflow-hidden">
        <div className="h-1/2 w-full flex items-center justify-center p-2">
          <img src={image} alt="Card visual" className="w-full h-full object-contain rounded-xl" />
        </div>
        <div className="h-1/2 w-full flex items-center justify-center p-4 overflow-y-auto custom-scrollbar border-t border-slate-900/5">
          <FitText text={text} className="!text-xl md:!text-2xl" />
        </div>
      </div>
    );
  }

  return null;
};

const StudySession: React.FC<StudySessionProps> = ({ cards, mode, interactionMode, timerLimit = 0, onExit }) => {
  const [shuffledCards, setShuffledCards] = useState<Card[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false); // Controlled state for FlipCard
  const [showHint, setShowHint] = useState(false);
  const [results, setResults] = useState<StudyResult>({
    correct: 0,
    incorrect: 0,
    totalTime: 0,
    reviewedCards: [],
    unattempted: cards.length,
  });

  // Shuffle cards on mount
  useEffect(() => {
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setShuffledCards(shuffled);
  }, []); // Only on mount (or if cards prop significantly changes, but usually we want stable shuffle)



  const [sessionTimer, setSessionTimer] = useState(0);
  const [cardTimer, setCardTimer] = useState(timerLimit); // Countdown for current card
  const [isComplete, setIsComplete] = useState(false);

  // If initial shuffle hasn't happened yet, show nothing or loader?
  // Moved this check AFTER all hooks are defined to avoid React Hook "Rendered more hooks" error
  const shouldRender = shuffledCards.length > 0 || cards.length === 0;

  // Session Timer (Count Up)
  useEffect(() => {
    if (!shouldRender) return; // Prevent effect if not rendering
    const interval = setInterval(() => {
      if (!isComplete) setSessionTimer((t) => t + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isComplete]);

  // Card Countdown Timer
  useEffect(() => {
    if (timerLimit > 0 && !isFlipped && !isComplete) {
      setCardTimer(timerLimit);
      const interval = setInterval(() => {
        setCardTimer((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            setIsFlipped(true); // Auto-reveal when time runs out
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [currentIndex, timerLimit, isFlipped, isComplete]);

  // Reset state when card changes
  useEffect(() => {
    setIsFlipped(false);
    setShowHint(false);
    if (timerLimit > 0) setCardTimer(timerLimit);
  }, [currentIndex, timerLimit]);

  // Use shuffled cards for current card
  const currentCard = shuffledCards[currentIndex];

  const handleNext = async (result?: boolean | 'skip') => {
    // Record Result
    const isSkip = result === 'skip';
    const isCorrect = result === true;
    const isIncorrect = result === false;

    const newReviewed = [...results.reviewedCards, { card: currentCard, correct: isCorrect }];
    const isAttempted = isCorrect || isIncorrect || (mode === StudyMode.FLASH && isCorrect);

    const newResults = {
      ...results,
      reviewedCards: isSkip ? results.reviewedCards : newReviewed,
      correct: isCorrect && mode === StudyMode.SCORE ? results.correct + 1 : results.correct,
      incorrect: isIncorrect && mode === StudyMode.SCORE ? results.incorrect + 1 : results.incorrect,
      unattempted: (isAttempted) ? results.unattempted - 1 : results.unattempted,
    };
    setResults(newResults);

    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setResults({ ...newResults, totalTime: sessionTimer });
      setIsComplete(true);
    }
  };

  // Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isComplete) return;

      if (e.key === 'ArrowRight') {
        // Right = Correct (Score) or Next (Flash)
        if (mode === StudyMode.FLASH) handleNext(true); // Treat as pass/next
        else handleNext(true);
      } else if (e.key === 'ArrowLeft') {
        // Left = Incorrect (Score) or nothing in Flash?
        if (mode === StudyMode.SCORE) handleNext(false);
      } else if (e.key === 'ArrowDown') {
        // Down = Skip
        // Only allow skip if not complete. 
        // "if user has flipped the card it is attempted" -> implying can't skip?
        // Let's update logic: allow skip ALWAYS, but the scoring logic above handles the count.
        // BUT, for UI consistency, maybe we should only allow arrow-down skip if !isFlipped?
        // User: "add a skip button seperate from card to move on to next card remove from turned cards"
        // ... "if user has flipped the card it is attempted"
        // This implies if they flipped, they shouldn't use the Skip button.
        if (!isFlipped) handleNext('skip');
      } else if (e.key === ' ' || e.key === 'Enter') {
        // Space/Enter = Flip
        if (!isFlipped) setIsFlipped(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFlipped, isComplete, mode, currentIndex, results]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFlipChange = (flipped: boolean) => {
    setIsFlipped(flipped);
  };


  if (!shouldRender && cards.length > 0) return null;

  if (isComplete && mode === StudyMode.SCORE) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-transparent">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-theme-card p-10 rounded-[3rem] shadow-2xl max-w-lg w-full text-center border-4 border-white/5"
        >
          <div className="w-24 h-24 bg-theme-secondary rounded-full mx-auto flex items-center justify-center mb-8 shadow-lg shadow-theme-secondary/30">
            <Check className="w-12 h-12 text-slate-900" />
          </div>
          <h2 className="text-4xl font-bold mb-4 serif text-theme-card-text">Session Complete!</h2>
          <p className="opacity-60 mb-10 text-lg text-theme-card-text">Great job keeping up with your studies.</p>

          <div className="grid grid-cols-4 gap-4 mb-10 text-theme-card-text">
            <div className="bg-black/5 p-4 rounded-2xl">
              <div className="text-3xl font-bold text-theme-primary">{results.correct}</div>
              <div className="text-[10px] opacity-50 uppercase tracking-widest font-bold mt-1">Correct</div>
            </div>
            <div className="bg-black/5 p-4 rounded-2xl">
              <div className="text-3xl font-bold text-red-500">{results.incorrect}</div>
              <div className="text-[10px] opacity-50 uppercase tracking-widest font-bold mt-1">Wrong</div>
            </div>

            <div className="bg-black/5 p-4 rounded-2xl">
              <div className="text-3xl font-bold text-slate-500">{results.unattempted}</div>
              <div className="text-[10px] opacity-50 uppercase tracking-widest font-bold mt-1">Unattempted</div>
            </div>
            <div className="bg-black/5 p-4 rounded-2xl">
              <div className="text-xl font-bold text-theme-accent pt-1">{formatTime(results.totalTime)}</div>
              <div className="text-[10px] opacity-50 uppercase tracking-widest font-bold mt-2">Time</div>
            </div>
          </div>

          <Button
            onClick={onExit}
            className="w-full py-4 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors text-lg"
          >
            Return to Dashboard
          </Button>
        </motion.div >
      </div >
    );
  }

  // Determine if grading controls should be visible
  const showControls = interactionMode === InteractionMode.HOVER || isFlipped;

  return (
    <div className="min-h-screen flex flex-col overflow-hidden relative">
      {/* Background Decor */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-theme-primary/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Top Bar */}
      <div className="px-6 py-8 flex justify-between items-center max-w-6xl mx-auto w-full z-10">
        <Button onClick={onExit} className="p-3 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition-colors">
          <Home className="w-6 h-6" />
        </Button>

        {/* Timer Display */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 text-white font-mono bg-black/20 backdrop-blur-md px-5 py-2 rounded-full font-bold shadow-sm">
            <Clock className="w-5 h-5 text-theme-primary" />
            {formatTime(sessionTimer)}
          </div>

          {timerLimit > 0 && !isFlipped && (
            <div className={`flex items-center gap-2 font-mono px-4 py-2 rounded-full font-bold shadow-sm transition-colors ${cardTimer <= 5 ? 'bg-red-500/20 text-red-200 animate-pulse' : 'bg-black/20 text-white'}`}>
              <TimerIcon className="w-5 h-5" />
              {cardTimer}s
            </div>
          )}
        </div>

        <div className="text-white/70 font-bold text-lg">
          {currentIndex + 1} <span className="opacity-40">/</span> {cards.length}
        </div>
      </div>

      {/* Card Container */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 relative">
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 25 }}
            className="relative w-full max-w-md aspect-[3/4] md:aspect-[4/3] z-0"
          >
            <FlipCard
              className="w-full h-full"
              isFlipped={isFlipped}
              onFlip={handleFlipChange}
              mode={interactionMode === InteractionMode.HOVER ? 'hover' : 'click'}
            >
              <FlipCardFront className="w-full h-full bg-theme-card rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col items-center justify-center border border-white/10 relative">
                <CardContent text={currentCard.frontText} image={currentCard.frontImage} />



                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-theme-primary text-sm font-bold uppercase tracking-[0.2em] animate-pulse pointer-events-none">
                  {interactionMode === InteractionMode.HOVER ? "Hover to Reveal" : "Tap to Flip"}
                </div>
              </FlipCardFront>

              <FlipCardBack className="w-full h-full bg-[#f0f0f0] text-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col items-center justify-center">
                <CardContent text={currentCard.backText} image={currentCard.backImage} />
              </FlipCardBack>
            </FlipCard>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Persistent Hint Button (Floating) */}
      <AnimatePresence>
        {(currentCard?.hint || currentCard?.hintImage) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute top-24 right-4 md:right-8 z-40"
          >
            <div className="relative">
              <Button
                onMouseEnter={() => setShowHint(true)}
                onMouseLeave={() => setShowHint(false)}
                onClick={() => setShowHint(!showHint)}
                className={`p-4 rounded-full transition-all shadow-xl border-2 border-white/10 ${showHint ? 'bg-theme-accent text-slate-900 scale-110' : 'bg-slate-900/40 backdrop-blur-md text-white hover:bg-theme-accent hover:text-slate-900'}`}
              >
                <Lightbulb className="w-6 h-6" />
              </Button>

              <AnimatePresence>
                {showHint && (
                  <motion.div
                    initial={{ opacity: 0, x: 20, scale: 0.9 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 20, scale: 0.9 }}
                    className="absolute right-16 top-0 w-72 bg-white text-slate-900 p-5 rounded-2xl text-lg shadow-2xl border-4 border-theme-accent z-50 font-medium"
                  >
                    {currentCard.hintImage && (
                      <img src={currentCard.hintImage} className="w-full h-32 object-cover rounded-lg mb-3" />
                    )}
                    {currentCard.hint}
                    {/* Arrow */}
                    <div className="absolute top-6 -right-2 w-4 h-4 bg-white rotate-45 border-r border-t border-theme-accent"></div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controls */}
      <div className="h-40 flex items-start justify-center pt-6 w-full max-w-2xl mx-auto px-6 z-20">
        {/* Skip Button - Independent of controls, but maybe hide if flipped? */}
        <AnimatePresence>
          {!isFlipped && (
            <motion.div
              className="absolute bottom-8 left-6 md:left-12 z-50"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
            >
              <Button
                onClick={() => handleNext('skip')}
                className="p-4 rounded-full bg-slate-500/20 text-white/50 hover:bg-slate-500/40 hover:text-white backdrop-blur-sm transition-all border border-white/5 shadow-lg group"
                title="Skip Card"
              >
                <SkipForward className="w-6 h-6 group-hover:scale-110 transition-transform" />
                <span className="sr-only">Skip</span>
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {!showControls ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
            >
              <Button
                onClick={() => setIsFlipped(true)}
                className="flex items-center gap-3 text-white/50 hover:text-white transition-colors bg-white/5 px-6 py-3 rounded-full hover:bg-white/10"
              >
                <RotateCw className="w-5 h-5" />
                <span className="font-bold uppercase tracking-widest text-sm">Reveal Answer</span>
              </Button>
            </motion.div>
          ) : (
            <motion.div
              className="flex gap-4 w-full"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {mode === StudyMode.FLASH ? (
                // Flash Mode: Just Pass
                <Button
                  onClick={() => handleNext(true)} // Flash mode "Next" counts as Attempted
                  className="flex-1 bg-white text-slate-900 font-bold py-5 rounded-2xl shadow-xl hover:scale-105 transition-transform flex items-center justify-center gap-3 text-lg group"
                >
                  Next Card <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </Button>
              ) : (
                // Score Mode: Rate
                <>
                  <Button
                    onClick={() => handleNext(false)}
                    className="flex-1 bg-red-500 text-white font-bold py-5 rounded-2xl shadow-xl hover:bg-red-400 hover:scale-105 transition-all flex items-center justify-center gap-2 text-lg hover:shadow-[0_0_20px_rgba(239,68,68,0.5)]"
                  >
                    <X className="w-6 h-6" /> Incorrect (Left)
                  </Button>
                  {/* Skip removed from here as it's separate now */}
                  <Button
                    onClick={() => handleNext(true)}
                    className="flex-1 bg-theme-secondary text-slate-900 font-bold py-5 rounded-2xl shadow-xl hover:bg-white hover:scale-105 transition-all flex items-center justify-center gap-2 text-lg hover:shadow-[0_0_20px_var(--color-secondary)]"
                  >
                    <Check className="w-6 h-6" /> Correct (Right)
                  </Button>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div >
  );
};

export default StudySession;
