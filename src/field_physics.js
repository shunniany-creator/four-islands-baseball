export const BASES_XY = {
  home: [320, 365],
  "1B": [485, 245],
  "2B": [320, 145],
  "3B": [155, 245],
  pitcher: [320, 265],
};

export const FIELDER_POS = {
  P: [320, 265],
  C: [320, 388],
  "1B": [468, 250],
  "2B": [400, 185],
  "3B": [172, 250],
  SS: [240, 185],
  LF: [165, 115],
  CF: [320, 78],
  RF: [475, 115],
};

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function samplePolyline(points, t) {
  if (!Array.isArray(points) || points.length === 0) return BASES_XY.home;
  if (points.length === 1) return points[0];
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (points.length - 1);
  const idx = Math.min(points.length - 2, Math.floor(scaled));
  const frac = scaled - idx;
  return [
    lerp(points[idx][0], points[idx + 1][0], frac),
    lerp(points[idx][1], points[idx + 1][1], frac),
  ];
}

export function createPlayTimeline({ hitType = "ground", outcome = "out_1b" } = {}) {
  const isHr = outcome === "hr";
  const isExtra = outcome === "double" || outcome === "triple";
  const isHit = isHr || isExtra || outcome === "single";

  const catchPos =
    hitType === "fly"
      ? (isHr ? [320, 30] : [450, 115])
      : [480, 250];

  const throwTarget = isHit ? null : "1B";

  const runnerPath = isHr
    ? [BASES_XY.home, BASES_XY["1B"], BASES_XY["2B"], BASES_XY["3B"], BASES_XY.home]
    : outcome === "triple"
      ? [BASES_XY.home, BASES_XY["1B"], BASES_XY["2B"], BASES_XY["3B"]]
      : isExtra
        ? [BASES_XY.home, BASES_XY["1B"], BASES_XY["2B"]]
        : [BASES_XY.home, BASES_XY["1B"]];

  const callText = isHr
    ? "全壘打！"
    : outcome === "triple"
      ? "三壘安打！"
      : isExtra
        ? "二壘安打！"
        : outcome === "single"
          ? "一壘安打！"
          : "出局";

  return {
    durations: { pitch: 0.45, hit: 0.55, throw: throwTarget ? 0.45 : 0.1 },
    hitType,
    catchPos,
    throwTarget,
    runnerPath,
    callText,
  };
}
