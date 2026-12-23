export function filterReplayEvents(events, { mode = "full", playerId = null } = {}) {
  if (!Array.isArray(events)) return [];
  if (mode === "result") return [];
  if (mode === "player_only") {
    return events.filter(e => e.playerId === playerId || e.isEnding);
  }
  if (mode === "highlights") {
    return events.filter(e => e.isScoring || e.isExtraBaseHit || e.isEnding);
  }
  return events;
}

export function pruneReplays(replays, keepLatestN = 10) {
  if (!Array.isArray(replays)) return [];
  return replays.slice(-Math.max(1, keepLatestN));
}
