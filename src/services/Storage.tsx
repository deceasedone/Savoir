import type { Deck, Card } from '../types';
import { supabase } from './supabase';

// --- HELPERS ---

const base64ToFile = (dataUrl: string, filename: string): File => {
  const arr = dataUrl.split(',');
  const mime = arr[0].match(/:(.*?);/)![1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
};

// --- DATABASE OPERATIONS ---

export const fetchDecks = async (): Promise<Deck[]> => {
  // Fallback to LocalStorage if Supabase is not configured
  if (!supabase) {
    console.warn("Supabase not configured. Using localStorage.");
    const local = localStorage.getItem('savoir_decks');
    return local ? JSON.parse(local) : [];
  }

  const { data, error } = await supabase
    .from('decks')
    .select('content');

  if (error) {
    console.error('Error fetching decks:', error);
    return [];
  }

  // Unwrap the JSON content
  return data.map((row: any) => row.content as Deck);
};

export const saveDeck = async (deck: Deck) => {
  // Fallback to LocalStorage
  if (!supabase) {
    const local = localStorage.getItem('savoir_decks');
    const decks: Deck[] = local ? JSON.parse(local) : [];
    const index = decks.findIndex(d => d.id === deck.id);

    if (index >= 0) {
      decks[index] = deck;
    } else {
      decks.push(deck);
    }

    localStorage.setItem('savoir_decks', JSON.stringify(decks));
    return;
  }

  // We store the entire deck object in the 'content' column (JSONB type)
  // We match by ID to update if exists, or insert if new.
  const { error } = await supabase
    .from('decks')
    .upsert({ id: deck.id, content: deck }, { onConflict: 'id' });

  if (error) {
    console.error('Error saving deck:', error);
    alert('Failed to save to cloud. Check console for details.');
    throw error;
  }
};

export const deleteDeckFromDb = async (deckId: string) => {
  // Fallback to LocalStorage
  if (!supabase) {
    const local = localStorage.getItem('savoir_decks');
    if (local) {
      const decks: Deck[] = JSON.parse(local);
      const filtered = decks.filter(d => d.id !== deckId);
      localStorage.setItem('savoir_decks', JSON.stringify(filtered));
    }
    return;
  }

  const { error } = await supabase
    .from('decks')
    .delete()
    .eq('id', deckId);

  if (error) {
    console.error('Error deleting deck:', error);
    throw error;
  }
};

// --- STORAGE OPERATIONS (IMAGES) ---

export const uploadImage = async (file: File): Promise<string | null> => {
  // Fallback to Base64 (Data URL) if Supabase is not configured
  if (!supabase) {
    console.warn("Supabase not configured. Using Base64 for image.");
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  const fileExt = file.name.split('.').pop();
  const fileName = `${crypto.randomUUID()}.${fileExt}`;
  const filePath = `${fileName}`;

  // 1. Upload
  const { error: uploadError } = await supabase.storage
    .from('images')
    .upload(filePath, file);

  if (uploadError) {
    console.error('Error uploading image:', uploadError);
    throw uploadError;
  }

  // 2. Get Public URL
  const { data } = supabase.storage
    .from('images')
    .getPublicUrl(filePath);

  return data.publicUrl;
};

// --- HELPER GENERATORS ---

export const createDeckObject = (title: string, description: string): Deck => {
  const themes = ['blue', 'green', 'purple', 'orange', 'pink', 'cyan'] as const;
  const randomTheme = themes[Math.floor(Math.random() * themes.length)];

  return {
    id: crypto.randomUUID(),
    title,
    description,
    cards: [],
    colorTheme: randomTheme,
  };
};

export const createCardObject = (
  frontText: string,
  backText: string,
  hint?: string,
  frontImage?: string,
  backImage?: string,
  hintImage?: string
): Card => {
  return {
    id: crypto.randomUUID(),
    frontText,
    backText,
    hint,
    frontImage,
    backImage,
    hintImage,
    createdAt: Date.now(),
  };
};

// --- ADAPTERS FOR APP COMPATIBILITY ---

export const getDecks = fetchDecks;

export const createDeck = async (title: string, description: string): Promise<Deck> => {
  const deck = createDeckObject(title, description);
  await saveDeck(deck);
  return deck;
};

export const updateDeck = saveDeck;

export const deleteDeck = deleteDeckFromDb;

export const createCard = async (
  deckId: string,
  frontText: string,
  backText: string,
  hint?: string,
  frontImage?: string,
  backImage?: string,
  hintImage?: string
): Promise<Card> => {
  // 1. Handle Images
  // Inputs are Base64 strings (from FileReader). We need to convert them to Files for uploadImage.
  // Unless uploadImage fallback is triggered, which returns base64.
  // We'll upload them one by one.

  const processImage = async (base64?: string, prefix: string = 'img') => {
    if (!base64) return undefined;
    if (!supabase) return base64; // Keep base64 if no supabase

    try {
      const file = base64ToFile(base64, `${prefix}.png`);
      const url = await uploadImage(file);
      return url || undefined;
    } catch (e) {
      console.error("Image upload failed", e);
      return undefined;
    }
  };

  const [frontUrl, backUrl, hintUrl] = await Promise.all([
    processImage(frontImage, 'front'),
    processImage(backImage, 'back'),
    processImage(hintImage, 'hint')
  ]);

  // 2. Create Card Object
  const newCard = createCardObject(frontText, backText, hint, frontUrl, backUrl, hintUrl);

  // 3. Update Deck in DB
  // We need to fetch the current deck state to append the card.
  // CAUTION: This might race if multiple updates happen, but acceptable for single-user context.
  let currentDeck: Deck | undefined;

  if (supabase) {
    const { data } = await supabase
      .from('decks')
      .select('content')
      .eq('id', deckId)
      .single();
    if (data) {
      currentDeck = data.content as Deck;
    }
  } else {
    // LocalStorage fallback fetch
    const decks = await fetchDecks();
    currentDeck = decks.find(d => d.id === deckId);
  }

  if (!currentDeck) {
    throw new Error("Deck not found");
  }

  currentDeck.cards = [...(currentDeck.cards || []), newCard];

  await saveDeck(currentDeck);

  return newCard;
};
