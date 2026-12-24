export const STAT_KEYS = {
  batter: ["PWR", "CON", "EYE", "SPD", "FLD", "ARM"],
  pitcher: ["VEL", "STU", "CTL", "BRK", "STA", "CLU"],
  common: ["REC", "DUR"],
};

export const STAT_LABELS = {
  PWR: "力量",
  CON: "打擊",
  EYE: "選球",
  SPD: "速度",
  FLD: "守備",
  ARM: "臂力",
  VEL: "球速",
  STU: "球威",
  CTL: "控球",
  BRK: "變化",
  STA: "耐力",
  CLU: "抗壓",
  REC: "身體",
  DUR: "養生",
};

export const FATIGUE_PER_GAME = {
  pro: 1.3,
  industrial: 1.0,
  college: 0.7,
};

export const TRAINING_MENU = {
  pitcher: [
    { id: "vel_drill", label: "球速特訓", apCost: 2, fatigueGain: 2.2, gains: { VEL: 2, REC: 0.4 } },
    { id: "stu_drill", label: "球威強化", apCost: 2, fatigueGain: 2.0, gains: { STU: 2 } },
    { id: "ctl_drill", label: "控球修正", apCost: 1, fatigueGain: 1.2, gains: { CTL: 2 } },
    { id: "brk_drill", label: "變化球磨合", apCost: 2, fatigueGain: 1.6, gains: { BRK: 2 } },
    { id: "sta_drill", label: "耐力跑課", apCost: 1, fatigueGain: 1.8, gains: { STA: 2, REC: 0.5 } },
    { id: "clu_drill", label: "高壓模擬", apCost: 1, fatigueGain: 1.4, gains: { CLU: 2 } },
  ],
  batter: [
    { id: "pwr_drill", label: "力量打擊", apCost: 2, fatigueGain: 2.0, gains: { PWR: 2 } },
    { id: "con_drill", label: "打擊手感", apCost: 1, fatigueGain: 1.2, gains: { CON: 2 } },
    { id: "eye_drill", label: "選球判讀", apCost: 1, fatigueGain: 1.0, gains: { EYE: 2 } },
    { id: "spd_drill", label: "跑壘衝刺", apCost: 1, fatigueGain: 1.6, gains: { SPD: 2, REC: 0.3 } },
    { id: "fld_drill", label: "守備腳步", apCost: 1, fatigueGain: 1.4, gains: { FLD: 2 } },
    { id: "arm_drill", label: "傳球臂力", apCost: 1, fatigueGain: 1.5, gains: { ARM: 2 } },
  ],
  conditioning: [
    { id: "rec_care", label: "身體恢復（REC）", apCost: 1, fatigueGain: -1.5, gains: { REC: 1.2 } },
    { id: "dur_care", label: "養生保養（DUR）", apCost: 1, fatigueGain: -1.0, gains: { DUR: 1.2 } },
  ],
};

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function round1(val) {
  return Math.round(val * 10) / 10;
}

export function getTrainingMenu(role = "pitcher") {
  const list = TRAINING_MENU[role] || TRAINING_MENU.pitcher;
  return [...list, ...TRAINING_MENU.conditioning];
}

export function ensureStats(role = "pitcher", stats = {}) {
  const roleKeys = STAT_KEYS[role] || STAT_KEYS.pitcher;
  const base = {};
  for (const k of roleKeys) base[k] = 55;
  for (const k of STAT_KEYS.common) base[k] = 55;
  return { ...base, ...stats };
}

export function applyTraining(player, drillId, rng = Math.random) {
  const role = player.role === "batter" ? "batter" : "pitcher";
  const menu = getTrainingMenu(role);
  const drill = menu.find((d) => d.id === drillId);
  if (!drill) return { ok: false, reason: "找不到訓練項目", player };

  const ap = player.actionPoints ?? 0;
  if (ap < drill.apCost) return { ok: false, reason: "行動點不足", player };

  const stats = ensureStats(role, player.stats);
  const fatigue = clamp((player.fatigue ?? 0) + drill.fatigueGain, 0, 100);
  const fatigueFactor = fatigue >= 75 ? 0.6 : fatigue >= 45 ? 0.85 : 1.0;

  const gainsApplied = {};
  for (const [key, baseGain] of Object.entries(drill.gains || {})) {
    const jitter = 0.85 + rng() * 0.3;
    const delta = round1(Math.max(0.2, baseGain * fatigueFactor * jitter));
    const prev = stats[key] ?? 50;
    const next = clamp(round1(prev + delta), 1, 100);
    stats[key] = next;
    gainsApplied[key] = round1(next - prev);
  }

  return {
    ok: true,
    drill,
    gainsApplied,
    player: {
      ...player,
      role,
      actionPoints: ap - drill.apCost,
      fatigue,
      stats,
    },
  };
}

export function applyGameFatigue(player, tier = "pro") {
  const add = FATIGUE_PER_GAME[tier] ?? FATIGUE_PER_GAME.pro;
  return {
    ...player,
    fatigue: clamp(round1((player.fatigue ?? 0) + add), 0, 100),
  };
}

export function applyOffseasonRecovery(player, ratio = 0.4) {
  const nextFatigue = round1((player.fatigue ?? 0) * (1 - ratio));
  return {
    ...player,
    fatigue: clamp(nextFatigue, 0, 100),
  };
}

/**
 * 32 歲起算退化（-1 / -2），35 歲明顯退化（-2 / -3）。
 * DUR 影響豁免機率與扣點幅度，但 DUR 本身也會一起納入扣點（設地板 20 防呆）。
 */
export function applyAgingStep(player, rng = Math.random) {
  const age = player.age ?? 18;
  const role = player.role === "batter" ? "batter" : "pitcher";
  const stats = ensureStats(role, player.stats);

  if (age < 32) {
    return { skipped: true, reason: "未滿 32 歲", deltas: {}, player: { ...player, stats } };
  }

  const dur = stats.DUR ?? 50;
  const isLate = age >= 35;
  const exemptChance = clamp((dur - 45) / 160, 0.05, 0.35);
  if (rng() < exemptChance) {
    return { skipped: true, reason: "養生豁免當季退化", deltas: {}, player: { ...player, stats } };
  }

  const range = isLate ? [2, 3] : [1, 2];
  const keysToCheck = [...(STAT_KEYS[role] || []), "REC", "DUR"];
  const deltas = {};

  for (const key of keysToCheck) {
    const floor = key === "DUR" ? 20 : 1;
    const rawDrop = range[0] + (rng() < (dur >= 75 ? 0.25 : 0.65) ? range[1] - range[0] : 0);
    const prev = stats[key] ?? 50;
    const next = Math.max(floor, round1(prev - rawDrop));
    stats[key] = next;
    deltas[key] = round1(next - prev);
  }

  return {
    skipped: false,
    isLate,
    deltas,
    player: {
      ...player,
      stats,
    },
  };
}
