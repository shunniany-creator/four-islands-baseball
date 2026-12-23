export const FATIGUE_ORDER = ["pro", "industrial", "college"];
export const FATIGUE_BASE_PER_GAME = {
  pro: 1.3,
  industrial: 1.0,
  college: 0.7,
};

export function resolveManagerSkills(team, { isInternationalCup = false } = {}) {
  if (!team) return { active: false, buff: "無", debuff: "無", reason: "未選隊" };
  if (isInternationalCup) {
    return {
      active: false,
      buff: "【國際賽停用】",
      debuff: "【國際賽停用】",
      reason: "國際賽期間強制停用總教練技能",
    };
  }
  return {
    active: true,
    buff: team.buff || "未設定正面技能",
    debuff: team.debuff || "未設定負面技能",
    reason: "例行賽／母隊技能生效",
  };
}

export function stepSeasonPlayer(player, gamesPlayed = 20, rng = Math.random) {
  const league = player.league || "pro";
  const next = { ...player };

  if (gamesPlayed > 0) {
    next.fatigue = (next.fatigue || 0) + gamesPlayed * (FATIGUE_BASE_PER_GAME[league] ?? 1.0);
  }

  if ((next.age ?? 18) < 32) {
    const baseGain = league === "pro" ? 3.5 : 4.5;
    const bonus = league === "industrial" ? 1.0 : 0.0; // 每季（一週）隨機 +1 調味
    const gain = Math.min(10, baseGain + bonus + rng() * 1.5);
    next.ovr = Math.min(100, Number(((next.ovr ?? 45) + gain).toFixed(1)));
  } else {
    const overAge = next.age - 32;
    const cond = next.conditioning ?? 70;
    const decay = Math.max(0.2, 1.5 + overAge * 0.4 - cond * 0.01);
    const industrialHemostasis = league === "industrial" ? 0.5 : 0.0;
    next.conditioning = Math.max(10, Number((cond - 2.0).toFixed(1)));
    next.ovr = Math.max(20, Number(((next.ovr ?? 45) - decay + industrialHemostasis).toFixed(1)));
  }

  next.fatigue = Number(((next.fatigue || 0) * 0.6).toFixed(2));
  next.age = (next.age ?? 18) + 1;
  return next;
}
