export const BATTER_HAND_MODS = {
  R: { PWR: 0, CON: 0, EYE: 0, SPD: 0, FLD: 0, ARM: 0 },
  L: { CON: 0.8, EYE: -0.8 },
  S: { PWR: 0.8, CLU_NOTE: -0.8 } // 左右開弓：力量 +0.8、抗壓 -0.8
};

export const PITCH_STYLE_MODS = {
  three_quarter: { VEL_KMH: -1, STU: 0, CTL: 0, BRK: 0, STA: 0, weight: 1.0 },
  overhand:      { VEL_KMH: 0,  STU: 0.8, CTL: 0, BRK: 0, STA: -0.8, weight: 1.0 },
  sidearm:       { VEL_KMH: -3, STU: -0.8, CTL: 0, BRK: 1.6, STA: 0, weight: 1.25, sameSideBonus: 0.1 },
  submarine:     { VEL_KMH: -5, STU: 0, CTL: 0.8, BRK: 1.2, STA: -0.8, weight: 1.25 }
};

export function getPitchModifiers(style = "three_quarter", sameSide = false) {
  const base = PITCH_STYLE_MODS[style] || PITCH_STYLE_MODS.three_quarter;
  const extraSuppress = style === "sidearm" && sameSide ? (base.sameSideBonus || 0) : 0;
  return { ...base, extraSuppress };
}
