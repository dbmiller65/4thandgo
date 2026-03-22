import { getRecommendation as getNFLRecommendation, GameScenario, RecommendationResult } from './nflModel';

// CFB-specific adjustments to the NFL model
// Main differences:
// 1. Missed FG: opponent gets ball at spot of kick (not line of scrimmage)
// 2. FG accuracy: already adjusted in fgProbabilities.ts (5-8% lower)
// 3. Conversion rates: slight upward adjustment for short yardage

export function getRecommendation(scenario: GameScenario): RecommendationResult {
  // Use the NFL model as base - it already handles CFB via the league parameter
  // The main logic differences are already baked into the probability tables
  
  const result = getNFLRecommendation(scenario);
  
  // CFB-specific reason adjustments
  if (scenario.league === 'CFB') {
    result.reasons = result.reasons.map(reason => {
      // Adjust FG miss language for CFB rule
      if (reason.includes('field goal converts only')) {
        return reason + ' In college, a miss gives them the ball at the spot of the kick.';
      }
      return reason;
    });
  }
  
  return result;
}
