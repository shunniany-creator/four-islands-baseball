import json
import random
from dataclasses import dataclass

@dataclass
class Player:
    name: str
    league: str        # "pro" | "industrial" | "college"
    route: str         # "pro_direct" | "college_4_pro" | "industrial_direct"
    age: int = 18
    ovr: float = 45.0
    conditioning: float = 70.0  # 養生 C_t
    fatigue: float = 0.0
    savings: float = 0.0

LEAGUE_BASE_FATIGUE = {"pro": 1.3, "industrial": 1.0, "college": 0.7}
LEAGUE_BASE_PAY = {"pro": 120.0, "industrial": 65.0, "college": 15.0}

def calc_bonus(round_pick: int, econ_factor: float, route_ovr_factor: float, award_mult: float = 1.0) -> float:
    base_pick = {1: 1.0, 2: 0.7, 3: 0.45, 4: 0.3}.get(round_pick, 0.2)
    return round(220.0 * base_pick * econ_factor * route_ovr_factor * award_mult, 1)

def step_season(p: Player, games_played: int, perf_mult: float = 1.0, rng: random.Random = random) -> None:
    # 1. 有出賽才逐場累加疲勞
    if games_played > 0:
        p.fatigue += games_played * LEAGUE_BASE_FATIGUE[p.league]

    # 2. 薪資（依能力與成績動態調整）
    salary = LEAGUE_BASE_PAY[p.league] * (1.0 + 0.025 * max(0.0, p.ovr - 45.0)) * perf_mult
    p.savings += salary

    # 3. 成長／退化（32 歲起統一退化，養生同步扣點）
    if p.age < 32:
        growth = rng.uniform(3.5, 6.0) if p.league != "pro" else rng.uniform(2.5, 5.0)
        if p.league == "industrial":
            growth += 1.0  # 每季（一週）隨機 +1 能力值調味
        p.ovr = min(100.0, p.ovr + growth)
    else:
        decay = 1.5 + max(0.0, (p.age - 32) * 0.4) - (p.conditioning * 0.01)
        decay = max(0.2, decay)
        p.conditioning = max(10.0, p.conditioning - 2.0)
        # 32 歲後社會人隨機 +1 僅作局部止血
        止血 = 0.5 if p.league == "industrial" else 0.0
        p.ovr = max(20.0, p.ovr - decay + 止血)

    # 4. 休賽季疲勞部分回收、不歸零 + 年齡 +1
    p.fatigue *= 0.6
    p.age += 1

if __name__ == "__main__":
    with open("config/opening_spec.json", "r", encoding="utf-8") as f:
        spec = json.load(f)

    rng = random.Random(42)
    roster = [
        Player("A_直衝職棒", "pro", "pro_direct"),
        Player("B_社會人線", "industrial", "industrial_direct"),
        Player("C_大學線", "college", "college_4_pro"),
    ]
    roster[0].savings += calc_bonus(round_pick=1, econ_factor=1.0, route_ovr_factor=1.15)

    for season in range(1, 7):
        for p in roster:
            games = {"pro": 20, "industrial": 20, "college": 18}[p.league]
            step_season(p, games_played=games, perf_mult=1.0, rng=rng)
        print(f"S{season}: " + " | ".join(
            f"{p.name} OVR={p.ovr:.1f} 疲勞={p.fatigue:.1f} 存款={p.savings:.0f}"
            for p in roster
        ))
