import { BATTER_HAND_MODS, getPitchModifiers } from "./handedness_and_pitch.js";
import { createPlayTimeline } from "./field_physics.js";

export function simulateAtBat({
  pitchCatalog = [],
  pitchStyle = "three_quarter",
  throwsHand = "R",
  batsHand = "R",
  isInternationalCup = false,
  awayTeam = null,
  homeTeam = null,
  rng = Math.random,
} = {}) {
  const pool = pitchCatalog.length ? pitchCatalog : [{ id: "four_seam", name: "四縫線速球", base_velo_offset: 0 }];
  const chosenPitch = pool[Math.floor(rng() * pool.length)];

  const sameSide = throwsHand === batsHand;
  const pitchMod = getPitchModifiers(pitchStyle, sameSide);
  const batterMod = BATTER_HAND_MODS[batsHand] || BATTER_HAND_MODS.R;

  const skillPenalty = isInternationalCup ? 0 : 0.03;
  const activeCoachNote = isInternationalCup
    ? "國際賽技能停用"
    : `${awayTeam?.name || "客隊"}／${homeTeam?.name || "主隊"}技能生效`;

  // 依球種分類與投打對決權重決定球種彈道（滾地 / 平飛 / 飛球）
  const cat = chosenPitch.category || "fastball";
  let groundW = 0.44;
  let lineW = 0.28;
  let flyW = 0.28;

  if (cat === "sinker" || cat === "fork" || pitchStyle === "submarine" || pitchStyle === "sidearm") {
    groundW += 0.14;
    flyW -= 0.1;
    lineW -= 0.04;
  } else if (cat === "fastball" || pitchStyle === "overhand") {
    flyW += 0.09;
    groundW -= 0.07;
  }

  if (batsHand === "S") {
    lineW += 0.05;
    groundW -= 0.03;
  }
  if (sameSide && pitchMod.extraSuppress) {
    groundW += 0.06;
    flyW -= 0.06;
  }

  const totalW = Math.max(0.01, groundW + lineW + flyW);
  const r = rng() * totalW;
  const hitType = r < groundW ? "ground" : r < groundW + lineW ? "line" : "fly";

  // 依彈道與對決微調結果
  const roll = rng();
  let outcome = "out_1b";
  if (hitType === "ground") {
    if (roll < 0.18) outcome = "dp";
    else if (roll < 0.64) outcome = "out_1b";
    else outcome = "single";
  } else if (hitType === "line") {
    if (roll < 0.52) outcome = "single";
    else if (roll < 0.78) outcome = "double";
    else outcome = "out_1b";
  } else {
    const hrChance = (batterMod.PWR || 0) > 0 ? 0.17 : 0.11;
    if (roll < hrChance) outcome = "hr";
    else if (roll < hrChance + 0.24) outcome = "double";
    else outcome = "out_1b";
  }

  const baseVelo = 148 + (chosenPitch.base_velo_offset || 0) + (pitchMod.VEL_KMH || 0) - skillPenalty * 10;
  const pitchVelo = Number((baseVelo + (rng() * 5 - 2.5)).toFixed(1));
  const exitVelo = outcome === "out_1b" || outcome === "dp"
    ? Number((122 + rng() * 18).toFixed(1))
    : Number((142 + rng() * 26).toFixed(1));

  const timeline = createPlayTimeline({ hitType, outcome });
  const hitLabel = { ground: "滾地球", line: "平飛球", fly: "飛球" }[hitType];

  return {
    pitchName: chosenPitch.name,
    pitchVelo,
    exitVelo,
    hitType,
    hitLabel,
    outcome,
    timeline,
    summary: `${chosenPitch.name} ${pitchVelo}km/h → ${hitLabel}（初速 ${exitVelo}）→ ${timeline.callText}｜${activeCoachNote}`,
  };
}
