const ROUND_BASE = { 1: 1.0, 2: 0.7, 3: 0.45, 4: 0.3 };
const LEAGUE_BASE_SALARY = { pro: 120, industrial: 65, college: 15 };

export function calcSigningBonus({ round = 1, economyFactor = 1.0, routeFactor = 1.0, awardMult = 1.0 }) {
  const r = ROUND_BASE[round] ?? 0.2;
  return Number((220 * r * economyFactor * routeFactor * awardMult).toFixed(1));
}

export function calcJumpGraduationBonus({ missedYears = 0, perYearValue = 18 }) {
  return Math.max(0, missedYears) * perYearValue;
}

export function calcSeasonSalary({ league = "pro", ovr = 45, perfMult = 1.0, economyFactor = 1.0 }) {
  const base = LEAGUE_BASE_SALARY[league] ?? 65;
  const ovrFactor = 1 + 0.025 * Math.max(0, ovr - 45);
  return Number((base * ovrFactor * perfMult * economyFactor).toFixed(1));
}
