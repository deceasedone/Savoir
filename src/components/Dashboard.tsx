
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Brain, Trash2, ArrowLeft } from 'lucide-react';
import type { Deck } from '../types';
import { AppView } from '../types';
import { createDeck, deleteDeck } from '../services/Storage';

interface DashboardProps {
  decks: Deck[];
  setDecks: React.Dispatch<React.SetStateAction<Deck[]>>;
  onSelectDeck: (deck: Deck) => void;
  onNavigate: (view: AppView) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ decks, setDecks, onSelectDeck, onNavigate }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    setIsSubmitting(true);
    try {
      const newDeck = await createDeck(newTitle, newDesc);
      setDecks([...decks, newDeck]);
      setIsCreating(false);
      setNewTitle('');
      setNewDesc('');
    } catch (error) {
      console.error("Failed to create deck", error);
      alert("Failed to create deck. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this deck?")) {
      try {
        await deleteDeck(id);
        setDecks(decks.filter(d => d.id !== id));
      } catch (error) {
        console.error("Failed to delete deck", error);
        alert("Failed to delete deck. Please try again.");
      }
    }
  };

  return (
    <div className="p-6 md:p-12 max-w-7xl mx-auto w-full min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
        <div className="flex flex-col gap-2">
          <button
            onClick={() => onNavigate(AppView.LANDING)}
            className="flex items-center gap-2 text-white/60 hover:text-white transition-colors self-start mb-2 group"
          >
            <div className="p-2 bg-white/10 rounded-full group-hover:bg-theme-primary group-hover:text-slate-900 transition-all">
              <ArrowLeft className="w-4 h-4" />
            </div>
            <span className="font-bold text-sm uppercase tracking-wide">Back to Home</span>
          </button>
          <h2 className="text-5xl md:text-6xl font-bold serif text-white drop-shadow-md">Your Library</h2>
          <p className="opacity-80 text-xl font-light">Select a deck to begin your session.</p>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-3 bg-white text-slate-900 px-8 py-4 rounded-full font-bold hover:bg-theme-primary hover:shadow-[0_0_20px_var(--color-primary)] transition-all shadow-xl group"
        >
          <Plus className="w-6 h-6 group-hover:rotate-90 transition-transform" />
          Create New Deck
        </button>
      </div>

      {isCreating && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-theme-ui backdrop-blur-xl p-8 rounded-4xl mb-12 border border-white/20 relative overflow-hidden shadow-2xl"
        >
          <div className="absolute top-0 right-0 p-6">
            <button onClick={() => !isSubmitting && setIsCreating(false)} className="w-10 h-10 flex items-center justify-center rounded-full bg-black/10 hover:bg-red-500/20 hover:text-red-200 transition-colors">✕</button>
          </div>

          <div className="max-w-2xl mx-auto space-y-8">
            <h3 className="text-3xl font-bold text-white flex items-center gap-3">
              <div className="p-2 bg-theme-secondary rounded-lg text-slate-900"><Plus className="w-6 h-6" /></div>
              New Collection
            </h3>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Deck Title (e.g., French Vocabulary)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                disabled={isSubmitting}
                className="w-full bg-black/40 border-2 border-white/10 focus:border-theme-primary rounded-2xl p-5 text-white text-xl placeholder-white/50 outline-none transition-all hover:bg-black/50 disabled:opacity-50"
              />
              <input
                type="text"
                placeholder="Description (optional)"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                disabled={isSubmitting}
                className="w-full bg-black/40 border-2 border-white/10 focus:border-theme-primary rounded-2xl p-5 text-white text-lg placeholder-white/50 outline-none transition-all hover:bg-black/50 disabled:opacity-50"
              />
            </div>
            <button
              onClick={handleCreate}
              disabled={!newTitle.trim() || isSubmitting}
              className="w-full bg-gradient-to-r from-theme-primary to-theme-secondary hover:brightness-110 text-slate-900 py-5 rounded-2xl font-bold text-xl transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 group relative overflow-hidden"
            >
              {isSubmitting ? (
                <>
                  <div className="w-6 h-6 border-3 border-slate-900/30 border-t-slate-900 rounded-full animate-spin"></div>
                  Creating...
                </>
              ) : (
                <>
                  <span className="relative z-10 flex items-center gap-2">
                    Create Deck
                    <ArrowLeft className="w-5 h-5 rotate-180 group-hover:translate-x-1 transition-transform" />
                  </span>
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                </>
              )}
            </button>
          </div>
        </motion.div>
      )}

      {decks.length === 0 ? (
        <div className="text-center py-32 bg-theme-ui rounded-[3rem] border-2 border-dashed border-white/10 flex flex-col items-center justify-center">
          <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6">
            <Brain className="w-12 h-12 opacity-50" />
          </div>
          <h3 className="text-3xl font-bold opacity-90 mb-2">It's quiet here...</h3>
          <p className="opacity-60 text-lg max-w-md">Create your first flashcard deck to start building your knowledge base.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {decks.map((deck) => {
            const colorMap: Record<string, string> = {
              blue: '#3B82F6',
              green: '#10B981',
              purple: '#8B5CF6',
              orange: '#F97316',
              pink: '#EC4899',
              cyan: '#06B6D4'
            };
            const deckColor = deck.colorTheme ? colorMap[deck.colorTheme] : 'var(--color-primary)';
            return (
              <motion.div
                key={deck.id}
                layoutId={deck.id}
                onClick={() => onSelectDeck(deck)}
                whileHover={{ y: -12, scale: 1.02 }}
                className="bg-theme-card p-8 rounded-4xl shadow-xl cursor-pointer transition-all group relative border-2 border-transparent hover:border-current overflow-hidden"
                style={{ borderColor: deck.colorTheme ? deckColor : 'transparent' }}
              >
                <div
                  className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{ background: `linear-gradient(to bottom right, ${deckColor}20, transparent)` }}
                ></div>

                <button
                  onClick={(e) => handleDelete(e, deck.id)}
                  className="absolute top-6 right-6 p-2 text-slate-900/40 hover:text-red-500 hover:bg-red-100 rounded-full opacity-0 group-hover:opacity-100 transition-all z-10"
                >
                  <Trash2 className="w-5 h-5" />
                </button>

                <div className="relative z-0">
                  <div
                    className="w-16 h-16 text-slate-900 rounded-2xl flex items-center justify-center font-black text-2xl mb-6 shadow-md group-hover:scale-110 transition-all duration-300"
                    style={{ backgroundColor: deckColor, color: '#fff' }}
                  >
                    {deck.title.charAt(0).toUpperCase()}
                  </div>
                  <h3 className="text-3xl font-bold mb-3 truncate serif text-theme-card-text">{deck.title}</h3>
                  <p className="opacity-70 text-sm line-clamp-3 leading-relaxed h-16 text-theme-card-text">{deck.description || "No description provided."}</p>
                </div>

                <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-900/10">
                  <span className="text-sm font-bold bg-slate-900/5 px-4 py-2 rounded-full text-theme-card-text">
                    {deck.cards.length} Cards
                  </span>
                  <span className="text-xs font-bold uppercase tracking-widest text-theme-card-text opacity-60 group-hover:opacity-100 transition-opacity" style={{ color: deckColor }}>
                    Review
                  </span>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
