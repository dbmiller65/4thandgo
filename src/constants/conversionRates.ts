// Fourth down conversion probability by yards to go
// Based on NFL averages with adjustments for CFB

export interface ConversionRate {
  minYards: number;
  maxYards: number;
  basePercent: number;
  notes: string;
}

export const CONVERSION_RATES: ConversionRate[] = [
  {
    minYards: 1,
    maxYards: 1,
    basePercent: 0.74,
    notes: 'QB sneak territory'
  },
  {
    minYards: 2,
    maxYards: 2,
    basePercent: 0.62,
    notes: ''
  },
  {
    minYards: 3,
    maxYards: 3,
    basePercent: 0.52,
    notes: 'Roughly a coin flip'
  },
  {
    minYards: 4,
    maxYards: 5,
    basePercent: 0.44,
    notes: ''
  },
  {
    minYards: 6,
    maxYards: 10,
    basePercent: 0.33,
    notes: 'Long conversions'
  },
  {
    minYards: 11,
    maxYards: 100,
    basePercent: 0.20,
    notes: 'Rarely go for it'
  }
];

export type TeamStrength = 'struggling' | 'below-average' | 'average' | 'above-average' | 'elite';

export const TEAM_STRENGTH_MULTIPLIERS = {
  offense: {
    'struggling': 0.80,
    'below-average': 0.88,
    'average': 1.00,
    'above-average': 1.08,
    'elite': 1.15
  },
  defense: {
    'struggling': 1.10,
    'below-average': 1.05,
    'average': 1.00,
    'above-average': 0.95,
    'elite': 0.90
  }
};

export function getConversionProbability(
  yardsToGo: number,
  offenseStrength: TeamStrength = 'average',
  defenseStrength: TeamStrength = 'average'
): number {
  const range = CONVERSION_RATES.find(
    r => yardsToGo >= r.minYards && yardsToGo <= r.maxYards
  );
  
  if (!range) return 0.20; // Default for very long attempts
  
  let probability = range.basePercent;
  
  // Apply team strength adjustments
  probability *= TEAM_STRENGTH_MULTIPLIERS.offense[offenseStrength];
  probability *= TEAM_STRENGTH_MULTIPLIERS.defense[defenseStrength];
  
  // Cap at reasonable bounds
  return Math.min(Math.max(probability, 0.05), 0.95);
}
