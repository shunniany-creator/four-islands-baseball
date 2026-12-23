import { BATTER_HAND_MODS, PITCH_STYLE_MODS } from "./handedness_and_pitch.js";

export function buildPlayerProfile({
  name = "",
  team = "",
  role = "pitcher", // "pitcher" | "batter"
  throwsHand = "R",
  pitchStyle = "three_quarter",
  pitches = [],
  position = "SS",
  batsHand = "R",
  maxPitches = 4,
} = {}) {
  const cleanName = String(name || "").trim() || "未命名球員";
  const normalizedRole = role === "batter" ? "batter" : "pitcher";

  if (normalizedRole === "pitcher") {
    const uniquePitches = [...new Set(Array.isArray(pitches) ? pitches : [])].slice(0, maxPitches);
    return {
      role: "pitcher",
      name: cleanName,
      team,
      throwsHand,
      pitchStyle,
      pitches: uniquePitches,
      styleMods: PITCH_STYLE_MODS[pitchStyle] || PITCH_STYLE_MODS.three_quarter,
    };
  }

  return {
    role: "batter",
    name: cleanName,
    team,
    position,
    batsHand,
    handMods: BATTER_HAND_MODS[batsHand] || BATTER_HAND_MODS.R,
  };
}
