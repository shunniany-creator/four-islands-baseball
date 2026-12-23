export function buildDailyHeadline({
  streakTeam,
  streakCount = 0,
  isLoseStreak = true,
  fallbackTitle = "今日四島報：等待賽程與戰績資料",
} = {}) {
  if (!streakTeam || streakCount <= 0) {
    return { badge: "頭條", title: fallbackTitle };
  }
  const kind = isLoseStreak ? "連敗" : "連勝";
  const action = isLoseStreak ? "止敗" : "延續氣勢";
  return {
    badge: `頭條・${kind}`,
    title: `${streakTeam}已 ${streakCount} ${kind}，今日力求${action}`,
  };
}

export function formatMatchLog(entry = {}) {
  const loc = entry.isHome ? "vs" : "@";
  const opp = entry.opponent || "對手";
  const res = entry.result || "未完賽";
  const score = entry.score || "--";
  const pitchNote = entry.innings > 0
    ? `${entry.innings} 局・${entry.so ?? 0} 三振${entry.save ? "・救援成功" : ""}`
    : "未登板";
  const gp = Number.isFinite(entry.gp) ? `｜+${entry.gp} GP` : "";
  return `${res} ${loc} ${opp} ${score}｜${pitchNote}${gp}`;
}
