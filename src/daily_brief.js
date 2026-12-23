export function buildDailyHeadline({ streakTeam = "紐約條紋帝國", streakCount = 2, isLoseStreak = true }) {
  const kind = isLoseStreak ? "連敗" : "連勝";
  return {
    badge: `頭條・${kind}`,
    title: `${streakTeam}已經 ${streakCount} ${kind}，今天力求止${isLoseStreak ? "敗" : "血"}`
  };
}

export function formatMatchLog(entry) {
  const loc = entry.isHome ? "vs" : "@";
  const pitchNote = entry.innings > 0
    ? `${entry.innings} 局・${entry.so ?? 0} 三振${entry.save ? "・救援成功" : ""}`
    : "沒有登板";
  return `${entry.result} ${loc} ${entry.opponent} ${entry.score}｜${pitchNote}｜+${entry.gp ?? 2} GP`;
}
