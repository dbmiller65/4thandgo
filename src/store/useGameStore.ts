import { create } from 'zustand';
import { TeamStrength } from '../constants/conversionRates';

export type League = 'NFL' | 'CFB';
export type ScoreStatus = 'winning' | 'tied' | 'losing';
export type Quarter = 'Q1' | 'Q2' | 'Q3' | 'Q4' | 'OT';
export type Decision = 'GO FOR IT' | 'KICK FIELD GOAL' | 'PUNT';
export type Confidence = 'Strong recommendation' | 'Lean' | 'Borderline';

export interface GameState {
  // League
  league: League;
  
  // Field position (yards to opponent's endzone)
  yardsToEndzone: number;
  
  // Yards to go for first down
  yardsToGo: number;
  
  // Score
  scoreStatus: ScoreStatus;
  pointDifferential: number;
  
  // Time
  quarter: Quarter;
  minutesRemaining: number;
  
  // Timeouts
  timeoutsRemaining: number;
  
  // Team strength
  offenseStrength: TeamStrength;
  defenseStrength: TeamStrength;
  
  // Recommendation result
  recommendation: Decision | null;
  confidence: Confidence | null;
  headline: string | null;
  reasons: string[];
  winProbabilities: {
    goForIt: number;
    fieldGoal: number;
    punt: number;
  } | null;
  conversionProbability: number | null;
  fgMakeProbability: number | null;
  
  // Actions
  setLeague: (league: League) => void;
  setYardsToEndzone: (yards: number) => void;
  setYardsToGo: (yards: number) => void;
  setScoreStatus: (status: ScoreStatus) => void;
  setPointDifferential: (points: number) => void;
  setQuarter: (quarter: Quarter) => void;
  setMinutesRemaining: (minutes: number) => void;
  setTimeoutsRemaining: (timeouts: number) => void;
  setOffenseStrength: (strength: TeamStrength) => void;
  setDefenseStrength: (strength: TeamStrength) => void;
  setRecommendation: (
    decision: Decision,
    confidence: Confidence,
    headline: string,
    reasons: string[],
    winProbs: { goForIt: number; fieldGoal: number; punt: number },
    conversionProb: number,
    fgMakeProb: number
  ) => void;
  resetToDefaults: () => void;
  useQuickMode: () => void;
}

const DEFAULT_STATE = {
  league: 'NFL' as League,
  yardsToEndzone: 35,
  yardsToGo: 3,
  scoreStatus: 'tied' as ScoreStatus,
  pointDifferential: 7,
  quarter: 'Q1' as Quarter,
  minutesRemaining: 8,
  timeoutsRemaining: 2,
  offenseStrength: 'average' as TeamStrength,
  defenseStrength: 'average' as TeamStrength,
  recommendation: null,
  confidence: null,
  headline: null,
  reasons: [],
  winProbabilities: null,
  conversionProbability: null,
  fgMakeProbability: null,
};

export const useGameStore = create<GameState>((set) => ({
  ...DEFAULT_STATE,
  
  setLeague: (league) => set({ league }),
  setYardsToEndzone: (yardsToEndzone) => set({ yardsToEndzone }),
  setYardsToGo: (yardsToGo) => set({ yardsToGo }),
  setScoreStatus: (scoreStatus) => set({ scoreStatus }),
  setPointDifferential: (pointDifferential) => set({ pointDifferential }),
  setQuarter: (quarter) => set({ quarter }),
  setMinutesRemaining: (minutesRemaining) => set({ minutesRemaining }),
  setTimeoutsRemaining: (timeoutsRemaining) => set({ timeoutsRemaining }),
  setOffenseStrength: (offenseStrength) => set({ offenseStrength }),
  setDefenseStrength: (defenseStrength) => set({ defenseStrength }),
  
  setRecommendation: (
    recommendation,
    confidence,
    headline,
    reasons,
    winProbabilities,
    conversionProbability,
    fgMakeProbability
  ) => set({
    recommendation,
    confidence,
    headline,
    reasons,
    winProbabilities,
    conversionProbability,
    fgMakeProbability,
  }),
  
  resetToDefaults: () => set(DEFAULT_STATE),
  
  useQuickMode: () => set({
    ...DEFAULT_STATE,
  }),
}));
