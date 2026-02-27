
export function calculatePollution( base_pollution_score, water_used, uses_detergent ) {

  let pollution = base_pollution_score;

  // Add detergent penalty
  if (uses_detergent) {
    pollution += 2;
  }

  // Add water usage impact
  pollution += water_used / 50;

  return Math.round(pollution * 10) / 10;
}
