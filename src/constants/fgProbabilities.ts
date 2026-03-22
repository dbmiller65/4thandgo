// Field Goal probability tables based on distance
// FG distance = yards to end zone + 17 (snap + hold distance)

export interface FGProbability {
  minDistance: number;
  maxDistance: number;
  nflMakePercent: number;
  cfbMakePercent: number;
  notes: string;
}

export const FG_PROBABILITIES: FGProbability[] = [
  {
    minDistance: 0,
    maxDistance: 19,
    nflMakePercent: 0.99,
    cfbMakePercent: 0.98,
    notes: 'Nearly automatic (PAT range)'
  },
  {
    minDistance: 20,
    maxDistance: 24,
    nflMakePercent: 0.97,
    cfbMakePercent: 0.95,
    notes: 'Chip shot, expected make'
  },
  {
    minDistance: 25,
    maxDistance: 29,
    nflMakePercent: 0.95,
    cfbMakePercent: 0.91,
    notes: 'Short range, high confidence'
  },
  {
    minDistance: 30,
    maxDistance: 34,
    nflMakePercent: 0.92,
    cfbMakePercent: 0.85,
    notes: 'Comfortable for most college kickers'
  },
  {
    minDistance: 35,
    maxDistance: 39,
    nflMakePercent: 0.88,
    cfbMakePercent: 0.78,
    notes: 'Routine, but more variance than NFL'
  },
  {
    minDistance: 40,
    maxDistance: 44,
    nflMakePercent: 0.82,
    cfbMakePercent: 0.69,
    notes: 'Mid-range; talent gap shows here'
  },
  {
    minDistance: 45,
    maxDistance: 49,
    nflMakePercent: 0.73,
    cfbMakePercent: 0.58,
    notes: 'Noticeable miss risk; coach\'s gamble'
  },
  {
    minDistance: 50,
    maxDistance: 54,
    nflMakePercent: 0.62,
    cfbMakePercent: 0.45,
    notes: 'Coin-flip; only stronger programs attempt'
  },
  {
    minDistance: 55,
    maxDistance: 59,
    nflMakePercent: 0.47,
    cfbMakePercent: 0.30,
    notes: 'Rare attempt; elite leg required'
  },
  {
    minDistance: 60,
    maxDistance: 64,
    nflMakePercent: 0.28,
    cfbMakePercent: 0.14,
    notes: 'Hail Mary territory'
  },
  {
    minDistance: 65,
    maxDistance: 100,
    nflMakePercent: 0.10,
    cfbMakePercent: 0.05,
    notes: 'FBS record — Ove Johansson, Abilene Christian, 1976'
  }
];

export function getFGProbability(yardsToEndzone: number, league: 'NFL' | 'CFB'): number {
  const fgDistance = yardsToEndzone + 17;
  
  const range = FG_PROBABILITIES.find(
    r => fgDistance >= r.minDistance && fgDistance <= r.maxDistance
  );
  
  if (!range) return 0;
  
  return league === 'NFL' ? range.nflMakePercent : range.cfbMakePercent;
}

export function getFGDistance(yardsToEndzone: number): number {
  return yardsToEndzone + 17;
}
