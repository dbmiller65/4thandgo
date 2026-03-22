import { getFGProbability, getFGDistance } from '../constants/fgProbabilities';
import { getConversionProbability, TeamStrength } from '../constants/conversionRates';
import { Decision, Confidence, ScoreStatus, Quarter } from '../store/useGameStore';

export interface GameScenario {
  league: 'NFL' | 'CFB';
  yardsToEndzone: number;
  yardsToGo: number;
  scoreStatus: ScoreStatus;
  pointDifferential: number;
  quarter: Quarter;
  minutesRemaining: number;
  timeoutsRemaining: number;
  offenseStrength: TeamStrength;
  defenseStrength: TeamStrength;
}

export interface RecommendationResult {
  decision: Decision;
  confidence: Confidence;
  headline: string;
  reasons: string[];
  winProbabilities: {
    goForIt: number;
    fieldGoal: number;
    punt: number;
  };
  conversionProbability: number;
  fgMakeProbability: number;
}

// Base win probability estimates based on field position and score
function getBaseWinProbability(
  yardsToEndzone: number,
  scoreStatus: ScoreStatus,
  pointDiff: number,
  quarter: Quarter,
  minutesRemaining: number
): number {
  let baseWP = 0.50; // Start at 50% for tied game
  
  // Adjust for score
  if (scoreStatus === 'winning') {
    baseWP = 0.50 + (pointDiff * 0.03); // ~3% per point
  } else if (scoreStatus === 'losing') {
    baseWP = 0.50 - (pointDiff * 0.03);
  }
  
  // Late game adjustments
  const isLateGame = (quarter === 'Q4' || quarter === 'OT') && minutesRemaining < 4;
  if (isLateGame) {
    if (scoreStatus === 'losing') {
      baseWP *= 0.7; // Trailing late is worse
    } else if (scoreStatus === 'winning') {
      baseWP = Math.min(baseWP * 1.2, 0.95); // Leading late is better
    }
  }
  
  return Math.min(Math.max(baseWP, 0.05), 0.95);
}

// Calculate expected win probability for going for it
function calculateGoForItWP(
  scenario: GameScenario,
  baseWP: number,
  conversionProb: number
): number {
  const { yardsToEndzone, scoreStatus, pointDifferential, quarter, minutesRemaining } = scenario;
  
  // WP if we convert (gain first down)
  const wpOnSuccess = Math.min(baseWP + 0.12, 0.95); // Significant boost
  
  // WP if we fail (turnover on downs)
  // Opponent gets ball at current spot
  const fieldPositionPenalty = yardsToEndzone < 40 ? 0.15 : 0.08;
  const wpOnFailure = Math.max(baseWP - fieldPositionPenalty, 0.05);
  
  // Late game trailing: going for it is often the only chance
  const isLateGameTrailing = 
    (quarter === 'Q4' || quarter === 'OT') && 
    minutesRemaining < 4 && 
    scoreStatus === 'losing';
  
  if (isLateGameTrailing) {
    // Punting essentially ends the game
    return conversionProb * wpOnSuccess + (1 - conversionProb) * Math.max(wpOnFailure, 0.02);
  }
  
  return conversionProb * wpOnSuccess + (1 - conversionProb) * wpOnFailure;
}

// Calculate expected win probability for field goal
function calculateFieldGoalWP(
  scenario: GameScenario,
  baseWP: number,
  fgMakeProb: number
): number {
  const { yardsToEndzone, scoreStatus, pointDifferential } = scenario;
  
  // WP if we make it (3 points scored)
  let wpOnMake = baseWP;
  if (scoreStatus === 'losing') {
    wpOnMake = Math.min(baseWP + (3 * 0.03), 0.85);
  } else if (scoreStatus === 'tied') {
    wpOnMake = Math.min(baseWP + 0.08, 0.85);
  } else {
    wpOnMake = Math.min(baseWP + 0.06, 0.90);
  }
  
  // WP if we miss
  // In NFL: opponent gets ball at spot of kick (line of scrimmage)
  // In CFB: opponent gets ball at spot of kick (different rule)
  const fgDistance = getFGDistance(yardsToEndzone);
  const missFieldPosition = scenario.league === 'NFL' ? yardsToEndzone : Math.max(yardsToEndzone, 20);
  
  const fieldPositionPenalty = missFieldPosition < 35 ? 0.12 : 0.06;
  const wpOnMiss = Math.max(baseWP - fieldPositionPenalty, 0.05);
  
  return fgMakeProb * wpOnMake + (1 - fgMakeProb) * wpOnMiss;
}

// Calculate expected win probability for punt
function calculatePuntWP(
  scenario: GameScenario,
  baseWP: number
): number {
  const { yardsToEndzone, scoreStatus, pointDifferential, quarter, minutesRemaining } = scenario;
  
  // Average punt: ~45 yards, net ~40 after return
  const avgPuntNet = 40;
  const opponentFieldPosition = Math.min(yardsToEndzone + avgPuntNet, 99);
  
  // Field position value
  let wpAfterPunt = baseWP;
  
  if (opponentFieldPosition > 80) {
    // Pinned them deep - good for us
    wpAfterPunt = Math.min(baseWP + 0.06, 0.90);
  } else if (opponentFieldPosition > 60) {
    // Decent punt
    wpAfterPunt = baseWP + 0.02;
  } else {
    // Short punt - not much value
    wpAfterPunt = baseWP - 0.02;
  }
  
  // Late game trailing: punt essentially ends the game
  const isLateGameTrailing = 
    (quarter === 'Q4' || quarter === 'OT') && 
    minutesRemaining < 4 && 
    scoreStatus === 'losing' &&
    pointDifferential > 3;
  
  if (isLateGameTrailing) {
    wpAfterPunt = Math.min(wpAfterPunt * 0.3, 0.15); // Punt kills your chances
  }
  
  // Leading by multiple scores: punt is safer
  const isLeadingBig = scoreStatus === 'winning' && pointDifferential > 10;
  if (isLeadingBig) {
    wpAfterPunt = Math.min(wpAfterPunt * 1.15, 0.95);
  }
  
  return Math.min(Math.max(wpAfterPunt, 0.05), 0.95);
}

// Determine confidence level based on WP gap
function getConfidence(bestWP: number, secondBestWP: number): Confidence {
  const gap = bestWP - secondBestWP;
  
  if (gap > 0.05) return 'Strong recommendation';
  if (gap > 0.02) return 'Lean';
  return 'Borderline';
}

export function getRecommendation(scenario: GameScenario): RecommendationResult {
  const { league, yardsToEndzone, yardsToGo, scoreStatus, pointDifferential, quarter, minutesRemaining } = scenario;
  
  // Calculate probabilities
  const conversionProb = getConversionProbability(
    yardsToGo,
    scenario.offenseStrength,
    scenario.defenseStrength
  );
  
  const fgMakeProb = getFGProbability(yardsToEndzone, league);
  const fgDistance = getFGDistance(yardsToEndzone);
  
  // Determine best option based on probabilities and context
  let decision: Decision;
  let confidence: Confidence;
  
  // Field goals only possible from opponent territory (yardsToEndzone <= 50)
  const canKickFG = yardsToEndzone <= 50;
  const isLateGame = (quarter === 'Q4' || quarter === 'OT') && minutesRemaining < 4;
  const isCriticalTime = (quarter === 'Q4' || quarter === 'OT') && minutesRemaining <= 2;
  const isTrailing = scoreStatus === 'losing';
  
  // Late game trailing - must score
  if (isCriticalTime && isTrailing && canKickFG && fgMakeProb >= 0.10) {
    // With <2 minutes and trailing, any FG attempt is better than punting (game over)
    decision = 'KICK FIELD GOAL';
    confidence = fgMakeProb >= 0.50 ? 'Strong recommendation' : fgMakeProb >= 0.30 ? 'Lean' : 'Borderline';
  } else if (canKickFG && fgMakeProb >= 0.70) {
    // High-percentage FG - usually kick it
    decision = 'KICK FIELD GOAL';
    confidence = fgMakeProb >= 0.85 ? 'Strong recommendation' : 'Lean';
  } else if (canKickFG && fgMakeProb >= 0.55 && conversionProb < 0.50) {
    // Decent FG, low conversion rate
    decision = 'KICK FIELD GOAL';
    confidence = 'Lean';
  } else if (conversionProb >= 0.60 || (isLateGame && isTrailing && yardsToGo <= 5)) {
    // High conversion probability OR late game desperation
    decision = 'GO FOR IT';
    confidence = conversionProb >= 0.70 ? 'Strong recommendation' : 'Lean';
  } else if (yardsToGo >= 7 && conversionProb < 0.40 && (!canKickFG || fgMakeProb < 0.50)) {
    // Long yardage, low conversion, can't kick FG reliably
    decision = 'PUNT';
    confidence = 'Lean';
  } else if (canKickFG && fgMakeProb >= 0.45) {
    // Borderline FG
    decision = 'KICK FIELD GOAL';
    confidence = 'Borderline';
  } else if (conversionProb >= 0.45) {
    // Borderline conversion
    decision = 'GO FOR IT';
    confidence = 'Borderline';
  } else {
    // Default to punt
    decision = 'PUNT';
    confidence = 'Borderline';
  }
  
  // Generate headline
  const fieldSide = yardsToEndzone <= 50 ? "opponent's" : 'own';
  const yardNumber = yardsToEndzone <= 50 ? yardsToEndzone : 100 - yardsToEndzone;
  const headline = `At the ${fieldSide} ${yardNumber} with 4th-and-${yardsToGo}.`;
  
  // Generate reasons
  const reasons = generateReasons(scenario, decision, conversionProb, fgMakeProb, fgDistance);
  
  return {
    decision,
    confidence,
    headline,
    reasons,
    winProbabilities: {
      goForIt: 0,
      fieldGoal: 0,
      punt: 0
    },
    conversionProbability: Math.round(conversionProb * 100),
    fgMakeProbability: Math.round(fgMakeProb * 100)
  };
}

// Generate explanation reasons based on the decision
function generateReasons(
  scenario: GameScenario,
  decision: Decision,
  conversionProb: number,
  fgMakeProb: number,
  fgDistance: number
): string[] {
  const { yardsToGo, scoreStatus, pointDifferential, quarter, minutesRemaining, offenseStrength } = scenario;
  const reasons: string[] = [];
  
  const isLateGame = (quarter === 'Q4' || quarter === 'OT') && minutesRemaining < 4;
  
  if (decision === 'GO FOR IT') {
    if (fgMakeProb < 0.60) {
      reasons.push(`A ${fgDistance}-yard field goal converts only ${Math.round(fgMakeProb * 100)}% of the time — not worth the risk.`);
    }
    
    if (isLateGame && scoreStatus === 'losing') {
      reasons.push(`With ${minutesRemaining} minutes left and trailing by ${pointDifferential}, a punt effectively ends your chances.`);
    }
    
    if (offenseStrength === 'elite' || offenseStrength === 'above-average') {
      reasons.push(`Your offense has been moving the ball well — trust them to get ${yardsToGo} yard${yardsToGo > 1 ? 's' : ''}.`);
    }
    
    if (conversionProb > 0.55) {
      reasons.push(`Analytics models show going for it here adds significant value to your win probability.`);
    }
    
    if (reasons.length === 0) {
      reasons.push(`Converting ${yardsToGo} yard${yardsToGo > 1 ? 's' : ''} gives you the best chance to win this game.`);
    }
  }
  
  if (decision === 'KICK FIELD GOAL') {
    const isCriticalTime = (quarter === 'Q4' || quarter === 'OT') && minutesRemaining <= 2;
    
    if (isCriticalTime && scoreStatus === 'losing') {
      reasons.push(`With ${minutesRemaining} minute${minutesRemaining !== 1 ? 's' : ''} left and trailing, you MUST attempt points — punting ends the game.`);
      if (fgMakeProb < 0.40) {
        reasons.push(`Even at ${Math.round(fgMakeProb * 100)}% from ${fgDistance} yards, this is your only chance to score.`);
      } else {
        reasons.push(`At ${fgDistance} yards, your kicker converts this ${Math.round(fgMakeProb * 100)}% of the time — take the points.`);
      }
    } else {
      reasons.push(`At ${fgDistance} yards, your kicker should convert this ${Math.round(fgMakeProb * 100)}% of the time — take the points.`);
      
      if (scoreStatus === 'losing' && pointDifferential <= 7) {
        reasons.push('Three points here keeps you within one score and maintains pressure.');
      }
    }
    
    if (conversionProb < 0.45 && !(isCriticalTime && scoreStatus === 'losing')) {
      reasons.push('The risk of a failed conversion giving your opponent a short field outweighs the reward.');
    }
  }
  
  if (decision === 'PUNT') {
    // Always mention FG distance and probability when discussing field goals
    if (fgMakeProb > 0 && fgMakeProb < 0.65) {
      let fgDescription = 'uncertain';
      if (fgMakeProb >= 0.50) fgDescription = 'coin-flip';
      else if (fgMakeProb >= 0.38) fgDescription = 'low-percentage';
      else fgDescription = 'long-shot';
      
      reasons.push(`A ${fgDistance}-yard field goal is only ${Math.round(fgMakeProb * 100)}% — too ${fgDescription} to risk it here.`);
    }
    
    if (yardsToGo > 5) {
      reasons.push(`With ${yardsToGo} yards to go, conversion probability drops to around ${Math.round(conversionProb * 100)}% — the field position swap is worth it.`);
    }
    
    if (scoreStatus === 'winning') {
      reasons.push("You're leading — protect the ball and make your opponent drive the full field.");
    }
    
    if (conversionProb < 0.40) {
      reasons.push('Pinning them deep in their own territory is worth more than the low-percentage conversion here.');
    }
  }
  
  return reasons.slice(0, 3); // Max 3 reasons
}
