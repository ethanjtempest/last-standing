import { useState, useEffect } from "react";

const PL_TEAMS = [
  "Arsenal","Aston Villa","Bournemouth","Brentford","Brighton",
  "Chelsea","Crystal Palace","Everton","Fulham","Ipswich Town",
  "Leicester City","Liverpool","Manchester City","Manchester United",
  "Newcastle United","Nottingham Forest","Southampton","Tottenham",
  "West Ham United","Wolves"
];

const TEAM_COLORS = {
  "Arsenal": "#EF0107", "Aston Villa": "#95BFE5", "Bournemouth": "#DA291C",
  "Brentford": "#e30613", "Brighton": "#0057B8", "Chelsea": "#034694",
  "Crystal Palace": "#1B458F", "Everton": "#003399", "Fulham": "#CC0000",
  "Ipswich Town": "#0044A9", "Leicester City": "#003090", "Liverpool": "#C8102E",
  "Manchester City": "#6CABDD", "Manchester United": "#DA291C",
  "Newcastle United": "#241F20", "Nottingham Forest": "#DD0000",
  "Southampton": "#D71920", "Tottenham": "#132257",
  "West Ham United": "#7A263A", "Wolves": "#FDB913"
};

const TEAM_SHORT = {
  "Arsenal":"ARS","Aston Villa":"AVL","Bournemouth":"BOU","Brentford":"BRE",
  "Brighton":"BHA","Chelsea":"CHE","Crystal Palace":"CRY","Everton":"EVE",
  "Fulham":"FUL","Ipswich Town":"IPS","Leicester City":"LEI","Liverpool":"LIV",
  "Manchester City":"MCI","Manchester United":"MUN","Newcastle United":"NEW",
  "Nottingham Forest":"NFO","Southampton":"SOU","Tottenham":"TOT",
  "West Ham United":"WHU","Wolves":"WOL"
};

// Mock fixtures for demo
const generateFixtures = (round) => {
  const shuffled = [...PL_TEAMS].sort(() => Math.random() - 0.5);
  const fixtures = [];
  for (let i = 0; i < shuffled.length; i += 2) {
    fixtures.push({ home: shuffled[i], away: shuffled[i+1], result: null });
  }
  return fixtures;
};

const ADMIN_PASSWORD = "admin123";

const initialPlayers = [
  { id: 1, name: "James T.", paid: true, active: true, picks: {}, eliminated: null },
  { id: 2, name: "Sarah M.", paid: true, active: true, picks: {}, eliminated: null },
  { id: 3, name: "Liam O.", paid: false, active: true, picks: {}, eliminated: null },
  { id: 4, name: "Emma P.", paid: true, active: true, picks: {}, eliminated: null },
  { id: 5, name: "Rahul S.", paid: true, active: true, picks: {}, eliminated: null },
];

export default function App() {
  const [view, setView] = useState("home");
  const [players, setPlayers] = useState(initialPlayers);
  const [currentRound, setCurrentRound] = useState(1);
  const [fixtures, setFixtures] = useState({ 1: generateFixtures(1) });
  const [adminAuth, setAdminAuth] = useState(false);
  const [adminInput, setAdminInput] = useState("");
  const [adminError, setAdminError] = useState("");
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [playerName, setPlayerName] = useState("");
  const [notification, setNotification] = useState(null);
  const [activeTab, setActiveTab] = useState("fixtures");
  const [newPlayerName, setNewPlayerName] = useState("");

  const showNotif = (msg, type = "success") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const activePlayers = players.filter(p => p.active);
  const paidPlayers = players.filter(p => p.paid);
  const pot = paidPlayers.length * 10;

  const getPlayerPick = (playerId, round) => {
    const p = players.find(p => p.id === playerId);
    return p?.picks[round] || null;
  };

  const getUsedTeams = (playerId) => {
    const p = players.find(p => p.id === playerId);
    if (!p) return [];
    return Object.values(p.picks);
  };

  const makePickAsPlayer = (team) => {
    if (!selectedPlayer) return;
    const used = getUsedTeams(selectedPlayer.id);
    if (used.includes(team)) { showNotif("You've already used that team!", "error"); return; }
    const currentPick = getPlayerPick(selectedPlayer.id, currentRound);
    if (currentPick) { showNotif("You've already picked this round!", "error"); return; }
    setPlayers(prev => prev.map(p =>
      p.id === selectedPlayer.id
        ? { ...p, picks: { ...p.picks, [currentRound]: team } }
        : p
    ));
    showNotif(`Picked ${team} for Round ${currentRound}!`);
  };

  const setResult = (roundNum, fixtureIdx, homeScore, awayScore) => {
    setFixtures(prev => {
      const updated = { ...prev };
      updated[roundNum] = updated[roundNum].map((f, i) =>
        i === fixtureIdx ? { ...f, result: { home: homeScore, away: awayScore } } : f
      );
      return updated;
    });
  };

  const processRound = (roundNum) => {
    const roundFixtures = fixtures[roundNum];
    const allDone = roundFixtures.every(f => f.result !== null);
    if (!allDone) { showNotif("Set all results first!", "error"); return; }

    const winnerMap = {};
    roundFixtures.forEach(f => {
      if (f.result.home > f.result.away) winnerMap[f.home] = true;
      else if (f.result.away > f.result.home) winnerMap[f.away] = true;
    });

    setPlayers(prev => prev.map(p => {
      if (!p.active) return p;
      const pick = p.picks[roundNum];
      if (!pick || !winnerMap[pick]) {
        return { ...p, active: false, eliminated: roundNum };
      }
      return p;
    }));

    const nextRound = roundNum + 1;
    setFixtures(prev => ({ ...prev, [nextRound]: generateFixtures(nextRound) }));
    setCurrentRound(nextRound);
    showNotif(`Round ${roundNum} processed! Round ${nextRound} is now live.`);
  };

  const addPlayer = () => {
    if (!newPlayerName.trim()) return;
    const newP = {
      id: Date.now(), name: newPlayerName.trim(),
      paid: false, active: true, picks: {}, eliminated: null
    };
    setPlayers(prev => [...prev, newP]);
    setNewPlayerName("");
    showNotif(`${newP.name} added!`);
  };

  const togglePaid = (id) => {
    setPlayers(prev => prev.map(p => p.id === id ? { ...p, paid: !p.paid } : p));
  };

  const roundFixtures = fixtures[currentRound] || [];

  // ── STYLES ──
  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #0a0a0f; color: #f0f0f0; font-family: 'DM Sans', sans-serif; min-height: 100vh; }
    :root {
      --green: #00ff87; --dark: #0a0a0f; --card: #13131a;
      --border: #1e1e2e; --muted: #555570; --red: #ff4757;
    }
    .app { max-width: 430px; margin: 0 auto; min-height: 100vh; display: flex; flex-direction: column; position: relative; }
    .header { padding: 20px 20px 0; }
    .logo { font-family: 'Bebas Neue', sans-serif; font-size: 32px; letter-spacing: 2px; color: var(--green); line-height: 1; }
    .logo span { color: #fff; }
    .tagline { font-size: 11px; color: var(--muted); letter-spacing: 1px; text-transform: uppercase; margin-top: 2px; }
    .pot-bar { margin: 12px 20px 0; background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; }
    .pot-label { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: 1px; }
    .pot-value { font-family: 'Bebas Neue', sans-serif; font-size: 26px; color: var(--green); letter-spacing: 1px; }
    .pot-sub { font-size: 11px; color: var(--muted); }
    .round-badge { background: #1a1a2e; border: 1px solid var(--green); border-radius: 8px; padding: 6px 12px; text-align: right; }
    .round-num { font-family: 'Bebas Neue', sans-serif; font-size: 22px; color: var(--green); line-height: 1; }
    .round-lbl { font-size: 10px; color: var(--muted); text-transform: uppercase; }
    .nav { display: flex; gap: 4px; padding: 16px 20px 0; }
    .nav-btn { flex: 1; padding: 9px 4px; border-radius: 8px; border: 1px solid var(--border); background: transparent; color: var(--muted); font-family: 'DM Sans', sans-serif; font-size: 11px; font-weight: 600; cursor: pointer; text-transform: uppercase; letter-spacing: 0.5px; transition: all 0.15s; }
    .nav-btn.active { background: var(--green); color: #000; border-color: var(--green); }
    .content { flex: 1; padding: 16px 20px 100px; overflow-y: auto; }
    .section-title { font-family: 'Bebas Neue', sans-serif; font-size: 20px; letter-spacing: 1px; color: #fff; margin-bottom: 12px; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 14px; margin-bottom: 10px; }
    .card:last-child { margin-bottom: 0; }
    .fixture { display: flex; align-items: center; gap: 8px; }
    .team-name { flex: 1; font-size: 13px; font-weight: 600; }
    .team-name.away { text-align: right; }
    .vs { font-size: 11px; color: var(--muted); font-weight: 700; }
    .score-inputs { display: flex; gap: 6px; align-items: center; }
    .score-input { width: 36px; height: 34px; background: #1a1a2e; border: 1px solid var(--border); border-radius: 6px; color: #fff; font-size: 15px; font-weight: 700; text-align: center; font-family: 'DM Sans', sans-serif; }
    .score-input:focus { outline: none; border-color: var(--green); }
    .score-dash { color: var(--muted); font-weight: 700; }
    .result-badge { padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: 700; }
    .result-badge.home { background: rgba(0,255,135,0.15); color: var(--green); }
    .result-badge.draw { background: rgba(255,255,255,0.1); color: #aaa; }
    .result-badge.away { background: rgba(255,71,87,0.15); color: var(--red); }
    .player-row { display: flex; align-items: center; gap: 10px; padding: 10px 0; border-bottom: 1px solid var(--border); }
    .player-row:last-child { border-bottom: none; }
    .player-avatar { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: 'Bebas Neue', sans-serif; font-size: 16px; flex-shrink: 0; }
    .player-info { flex: 1; }
    .player-name-text { font-size: 14px; font-weight: 600; }
    .player-status { font-size: 11px; color: var(--muted); margin-top: 1px; }
    .status-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; margin-right: 5px; }
    .status-dot.active { background: var(--green); }
    .status-dot.out { background: var(--red); }
    .pick-chip { padding: 4px 8px; border-radius: 6px; font-size: 11px; font-weight: 700; color: #fff; }
    .paid-badge { font-size: 10px; padding: 3px 7px; border-radius: 4px; font-weight: 700; cursor: pointer; border: none; }
    .paid-badge.yes { background: rgba(0,255,135,0.15); color: var(--green); }
    .paid-badge.no { background: rgba(255,71,87,0.15); color: var(--red); }
    .team-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
    .team-btn { padding: 10px 8px; border-radius: 10px; border: 1.5px solid var(--border); background: var(--card); color: #fff; font-family: 'DM Sans', sans-serif; font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.15s; display: flex; align-items: center; gap: 8px; }
    .team-btn:hover { border-color: var(--green); background: rgba(0,255,135,0.05); }
    .team-btn.used { opacity: 0.35; cursor: not-allowed; }
    .team-btn.picked { border-color: var(--green); background: rgba(0,255,135,0.1); }
    .team-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
    .home-btn { display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px; }
    .big-btn { padding: 16px; border-radius: 12px; border: 1.5px solid var(--border); background: var(--card); color: #fff; font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 600; cursor: pointer; text-align: left; transition: all 0.15s; }
    .big-btn:hover { border-color: var(--green); }
    .big-btn .btn-icon { font-size: 24px; margin-bottom: 6px; }
    .big-btn .btn-title { font-size: 15px; font-weight: 700; }
    .big-btn .btn-sub { font-size: 12px; color: var(--muted); margin-top: 2px; }
    .input { width: 100%; padding: 11px 14px; background: #1a1a2e; border: 1px solid var(--border); border-radius: 10px; color: #fff; font-family: 'DM Sans', sans-serif; font-size: 14px; margin-bottom: 10px; }
    .input:focus { outline: none; border-color: var(--green); }
    .btn-primary { width: 100%; padding: 13px; border-radius: 10px; background: var(--green); border: none; color: #000; font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 700; cursor: pointer; margin-bottom: 8px; }
    .btn-secondary { width: 100%; padding: 12px; border-radius: 10px; background: transparent; border: 1.5px solid var(--border); color: var(--muted); font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; cursor: pointer; }
    .process-btn { width: 100%; padding: 14px; border-radius: 10px; background: transparent; border: 1.5px solid var(--green); color: var(--green); font-family: 'Bebas Neue', sans-serif; font-size: 18px; letter-spacing: 1px; cursor: pointer; margin-top: 14px; transition: all 0.15s; }
    .process-btn:hover { background: var(--green); color: #000; }
    .notif { position: fixed; top: 20px; left: 50%; transform: translateX(-50%); padding: 12px 20px; border-radius: 10px; font-size: 13px; font-weight: 600; z-index: 999; white-space: nowrap; transition: all 0.3s; }
    .notif.success { background: var(--green); color: #000; }
    .notif.error { background: var(--red); color: #fff; }
    .back-btn { background: none; border: none; color: var(--muted); font-size: 13px; cursor: pointer; padding: 0; margin-bottom: 16px; display: flex; align-items: center; gap: 6px; font-family: 'DM Sans', sans-serif; }
    .empty-state { text-align: center; padding: 40px 20px; color: var(--muted); font-size: 13px; }
    .stat-row { display: flex; justify-content: space-between; margin-bottom: 8px; }
    .stat-label { font-size: 13px; color: var(--muted); }
    .stat-value { font-size: 13px; font-weight: 600; }
    .divider { border: none; border-top: 1px solid var(--border); margin: 12px 0; }
    .elim-badge { font-size: 10px; padding: 2px 6px; border-radius: 4px; background: rgba(255,71,87,0.15); color: var(--red); font-weight: 700; }
    .add-row { display: flex; gap: 8px; margin-bottom: 14px; }
    .add-input { flex: 1; padding: 10px 12px; background: #1a1a2e; border: 1px solid var(--border); border-radius: 10px; color: #fff; font-family: 'DM Sans', sans-serif; font-size: 13px; }
    .add-input:focus { outline: none; border-color: var(--green); }
    .add-btn { padding: 10px 14px; border-radius: 10px; background: var(--green); border: none; color: #000; font-weight: 700; font-size: 18px; cursor: pointer; }
    .tab-row { display: flex; gap: 6px; margin-bottom: 14px; }
    .tab-btn { flex: 1; padding: 8px; border-radius: 8px; border: 1px solid var(--border); background: transparent; color: var(--muted); font-family: 'DM Sans', sans-serif; font-size: 11px; font-weight: 700; cursor: pointer; text-transform: uppercase; letter-spacing: 0.5px; }
    .tab-btn.active { background: #1a1a2e; color: #fff; border-color: #fff3; }
    .winner-banner { background: linear-gradient(135deg, #00ff87 0%, #00c36b 100%); border-radius: 14px; padding: 20px; text-align: center; margin-bottom: 14px; }
    .winner-banner .wlabel { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: rgba(0,0,0,0.6); }
    .winner-banner .wname { font-family: 'Bebas Neue', sans-serif; font-size: 36px; color: #000; letter-spacing: 2px; line-height: 1.1; }
    .winner-banner .wpot { font-size: 22px; font-weight: 700; color: rgba(0,0,0,0.7); }
  `;

  const winner = activePlayers.length === 1 ? activePlayers[0] : null;

  // ── VIEWS ──

  const HomeView = () => (
    <div>
      {winner && (
        <div className="winner-banner">
          <div className="wlabel">🏆 Winner!</div>
          <div className="wname">{winner.name}</div>
          <div className="wpot">£{pot} Prize</div>
        </div>
      )}
      <div className="card" style={{ marginBottom: 14 }}>
        <div className="stat-row"><span className="stat-label">Total Players</span><span className="stat-value">{players.length}</span></div>
        <div className="stat-row"><span className="stat-label">Still Active</span><span className="stat-value" style={{ color: "var(--green)" }}>{activePlayers.length}</span></div>
        <div className="stat-row"><span className="stat-label">Eliminated</span><span className="stat-value" style={{ color: "var(--red)" }}>{players.filter(p => !p.active).length}</span></div>
        <hr className="divider" />
        <div className="stat-row"><span className="stat-label">Paid Entries</span><span className="stat-value">{paidPlayers.length}</span></div>
        <div className="stat-row"><span className="stat-label">Current Round</span><span className="stat-value">Round {currentRound}</span></div>
      </div>
      <div className="home-btn">
        <button className="big-btn" onClick={() => setView("pick")}>
          <div className="btn-icon">⚽</div>
          <div className="btn-title">Make My Pick</div>
          <div className="btn-sub">Choose your team for Round {currentRound}</div>
        </button>
        <button className="big-btn" onClick={() => setView("leaderboard")}>
          <div className="btn-icon">🏅</div>
          <div className="btn-title">Leaderboard</div>
          <div className="btn-sub">{activePlayers.length} players still in</div>
        </button>
        <button className="big-btn" onClick={() => setView("fixtures")}>
          <div className="btn-icon">📅</div>
          <div className="btn-title">Fixtures</div>
          <div className="btn-sub">Round {currentRound} Premier League games</div>
        </button>
        <button className="big-btn" onClick={() => setView("admin")}>
          <div className="btn-icon">🔐</div>
          <div className="btn-title">Admin Panel</div>
          <div className="btn-sub">Manage rounds & payments</div>
        </button>
      </div>
    </div>
  );

  const PickView = () => {
    const [step, setStep] = useState(selectedPlayer ? "pick" : "select");

    const selectPlayer = (p) => {
      setSelectedPlayer(p);
      setStep("pick");
    };

    const currentPick = selectedPlayer ? getPlayerPick(selectedPlayer.id, currentRound) : null;
    const usedTeams = selectedPlayer ? getUsedTeams(selectedPlayer.id) : [];

    return (
      <div>
        <button className="back-btn" onClick={() => setView("home")}>← Back</button>
        {step === "select" && (
          <>
            <div className="section-title">Who Are You?</div>
            {activePlayers.map(p => (
              <div key={p.id} className="card" style={{ cursor: "pointer" }} onClick={() => selectPlayer(p)}>
                <div className="player-row" style={{ paddingTop: 0, paddingBottom: 0, border: "none" }}>
                  <div className="player-avatar" style={{ background: `hsl(${p.id * 60}, 60%, 25%)` }}>
                    {p.name[0]}
                  </div>
                  <div className="player-info">
                    <div className="player-name-text">{p.name}</div>
                    <div className="player-status">
                      {getPlayerPick(p.id, currentRound)
                        ? `✅ Picked: ${getPlayerPick(p.id, currentRound)}`
                        : "No pick yet"}
                    </div>
                  </div>
                  <span style={{ color: "var(--muted)", fontSize: 20 }}>›</span>
                </div>
              </div>
            ))}
          </>
        )}
        {step === "pick" && selectedPlayer && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div className="section-title" style={{ marginBottom: 0 }}>Round {currentRound} Pick</div>
              <button className="back-btn" style={{ margin: 0 }} onClick={() => { setStep("select"); setSelectedPlayer(null); }}>Change player</button>
            </div>
            <div className="card" style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>Picking for</div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{selectedPlayer.name}</div>
              {currentPick && (
                <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 8 }}>
                  <div className="status-dot active" />
                  <span style={{ fontSize: 13, color: "var(--green)", fontWeight: 600 }}>
                    You picked: {currentPick}
                  </span>
                </div>
              )}
            </div>
            {!currentPick && (
              <>
                <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  Select a team — greyed out = already used
                </div>
                <div className="team-grid">
                  {PL_TEAMS.map(team => {
                    const isUsed = usedTeams.includes(team);
                    return (
                      <button
                        key={team}
                        className={`team-btn ${isUsed ? "used" : ""}`}
                        onClick={() => !isUsed && makePickAsPlayer(team)}
                        disabled={isUsed}
                      >
                        <div className="team-dot" style={{ background: TEAM_COLORS[team] }} />
                        <span>{team}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </>
        )}
      </div>
    );
  };

  const LeaderboardView = () => (
    <div>
      <button className="back-btn" onClick={() => setView("home")}>← Back</button>
      <div className="section-title">Leaderboard</div>
      <div className="card">
        {activePlayers.length === 0 ? (
          <div className="empty-state">No active players</div>
        ) : (
          activePlayers.map((p, i) => (
            <div key={p.id} className="player-row">
              <div style={{ fontSize: 16, width: 24, color: i === 0 ? "gold" : "var(--muted)", fontWeight: 700 }}>
                {i === 0 ? "🏆" : i + 1}
              </div>
              <div className="player-avatar" style={{ background: `hsl(${p.id * 60}, 60%, 25%)` }}>
                {p.name[0]}
              </div>
              <div className="player-info">
                <div className="player-name-text">{p.name}</div>
                <div className="player-status">
                  {getPlayerPick(p.id, currentRound)
                    ? <>R{currentRound}: <span style={{ color: "var(--green)" }}>{getPlayerPick(p.id, currentRound)}</span></>
                    : <span style={{ color: "var(--red)" }}>No pick yet</span>
                  }
                </div>
              </div>
              <div className="pick-chip" style={{ background: "rgba(0,255,135,0.1)", color: "var(--green)", fontSize: 10 }}>
                ACTIVE
              </div>
            </div>
          ))
        )}
      </div>

      {players.filter(p => !p.active).length > 0 && (
        <>
          <div className="section-title" style={{ marginTop: 20 }}>Eliminated</div>
          <div className="card">
            {players.filter(p => !p.active).map(p => (
              <div key={p.id} className="player-row">
                <div style={{ fontSize: 16, width: 24 }}>💀</div>
                <div className="player-avatar" style={{ background: "#1a1a2e", opacity: 0.6 }}>{p.name[0]}</div>
                <div className="player-info">
                  <div className="player-name-text" style={{ opacity: 0.5 }}>{p.name}</div>
                  <div className="player-status">Out in Round {p.eliminated}</div>
                </div>
                <span className="elim-badge">OUT</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );

  const FixturesView = () => (
    <div>
      <button className="back-btn" onClick={() => setView("home")}>← Back</button>
      <div className="section-title">Round {currentRound} Fixtures</div>
      <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 12 }}>
        Premier League · Gameweek {currentRound + 35}
      </div>
      {roundFixtures.map((f, i) => (
        <div key={i} className="card">
          <div className="fixture">
            <span className="team-name">{f.home}</span>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {f.result
                ? <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, letterSpacing: 2, color: "#fff" }}>
                    {f.result.home} - {f.result.away}
                  </span>
                : <span className="vs">vs</span>
              }
            </div>
            <span className="team-name away">{f.away}</span>
          </div>
          {f.result && (
            <div style={{ marginTop: 8, textAlign: "center" }}>
              {f.result.home > f.result.away
                ? <span className="result-badge home">{TEAM_SHORT[f.home]} Win</span>
                : f.result.away > f.result.home
                  ? <span className="result-badge away">{TEAM_SHORT[f.away]} Win</span>
                  : <span className="result-badge draw">Draw</span>
              }
            </div>
          )}
        </div>
      ))}
    </div>
  );

  const AdminView = () => {
    const [scores, setScores] = useState(
      roundFixtures.map(f => ({ home: f.result?.home ?? "", away: f.result?.away ?? "" }))
    );

    if (!adminAuth) return (
      <div>
        <button className="back-btn" onClick={() => setView("home")}>← Back</button>
        <div className="section-title">Admin Access</div>
        <div className="card">
          <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 14 }}>Enter admin password to continue</div>
          <input className="input" type="password" placeholder="Password" value={adminInput}
            onChange={e => setAdminInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter") {
                if (adminInput === ADMIN_PASSWORD) { setAdminAuth(true); setAdminError(""); }
                else setAdminError("Incorrect password");
              }
            }} />
          {adminError && <div style={{ color: "var(--red)", fontSize: 12, marginBottom: 8 }}>{adminError}</div>}
          <button className="btn-primary" onClick={() => {
            if (adminInput === ADMIN_PASSWORD) { setAdminAuth(true); setAdminError(""); }
            else setAdminError("Incorrect password");
          }}>Login</button>
          <div style={{ fontSize: 11, color: "var(--muted)", textAlign: "center", marginTop: 6 }}>Demo password: admin123</div>
        </div>
      </div>
    );

    return (
      <div>
        <button className="back-btn" onClick={() => { setView("home"); setAdminAuth(false); setAdminInput(""); }}>← Back</button>
        <div className="section-title">Admin Panel</div>

        <div className="tab-row">
          {["fixtures","players","payments"].map(t => (
            <button key={t} className={`tab-btn ${activeTab === t ? "active" : ""}`} onClick={() => setActiveTab(t)}>
              {t}
            </button>
          ))}
        </div>

        {activeTab === "fixtures" && (
          <>
            <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 12 }}>Enter scores for Round {currentRound}</div>
            {roundFixtures.map((f, i) => (
              <div key={i} className="card">
                <div className="fixture">
                  <span className="team-name" style={{ fontSize: 12 }}>{f.home}</span>
                  <div className="score-inputs">
                    <input className="score-input" type="number" min="0" max="20"
                      value={scores[i]?.home ?? ""}
                      onChange={e => {
                        const s = [...scores]; s[i] = { ...s[i], home: e.target.value }; setScores(s);
                      }} />
                    <span className="score-dash">-</span>
                    <input className="score-input" type="number" min="0" max="20"
                      value={scores[i]?.away ?? ""}
                      onChange={e => {
                        const s = [...scores]; s[i] = { ...s[i], away: e.target.value }; setScores(s);
                      }} />
                  </div>
                  <span className="team-name away" style={{ fontSize: 12 }}>{f.away}</span>
                </div>
              </div>
            ))}
            <button className="btn-primary" style={{ marginTop: 14 }} onClick={() => {
              scores.forEach((s, i) => {
                if (s.home !== "" && s.away !== "") {
                  setResult(currentRound, i, parseInt(s.home), parseInt(s.away));
                }
              });
              showNotif("Results saved!");
            }}>Save Results</button>
            <button className="process-btn" onClick={() => processRound(currentRound)}>
              Process Round {currentRound} & Eliminate Players
            </button>
          </>
        )}

        {activeTab === "players" && (
          <>
            <div className="add-row">
              <input className="add-input" placeholder="Player name..." value={newPlayerName}
                onChange={e => setNewPlayerName(e.target.value)}
                onKeyDown={e => e.key === "Enter" && addPlayer()} />
              <button className="add-btn" onClick={addPlayer}>+</button>
            </div>
            <div className="card">
              {players.map(p => (
                <div key={p.id} className="player-row">
                  <div className="player-avatar" style={{ background: p.active ? `hsl(${p.id * 60},60%,25%)` : "#1a1a2e", opacity: p.active ? 1 : 0.5 }}>
                    {p.name[0]}
                  </div>
                  <div className="player-info">
                    <div className="player-name-text" style={{ opacity: p.active ? 1 : 0.5 }}>{p.name}</div>
                    <div className="player-status">
                      <span className={`status-dot ${p.active ? "active" : "out"}`} />
                      {p.active ? `Active · R${currentRound} pick: ${getPlayerPick(p.id, currentRound) || "—"}` : `Out R${p.eliminated}`}
                    </div>
                  </div>
                  {!p.active && <span className="elim-badge">OUT</span>}
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === "payments" && (
          <>
            <div className="card" style={{ marginBottom: 12 }}>
              <div className="stat-row">
                <span className="stat-label">Total Pot</span>
                <span className="stat-value" style={{ color: "var(--green)", fontFamily: "'Bebas Neue', sans-serif", fontSize: 20 }}>£{pot}</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">Paid</span>
                <span className="stat-value">{paidPlayers.length} / {players.length}</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">Outstanding</span>
                <span className="stat-value" style={{ color: "var(--red)" }}>
                  £{players.filter(p => !p.paid).length * 10}
                </span>
              </div>
            </div>
            <div className="card">
              {players.map(p => (
                <div key={p.id} className="player-row">
                  <div className="player-avatar" style={{ background: `hsl(${p.id * 60},60%,25%)` }}>{p.name[0]}</div>
                  <div className="player-info">
                    <div className="player-name-text">{p.name}</div>
                    <div className="player-status">£10 entry fee</div>
                  </div>
                  <button className={`paid-badge ${p.paid ? "yes" : "no"}`} onClick={() => { togglePaid(p.id); showNotif(`${p.name} payment ${p.paid ? "unmarked" : "marked"}`); }}>
                    {p.paid ? "PAID" : "UNPAID"}
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <>
      <style>{css}</style>
      <div className="app">
        {notification && (
          <div className={`notif ${notification.type}`}>{notification.msg}</div>
        )}
        <div className="header">
          <div className="logo">Last<span>Standing</span></div>
          <div className="tagline">Premier League · Survivor Pool</div>
        </div>
        <div className="pot-bar">
          <div>
            <div className="pot-label">Prize Pot</div>
            <div className="pot-value">£{pot}</div>
            <div className="pot-sub">Winner takes all</div>
          </div>
          <div className="round-badge">
            <div className="round-num">{currentRound}</div>
            <div className="round-lbl">Round</div>
          </div>
        </div>
        {view !== "home" ? null : (
          <div className="nav">
            {["home","pick","leaderboard","fixtures"].map(v => (
              <button key={v} className={`nav-btn ${view === v ? "active" : ""}`} onClick={() => setView(v)}>
                {v === "home" ? "🏠" : v === "pick" ? "⚽" : v === "leaderboard" ? "🏅" : "📅"}
              </button>
            ))}
          </div>
        )}
        <div className="content">
          {view === "home" && <HomeView />}
          {view === "pick" && <PickView />}
          {view === "leaderboard" && <LeaderboardView />}
          {view === "fixtures" && <FixturesView />}
          {view === "admin" && <AdminView />}
        </div>
      </div>
    </>
  );
}
