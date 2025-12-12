
export interface Card {
  id: string;
  frontText: string;
  frontImage?: string; // Base64
  backText: string;
  backImage?: string; // Base64
  hint?: string;
  hintImage?: string; // Base64
  createdAt: number;
}

export interface Deck {
  id: string;
  title: string;
  description: string;
  cards: Card[];
  lastStudied?: number;
  colorTheme?: 'blue' | 'green' | 'purple' | 'orange' | 'pink' | 'cyan';
}

const AppViewValues = {
  LANDING: 'LANDING',
  DASHBOARD: 'DASHBOARD',
  DECK_VIEW: 'DECK_VIEW',
  STUDY_SESSION: 'STUDY_SESSION',
} as const;

export const AppView = AppViewValues;
export type AppView = (typeof AppViewValues)[keyof typeof AppViewValues];

const StudyModeValues = {
  FLASH: 'FLASH',
  SCORE: 'SCORE',
} as const;

export const StudyMode = StudyModeValues;
export type StudyMode = (typeof StudyModeValues)[keyof typeof StudyModeValues];

const InteractionModeValues = {
  CLICK: 'CLICK',
  HOVER: 'HOVER',
} as const;

export const InteractionMode = InteractionModeValues;
export type InteractionMode = (typeof InteractionModeValues)[keyof typeof InteractionModeValues];

export interface StudyResult {
  correct: number;
  incorrect: number;
  totalTime: number; // in seconds
  reviewedCards: { card: Card; correct: boolean }[];
  unattempted: number;
}

export type Theme = 'tropical' | 'electric';
