export function buildSampleSchedule(teams = []) {
  const list = teams.length >= 4 ? teams : [
    { name: "蒼藍騎士團", island: "fanshu" },
    { name: "紐約條紋帝國", island: "burger" },
    { name: "北海鬥士隊", island: "porkcutlet" },
    { name: "江南雙星", island: "kimchi" }
  ];
  return [
    { matchId: "M01", round: "第1週", away: list[0].name, home: list[1].name, isInternationalCup: false, status: "可看賽" },
    { matchId: "M02", round: "第2週", away: list[2].name, home: list[0].name, isInternationalCup: false, status: "已完賽" },
    { matchId: "INT01", round: "四島盃", away: list[0].name, home: list[3].name, isInternationalCup: true, status: "國際賽（無教練技能）" }
  ];
}

export function getMyMatches(schedule, myTeam) {
  if (!myTeam) return [];
  return schedule.filter(m => m.away === myTeam || m.home === myTeam);
}
