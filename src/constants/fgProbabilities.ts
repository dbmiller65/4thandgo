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
    maxDistance: 29,
    nflMakePercent: 0.96,
    cfbMakePercent: 0.91,
    notes: 'Near-certain'
  },
  {
    minDistance: 30,
    maxDistance: 39,
    nflMakePercent: 0.88,
    cfbMakePercent: 0.82,
    notes: 'High confidence'
  },
  {
    minDistance: 40,
    maxDistance: 44,
    nflMakePercent: 0.78,
    cfbMakePercent: 0.71,
    notes: 'Moderate'
  },
  {
    minDistance: 45,
    maxDistance: 49,
    nflMakePercent: 0.65,
    cfbMakePercent: 0.58,
    notes: 'Coin flip zone'
  },
  {
    minDistance: 50,
    maxDistance: 54,
    nflMakePercent: 0.52,
    cfbMakePercent: 0.45,
    notes: 'Below 50/50 in CFB'
  },
  {
    minDistance: 55,
    maxDistance: 59,
    nflMakePercent: 0.38,
    cfbMakePercent: 0.31,
    notes: 'Low probability'
  },
  {
    minDistance: 60,
    maxDistance: 100,
    nflMakePercent: 0.20,
    cfbMakePercent: 0.15,
    notes: 'Almost never kick'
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
