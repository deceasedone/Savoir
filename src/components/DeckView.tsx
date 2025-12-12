
import React, { useState, useRef } from 'react';
import { ArrowLeft, Play, Plus, Image as ImageIcon, Save, X, Trash2, MousePointer2, Hand, Timer } from 'lucide-react';
import type { Deck } from '../types';
import { StudyMode, InteractionMode } from '../types';
import { createCard, updateDeck } from '../services/Storage';
import { Button } from '@/components/ui/stateful-button';

interface DeckViewProps {
  deck: Deck;
  onBack: () => void;
  onUpdateDeck: (updatedDeck: Deck) => void;
  onStartStudy: (mode: StudyMode, cardCount: number, interactionMode: InteractionMode, timerLimit: number) => void;
}

const DeckView: React.FC<DeckViewProps> = ({ deck, onBack, onUpdateDeck, onStartStudy }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [frontText, setFrontText] = useState('');
  const [backText, setBackText] = useState('');
  const [hint, setHint] = useState('');
  const [frontImage, setFrontImage] = useState<string | undefined>(undefined);
  const [backImage, setBackImage] = useState<string | undefined>(undefined);
  const [hintImage, setHintImage] = useState<string | undefined>(undefined);
  const [editingCardId, setEditingCardId] = useState<string | null>(null);

  const [studyCount, setStudyCount] = useState<number>(Math.min(10, deck.cards.length > 0 ? deck.cards.length : 10));
  const [interactionMode, setInteractionMode] = useState<InteractionMode>(InteractionMode.CLICK);
  const [timerLimit, setTimerLimit] = useState<number>(0); // 0 = no limit

  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);
  const hintInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, side: 'front' | 'back' | 'hint') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (side === 'front') setFrontImage(reader.result as string);
        if (side === 'back') setBackImage(reader.result as string);
        if (side === 'hint') setHintImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddCard = async () => {
    if (!frontText.trim() && !frontImage) return;
    if (!backText.trim() && !backImage) return;

    try {
      if (editingCardId) {
        // Update existing card
        const updatedCards = deck.cards.map(c => {
          if (c.id === editingCardId) {
            return {
              ...c,
              frontText,
              backText,
              hint: hint || undefined,
              frontImage,
              backImage,
              hintImage
            };
          }
          return c;
        });
        const updatedDeck = { ...deck, cards: updatedCards };
        await updateDeck(updatedDeck); // Save to DB
        onUpdateDeck(updatedDeck); // Update local state
      } else {
        // Create new card
        const newCard = await createCard(deck.id, frontText, backText, hint || undefined, frontImage, backImage, hintImage);
        const updatedDeck = { ...deck, cards: [...deck.cards, newCard] };
        onUpdateDeck(updatedDeck);
      }

      // Reset form
      resetForm();
    } catch (e) {
      console.error("Failed to save card", e);
      alert("Failed to save card. Please try again.");
    }
  };

  const resetForm = () => {
    setFrontText('');
    setBackText('');
    setHint('');
    setFrontImage(undefined);
    setBackImage(undefined);
    setHintImage(undefined);
    setEditingCardId(null);
    setIsAdding(false);
  };

  const handleEditCard = (card: any) => {
    setFrontText(card.frontText);
    setBackText(card.backText);
    setHint(card.hint || '');
    setFrontImage(card.frontImage);
    setBackImage(card.backImage);
    setHintImage(card.hintImage);
    setEditingCardId(card.id);
    setIsAdding(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteCard = async (cardId: string) => {
    if (!confirm("Are you sure you want to delete this card?")) return;

    const updatedDeck = { ...deck, cards: deck.cards.filter(c => c.id !== cardId) };
    try {
      await updateDeck(updatedDeck);
      onUpdateDeck(updatedDeck);
    } catch (e) {
      console.error("Failed to delete card", e);
      alert("Failed to delete card. Please try again.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto w-full p-4 md:p-8 min-h-screen">
      {/* Header */}
      <Button
        onClick={onBack}
        className="flex items-center text-white/60 mb-8 transition-colors font-bold uppercase tracking-widest text-xs bg-white/5 px-4 py-2 rounded-full w-fit hover:bg-theme-primary hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
      </Button>

      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-12 gap-8">
        <div>
          <h1 className="text-6xl font-black text-white serif mb-4 drop-shadow-md leading-none">{deck.title}</h1>
          <p className="text-white/80 text-xl max-w-2xl font-light">{deck.description}</p>
        </div>

        {/* Study Config Panel */}
        <div className="bg-theme-ui p-6 rounded-4xl backdrop-blur-md border border-white/10 shadow-2xl w-full lg:w-auto">
          <div className="flex flex-col gap-6">

            {/* Interaction Toggle */}
            <div className="flex bg-black/20 p-1.5 rounded-xl">
              <Button
                onClick={() => setInteractionMode(InteractionMode.CLICK)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg font-bold text-sm transition-all ${interactionMode === InteractionMode.CLICK ? 'bg-white text-slate-900 shadow-md' : 'text-white/60 hover:text-white'}`}
              >
                <MousePointer2 className="w-4 h-4" /> Click to Flip
              </Button>
              <Button
                onClick={() => setInteractionMode(InteractionMode.HOVER)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg font-bold text-sm transition-all ${interactionMode === InteractionMode.HOVER ? 'bg-white text-slate-900 shadow-md' : 'text-white/60 hover:text-white'}`}
              >
                <Hand className="w-4 h-4" /> Hover to Flip
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              {/* Card Count */}
              <div className="flex items-center bg-black/20 px-4 py-3 rounded-xl border border-white/5 focus-within:border-theme-primary transition-colors flex-1 min-w-[120px]">
                <span className="text-white/60 text-xs font-bold uppercase mr-3">Cards</span>
                <input
                  type="number"
                  min="1"
                  max={deck.cards.length}
                  value={studyCount}
                  onChange={(e) => setStudyCount(Number(e.target.value))}
                  className="w-full bg-transparent text-white text-center font-bold text-lg outline-none"
                />
              </div>

              {/* Timer Setting */}
              <div className="flex items-center bg-black/20 px-4 py-3 rounded-xl border border-white/5 focus-within:border-theme-primary transition-colors flex-1 min-w-[140px]" title="Time per card in seconds (0 = unlimited)">
                <Timer className="w-4 h-4 text-white/60 mr-3" />
                <span className="text-white/60 text-xs font-bold uppercase mr-2">Secs</span>
                <input
                  type="number"
                  min="0"
                  max="300"
                  value={timerLimit}
                  onChange={(e) => setTimerLimit(Number(e.target.value))}
                  className="w-full bg-transparent text-white text-center font-bold text-lg outline-none"
                />
              </div>

              <div className="flex gap-2 w-full md:w-auto">
                <Button
                  onClick={() => onStartStudy(StudyMode.FLASH, studyCount, interactionMode, timerLimit)}
                  disabled={deck.cards.length === 0}
                  className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-theme-primary text-slate-900 rounded-xl font-bold hover:brightness-110 hover:shadow-[0_0_15px_var(--color-primary)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Play className="w-5 h-5 fill-current" /> Flash
                </Button>

                <Button
                  onClick={() => onStartStudy(StudyMode.SCORE, studyCount, interactionMode, timerLimit)}
                  disabled={deck.cards.length === 0}
                  className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-theme-secondary text-slate-900 rounded-xl font-bold hover:brightness-110 hover:shadow-[0_0_15px_var(--color-secondary)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Play className="w-5 h-5 fill-current" /> Score
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Card Section */}
      <div className="bg-theme-card rounded-[2.5rem] shadow-xl p-8 mb-12 border border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

        {!isAdding ? (
          <Button
            onClick={() => setIsAdding(true)}
            className="w-full py-8 border-3 border-dashed border-current rounded-2xl text-theme-card-text opacity-40 hover:opacity-100 hover:text-theme-primary hover:border-theme-primary hover:bg-white/5 transition-all flex items-center justify-center gap-3 font-bold text-xl group"
          >
            <div className="p-2 bg-current/10 rounded-full group-hover:bg-theme-primary group-hover:text-slate-900 transition-colors">
              <Plus className="w-6 h-6" />
            </div>
            Add New Card
          </Button>
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-300 relative z-10">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-3xl font-bold text-theme-card-text">{editingCardId ? 'Edit Card' : 'Create Card'}</h3>
              <Button onClick={resetForm} className="text-slate-900/50 hover:text-red-500 bg-slate-900/5 hover:bg-red-100 p-2 rounded-full transition-all"><X className="w-6 h-6" /></Button>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Front Side */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-theme-card-text opacity-50 uppercase tracking-widest">Front (Question)</label>
                  <Button
                    onClick={() => frontInputRef.current?.click()}
                    className={`flex items-center gap-2 text-xs font-bold px-3 py-1 rounded-full border transition-all ${frontImage ? 'bg-green-500/20 text-green-700 border-green-500/50' : 'text-slate-900/40 border-slate-900/20 hover:border-slate-900/60'}`}
                  >
                    <ImageIcon className="w-3 h-3" /> {frontImage ? 'Change Image' : 'Add Image'}
                  </Button>
                  <input type="file" ref={frontInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'front')} />
                </div>

                {frontImage && (
                  <div className="relative h-40 w-full bg-black/5 rounded-xl overflow-hidden group">
                    <img src={frontImage} className="w-full h-full object-contain" />
                    <Button onClick={() => setFrontImage(undefined)} className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><X className="w-4 h-4" /></Button>
                  </div>
                )}

                <textarea
                  value={frontText}
                  onChange={(e) => setFrontText(e.target.value)}
                  placeholder="Enter front text..."
                  className="w-full h-40 bg-white/90 border-2 border-transparent focus:border-theme-primary focus:bg-white rounded-xl p-4 text-slate-900 text-lg placeholder-slate-500 outline-none resize-none transition-all shadow-inner"
                />
              </div>

              {/* Back Side */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-theme-card-text opacity-50 uppercase tracking-widest">Back (Answer)</label>
                  <Button
                    onClick={() => backInputRef.current?.click()}
                    className={`flex items-center gap-2 text-xs font-bold px-3 py-1 rounded-full border transition-all ${backImage ? 'bg-green-500/20 text-green-700 border-green-500/50' : 'text-slate-900/40 border-slate-900/20 hover:border-slate-900/60'}`}
                  >
                    <ImageIcon className="w-3 h-3" /> {backImage ? 'Change Image' : 'Add Image'}
                  </Button>
                  <input type="file" ref={backInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'back')} />
                </div>

                {backImage && (
                  <div className="relative h-40 w-full bg-black/5 rounded-xl overflow-hidden group">
                    <img src={backImage} className="w-full h-full object-contain" />
                    <Button onClick={() => setBackImage(undefined)} className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><X className="w-4 h-4" /></Button>
                  </div>
                )}

                <textarea
                  value={backText}
                  onChange={(e) => setBackText(e.target.value)}
                  placeholder="Enter answer..."
                  className="w-full h-40 bg-white/90 border-2 border-transparent focus:border-theme-secondary focus:bg-white rounded-xl p-4 text-slate-900 text-lg placeholder-slate-500 outline-none resize-none transition-all shadow-inner"
                />

                {/* Hint Input */}
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={hint}
                      onChange={(e) => setHint(e.target.value)}
                      placeholder="Add a hint (optional)..."
                      className="w-full bg-white/90 border-2 border-transparent focus:border-theme-accent focus:bg-white rounded-xl p-3 pr-10 text-slate-900 text-sm placeholder-slate-500 outline-none transition-all"
                    />
                  </div>
                  <Button
                    onClick={() => hintInputRef.current?.click()}
                    className={`p-3 rounded-xl border-2 transition-all ${hintImage ? 'border-theme-accent bg-theme-accent text-slate-900' : 'border-slate-900/10 text-slate-900/40 hover:border-slate-900/40'}`}
                    title="Add Hint Image"
                  >
                    <ImageIcon className="w-5 h-5" />
                  </Button>
                  <input type="file" ref={hintInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'hint')} />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-6 border-t border-slate-900/10">
              <Button
                onClick={handleAddCard}
                className="flex items-center gap-2 bg-slate-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
              >

                <Save className="w-5 h-5" /> {editingCardId ? 'Update Card' : 'Save Card'}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Card List Preview */}
      <div className="space-y-4">
        <h3 className="text-2xl font-bold text-white mb-6">Deck Content</h3>
        {deck.cards.length === 0 ? (
          <p className="text-white/40 italic text-lg text-center py-10">This deck is empty. Add some cards above!</p>
        ) : (
          deck.cards.map((card, idx) => (
            <div
              key={card.id}
              onClick={() => handleEditCard(card)}
              className="bg-theme-card p-6 rounded-2xl shadow-sm flex flex-col md:flex-row gap-6 items-start md:items-center group hover:shadow-lg transition-all border border-transparent hover:border-theme-primary/30 cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-slate-900/5 flex items-center justify-center text-sm font-bold text-theme-card-text opacity-60 shrink-0">
                {idx + 1}
              </div>
              <div className="flex-1 grid md:grid-cols-2 gap-6 w-full">
                <div className="opacity-90">
                  <span className="text-xs font-bold text-theme-card-text opacity-40 block mb-2 tracking-widest">FRONT</span>
                  <div className="flex gap-3 items-center">
                    {card.frontImage && <img src={card.frontImage} className="w-12 h-12 rounded-lg object-cover bg-black/5" />}
                    <div className="line-clamp-2 font-medium text-lg text-theme-card-text">{card.frontText || <span className="italic opacity-50">Image Only</span>}</div>
                  </div>
                </div>
                <div className="opacity-90">
                  <span className="text-xs font-bold text-theme-card-text opacity-40 block mb-2 tracking-widest">BACK</span>
                  <div className="flex gap-3 items-center">
                    {card.backImage && <img src={card.backImage} className="w-12 h-12 rounded-lg object-cover bg-black/5" />}
                    <div className="line-clamp-2 font-medium text-lg text-theme-card-text">{card.backText || <span className="italic opacity-50">Image Only</span>}</div>
                  </div>
                </div>
              </div>
              <Button onClick={(e) => { e.stopPropagation(); deleteCard(card.id); }} className="p-3 text-slate-900/20 hover:text-red-500 transition-colors">
                <Trash2 className="w-5 h-5" />
              </Button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default DeckView;
