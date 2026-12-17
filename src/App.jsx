import { useEffect, useState } from "react";
import {
  Wallet,
  Users,
  ArrowLeftRight,
  Table2,
  Play,
  RotateCcw,
  Home,
  Calendar,
  Eye,
  X,
} from "lucide-react";
import { CLUBS, SEASON_YEARS, getClubRosterForYear } from "./data";
import {
  newGame,
  newSeason,
  finishRound,
  finishCup,
  buy,
  sell,
  auto,
  str,
  sorted,
  FORMS,
  STYLES,
} from "./engine";
import { P, Squad, ClubBadge, PlayerAvatar, m$ } from "./ui";
import Match from "./Match";

const nextOf = (g) => {
  if (g.phase == "cup") {
    return {
      opp: g.cup.teams[g.cup.teams.indexOf(g.club) ^ 1],
      home: true,
      cup: true,
    };
  }
  const p = g.fixtures[g.round].find((x) => x.includes(g.club));
  return {
    opp: p[0] == g.club ? p[1] : p[0],
    home: p[0] == g.club,
    cup: false,
  };
};

const Btn = ({ on, ...r }) => (
  <button
    type="button"
    {...r}
    className={`rounded-lg px-2.5 py-1.5 text-xs transition sm:px-3 sm:text-sm ${
      on
        ? "bg-green-600 font-semibold text-white"
        : "bg-slate-800 text-slate-200 hover:bg-slate-700"
    }`}
  />
);

const OPP_ROLE_BADGE = {
  GK: "bg-yellow-400 text-slate-950",
  DEF: "bg-sky-400 text-slate-950",
  MID: "bg-emerald-400 text-slate-950",
  FWD: "bg-rose-400 text-slate-950",
};

function OpponentFieldSlot({ player, roleLabel, isStarter = true }) {
  if (!player) return null;

  const lastName = (player.name || "Player").trim().split(/\s+/).slice(-1)[0];
  const energy = Math.max(0, 100 - (player.fat || 0));
  const badgeCls =
    OPP_ROLE_BADGE[player.pos] ||
    OPP_ROLE_BADGE[roleLabel] ||
    "bg-emerald-400 text-slate-950";

  return (
    <div
      title={`${player.name} (${player.exactPos || player.pos}) • Reyting: ${
        player.ovr
      } • ⚡${energy}%`}
      className={`flex w-16 flex-col items-center rounded-xl border px-1 py-1.5 text-center backdrop-blur-md transition sm:w-20 ${
        isStarter
          ? "border-white/30 bg-slate-950/85 shadow-md"
          : "border-slate-700/70 bg-slate-900/85"
      }`}
    >
      <div className="flex w-full items-center justify-between px-0.5 text-[9px] font-bold">
        <span className={`${badgeCls} rounded px-1 py-0.5 font-extrabold`}>
          {player.exactPos || roleLabel || player.pos}
        </span>
        <span className="font-extrabold text-amber-300">{player.ovr}</span>
      </div>

      <div className="my-1">
        <PlayerAvatar name={player.name} pos={player.pos} size={26} />
      </div>

      <span className="w-full truncate text-[10px] font-semibold leading-tight text-white sm:text-[11px]">
        {lastName}
      </span>

      <span className="mt-0.5 text-[9px] text-slate-300">⚡{energy}%</span>
    </div>
  );
}

function OpponentSquadModal({ oppName, oppSquad, onClose }) {
  if (!oppName) return null;

  const list = Array.isArray(oppSquad) ? oppSquad : [];
  const xiIds = auto(list, "4-4-2");
  const xiSet = new Set(xiIds);
  const startingXI = xiIds
    .map((id) => list.find((p) => p.id === id))
    .filter(Boolean);
  const benchList = list.filter((p) => !xiSet.has(p.id));

  const avgOvr = list.length
    ? Math.round(list.reduce((sum, p) => sum + (+p.ovr || 0), 0) / list.length)
    : 70;

  const power = str(startingXI, STYLES[1]);

  const used = new Set();
  const pickByRole = (pos, fallbackPos) => {
    let found = startingXI.find((p) => !used.has(p.id) && p.pos === pos);
    if (!found && fallbackPos) {
      found = startingXI.find((p) => !used.has(p.id) && p.pos === fallbackPos);
    }
    if (!found) {
      found = startingXI.find((p) => !used.has(p.id));
    }
    if (found) used.add(found.id);
    return found || null;
  };

  const fwds = [pickByRole("FWD", "MID"), pickByRole("FWD", "MID")].filter(
    Boolean
  );
  const mids = [
    pickByRole("MID", "FWD"),
    pickByRole("MID", "DEF"),
    pickByRole("MID", "DEF"),
    pickByRole("MID", "FWD"),
  ].filter(Boolean);
  const defs = [
    pickByRole("DEF", "MID"),
    pickByRole("DEF", "MID"),
    pickByRole("DEF", "MID"),
    pickByRole("DEF", "MID"),
  ].filter(Boolean);
  const gk = pickByRole("GK", null);

  const pitchRows = [
    { label: "Hujum", role: "FWD", players: fwds },
    { label: "Yarim himoya", role: "MID", players: mids },
    { label: "Himoya", role: "DEF", players: defs },
    { label: "Darvoza", role: "GK", players: gk ? [gk] : [] },
  ];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-emerald-500/35 bg-slate-900 text-slate-100 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-gradient-to-r from-emerald-950 to-slate-900 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <ClubBadge name={oppName} size={36} />
            <div className="min-w-0">
              <h3 className="truncate text-base font-bold text-white sm:text-lg">
                {oppName} — Tarkib
              </h3>
              <div className="flex flex-wrap gap-2 text-xs text-emerald-200/90">
                <span>
                  O‘rtacha reyting: <b>{avgOvr}</b>
                </span>
                <span>•</span>
                <span>
                  Hujum: <b>{Math.round(power.a)}</b>
                </span>
                <span>•</span>
                <span>
                  Himoya: <b>{Math.round(power.d)}</b>
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-400">
            <span>MAYDON SXEMASI (11)</span>
            <span className="rounded bg-slate-800 px-2 py-0.5 text-slate-300">
              4-4-2
            </span>
          </div>

          <div
            className="relative flex min-h-[430px] flex-col justify-between overflow-hidden rounded-2xl border border-emerald-400/35 px-2 py-3.5 sm:px-4"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.14), transparent 70%), repeating-linear-gradient(to bottom, #0f5132 0px, #0f5132 54px, #14532d 54px, #14532d 108px)",
            }}
          >
            <svg
              viewBox="0 0 600 820"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
            >
              <rect
                x="24"
                y="24"
                width="552"
                height="772"
                rx="14"
                fill="none"
                stroke="#ecfdf5"
                strokeWidth="4"
              />
              <line
                x1="24"
                y1="410"
                x2="576"
                y2="410"
                stroke="#ecfdf5"
                strokeWidth="3.5"
              />
              <circle
                cx="300"
                cy="410"
                r="78"
                fill="none"
                stroke="#ecfdf5"
                strokeWidth="3.5"
              />
              <circle cx="300" cy="410" r="5" fill="#ecfdf5" />
              <rect
                x="145"
                y="24"
                width="310"
                height="125"
                fill="none"
                stroke="#ecfdf5"
                strokeWidth="3.5"
              />
              <rect
                x="145"
                y="671"
                width="310"
                height="125"
                fill="none"
                stroke="#ecfdf5"
                strokeWidth="3.5"
              />
            </svg>

            {pitchRows.map((row) => (
              <div
                key={row.label}
                className="relative z-10 flex items-center justify-center gap-2 sm:gap-5"
              >
                {row.players.map((pl) => (
                  <OpponentFieldSlot
                    key={pl.id}
                    player={pl}
                    roleLabel={row.role}
                    isStarter
                  />
                ))}
              </div>
            ))}
          </div>

          <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Zaxira o‘yinchilar ({benchList.length})
            </div>
            <div className="space-y-1.5">
              {benchList.map((p) => (
                <P key={p.id} p={p} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Pick({ onStart }) {
  const [c, setC] = useState("");
  const yearsList =
    Array.isArray(SEASON_YEARS) && SEASON_YEARS.length
      ? SEASON_YEARS
      : ["2026/27"];
  const clubKeys = Object.keys(CLUBS);
  const [hoveredClub, setHoveredClub] = useState(
    CLUBS["FC Barcelona"] ? "FC Barcelona" : clubKeys[0]
  );
  const [selectedYears, setSelectedYears] = useState({});

  const getYearFor = (clubName) => selectedYears[clubName] || yearsList[0];

  const startWithClub = (clubName, isCustom = false) => {
    try {
      if (!clubName || !clubName.trim()) return;
      const cleanName = clubName.trim();

      if (isCustom) {
        const customGame = newGame(cleanName, true);
        if (customGame) onStart(customGame);
        return;
      }

      const yr = getYearFor(cleanName);
      const roster =
        typeof getClubRosterForYear === "function"
          ? getClubRosterForYear(cleanName, yr)
          : CLUBS[cleanName];

      let game = newGame(cleanName, false, {
        rating: Array.isArray(roster) ? roster[0] : CLUBS[cleanName]?.[0] ?? 75,
        stars: Array.isArray(roster) ? roster[1] : CLUBS[cleanName]?.[1] ?? "",
        year: yr,
      });

      if (!game) {
        game = newGame(cleanName, false);
      }

      if (game && typeof game === "object") {
        game.seasonYear = yr;
        onStart(game);
      }
    } catch (err) {
      console.error("Klubga kirishda xato:", err);
      try {
        const fallback = newGame(clubName.trim(), false);
        if (fallback) onStart(fallback);
      } catch (fallbackErr) {
        alert(
          "Klubga kirishda xato: " +
            (err?.message || fallbackErr?.message || err)
        );
      }
    }
  };

  const activeClub =
    hoveredClub && CLUBS[hoveredClub] ? hoveredClub : clubKeys[0];
  const activeYear = getYearFor(activeClub);
  const previewData =
    typeof getClubRosterForYear === "function"
      ? getClubRosterForYear(activeClub, activeYear)
      : CLUBS[activeClub];

  const starNames = (previewData?.[1] || "")
    .split(",")
    .map((item) => item.split(":")[0]?.trim())
    .filter(Boolean)
    .slice(0, 7);

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-4 text-slate-100">
      <h1 className="text-3xl font-bold text-green-400">Futbol Murabbiyi</h1>
      <p className="text-slate-400">
        Klub ustiga kursor olib boring — <b>2026/27</b> dan <b>2010/11</b> gacha
        mavsum tarkibini tanlab o‘yinni boshlang.
      </p>

      <div className="rounded-xl border border-emerald-500/30 bg-slate-900/95 p-3.5 shadow-lg">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
            <Calendar size={16} />
            <ClubBadge name={activeClub} size={24} />
            <span>
              {activeClub} — <span className="text-amber-300">{activeYear}</span>{" "}
              mavsumi
            </span>
          </div>
          <span className="text-xs text-slate-400">
            Baza reyting:{" "}
            <b className="text-emerald-400">{previewData?.[0] ?? 75}</b>
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 pb-2">
          {yearsList.map((yr) => (
            <button
              key={yr}
              type="button"
              onMouseEnter={() =>
                setSelectedYears((prev) => ({ ...prev, [activeClub]: yr }))
              }
              onClick={() =>
                setSelectedYears((prev) => ({ ...prev, [activeClub]: yr }))
              }
              className={`rounded-md px-2 py-1 text-xs font-medium transition ${
                activeYear === yr
                  ? "bg-emerald-500 font-bold text-slate-950"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {yr}
            </button>
          ))}
        </div>

        <div className="mt-1.5 text-xs text-slate-300">
          <span className="text-slate-400">Tarkibdagi yulduzlar: </span>
          {starNames.length ? starNames.join(", ") : "Mavsumiy avtomatik tarkib"}
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {Object.entries(CLUBS).map(([k, v]) => {
          const yr = getYearFor(k);
          const isActive = activeClub === k;
          return (
            <button
              key={k}
              type="button"
              onMouseEnter={() => setHoveredClub(k)}
              onClick={() => startWithClub(k, false)}
              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition ${
                isActive
                  ? "border-emerald-400 bg-slate-800/95 ring-1 ring-emerald-400/40"
                  : "border-slate-700 bg-slate-800 hover:border-green-500"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <ClubBadge name={k} size={28} />
                <div className="min-w-0">
                  <div className="truncate font-medium">{k}</div>
                  <div className="text-[11px] text-emerald-300/90">
                    Mavsum: {yr}
                  </div>
                </div>
              </div>
              <span className="shrink-0 text-xs text-slate-400">
                {(v?.[0] ?? 70) >= 76 ? "Grand klub" : "O'rta/kichik klub"}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex gap-2">
        <input
          value={c}
          onChange={(e) => setC(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && c.trim() && !CLUBS[c.trim()]) {
              startWithClub(c.trim(), true);
            }
          }}
          placeholder="O'z klubingiz nomi"
          className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2"
        />
        <Btn
          on
          onClick={() =>
            c.trim() && !CLUBS[c.trim()] && startWithClub(c.trim(), true)
          }
        >
          Yangi klub yaratish
        </Btn>
      </div>
    </div>
  );
}

export default function App() {
  const [g, setG] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("fm-save"));
    } catch {
      return null;
    }
  });
  const [tab, setTab] = useState("home");
  const [live, setLive] = useState(null);
  const [mode, setMode] = useState("buy");
  const [f, setF] = useState({ q: "", pos: "", o: 0, p: 999 });
  const [scoutOpp, setScoutOpp] = useState(null);

  useEffect(() => {
    try {
      g
        ? localStorage.setItem("fm-save", JSON.stringify(g))
        : localStorage.removeItem("fm-save");
    } catch {
      // ignore storage errors
    }
  }, [g]);

  const upd = (fn) => {
    const x = structuredClone(g);
    const e = fn(x);
    e ? alert(e) : setG(x);
  };

  if (!g) return <Pick onStart={setG} />;

  if (live) {
    return (
      <Match
        g={g}
        {...live}
        done={(w, r, pen, pts) => {
          if (typeof pts === "number") {
            w.matchPoints = (w.matchPoints || 0) + pts;
          }
          w.phase == "league" ? finishRound(w, r) : finishCup(w, r, pen);
          setG(w);
          setLive(null);
        }}
      />
    );
  }

  const sq = g.teams?.[g.club] || [];
  const nx = g.phase != "end" ? nextOf(g) : null;
  const tb = sorted(g);

  const tabs = [
    ["home", Home, "Bosh sahifa"],
    ["squad", Users, "Tarkib"],
    ["market", ArrowLeftRight, "Transfer"],
    ["table", Table2, "Jadval"],
  ];

  const market = Object.entries(g.teams || {})
    .filter(([k]) => k != g.club)
    .flatMap(([, v]) => v || [])
    .filter(
      (p) =>
        p.name.toLowerCase().includes(f.q.toLowerCase()) &&
        (!f.pos || p.pos == f.pos) &&
        p.ovr >= f.o &&
        p.price <= f.p
    )
    .sort((a, b) => b.ovr - a.ovr)
    .slice(0, 40);

  const Table = ({ rows }) => (
    <table className="w-full text-sm">
      <thead className="text-slate-400">
        <tr>
          <th className="text-left">#</th>
          <th className="text-left">Klub</th>
          <th>O</th>
          <th>G</th>
          <th>D</th>
          <th>M</th>
          <th>TF</th>
          <th>Och</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([k, r], i) => (
          <tr
            key={k}
            className={`${
              k == g.club ? "bg-green-900/40 font-semibold" : ""
            } text-center`}
          >
            <td className="text-left">{i + 1}</td>
            <td className="text-left">
              <div className="inline-flex items-center gap-2">
                <ClubBadge name={k} size={20} />
                <span>{k}</span>
              </div>
            </td>
            <td>{r.p}</td>
            <td>{r.w}</td>
            <td>{r.d}</td>
            <td>{r.l}</td>
            <td>{r.gf - r.ga}</td>
            <td>{r.pts}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  const pos = tb.findIndex((r) => r[0] == g.club) + 1;

  return (
    <div className="mx-auto max-w-4xl space-y-3 p-3 text-slate-100">
      <header className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gradient-to-r from-green-900 to-slate-900 p-3">
        <div className="flex items-center gap-2.5">
          <ClubBadge name={g.club} size={34} />
          <div>
            <b className="text-lg">{g.club}</b>
            <div className="text-xs text-green-200">
              {g.seasonYear ? `${g.seasonYear} • ` : ""}
              {g.season}-mavsum •{" "}
              {g.phase == "league"
                ? `${g.round + 1}-tur`
                : g.phase == "cup"
                ? "Kubok"
                : "Mavsum yakuni"}
              {typeof g.matchPoints === "number"
                ? ` • Ball: ${g.matchPoints}`
                : ""}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 font-semibold">
            <Wallet size={16} />
            {m$(g.budget)}
          </span>
          <Btn
            onClick={() =>
              confirm("Yangi o'yin boshlansinmi? Barcha progress o'chadi.") &&
              setG(null)
            }
          >
            <RotateCcw size={14} className="inline" /> Yangi o'yin
          </Btn>
        </div>
      </header>

      <nav className="flex gap-2 overflow-x-auto">
        {tabs.map(([k, I, t]) => (
          <Btn key={k} on={tab == k} onClick={() => setTab(k)}>
            <I size={14} className="mr-1 inline" />
            {t}
          </Btn>
        ))}
      </nav>

      {tab == "home" && (
        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-2 rounded-xl border border-slate-700 bg-slate-900 p-4">
            <h3 className="font-semibold text-green-400">Klub Prezidenti</h3>
            <p className="text-sm">"{g.pres.msg}"</p>
            <p className="text-sm">
              Mavsum byudjeti: <b>{m$(g.pres.b)}</b>
            </p>
            <p className="text-sm">
              Maqsad: <b>{g.pres.goal}</b>
            </p>
          </div>

          <div className="space-y-2 rounded-xl border border-slate-700 bg-slate-900 p-4">
            <h3 className="font-semibold text-green-400">
              {g.phase == "end"
                ? "Mavsum natijalari"
                : g.phase == "cup"
                ? `Kubok: ${g.cup.names[g.cup.r]}`
                : "Keyingi o'yin"}
            </h3>
            {nx && (
              <>
                <div className="flex flex-wrap items-center gap-2 font-medium">
                  <ClubBadge name={nx.home ? g.club : nx.opp} size={22} />
                  <span>{nx.home ? g.club : nx.opp}</span>
                  <span className="text-slate-400">—</span>
                  <ClubBadge name={nx.home ? nx.opp : g.club} size={22} />
                  <span>{nx.home ? nx.opp : g.club}</span>
                </div>
                <p className="text-xs text-slate-400">
                  Sxema {g.form} • {g.style}
                </p>
                {g.lineup.length < 11 && (
                  <p className="text-sm text-red-400">
                    Asosiy tarkibda 11 ta o'yinchi yo'q — Tarkib bo'limini
                    tekshiring.
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={g.lineup.length < 11}
                    onClick={() => setLive(nx)}
                    className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-500 disabled:opacity-40"
                  >
                    <Play size={16} />
                    O'yinni boshlash
                  </button>
                  <button
                    type="button"
                    onClick={() => setScoutOpp(nx.opp)}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm font-medium text-emerald-300 hover:border-emerald-500/60 hover:bg-slate-700"
                  >
                    <Eye size={15} />
                    Raqib tarkibi
                  </button>
                </div>
              </>
            )}
            {g.phase == "end" && (
              <>
                <p>
                  Ligada {pos}-o'rin.{" "}
                  {pos <= (g.big ? 1 : 6)
                    ? "Prezident maqsadi bajarildi!"
                    : "Prezident maqsadi bajarilmadi."}
                </p>
                <p>
                  {g.cup.won ? "Kubok g'olibi!" : `Kubok: ${g.cup.out}`}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    upd((x) => {
                      newSeason(x);
                    })
                  }
                  className="rounded-lg bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-500"
                >
                  Keyingi mavsumga o'tish
                </button>
              </>
            )}
          </div>

          <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
            <h3 className="mb-2 font-semibold text-green-400">
              So'nggi natijalar
            </h3>
            {g.log.slice(0, 6).map((x, i) => (
              <div key={i} className="text-sm">
                {x}
              </div>
            ))}
            {!g.log.length && (
              <p className="text-sm text-slate-500">
                Hali o'yin o'ynalmagan.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
            <h3 className="mb-2 font-semibold text-green-400">
              Jadval (top 5)
            </h3>
            <Table rows={tb.slice(0, 5)} />
          </div>
        </div>
      )}

      {tab == "squad" && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {Object.keys(FORMS).map((k) => (
              <Btn
                key={k}
                on={g.form == k}
                onClick={() =>
                  upd((x) => {
                    x.form = k;
                    x.lineup = auto(x.teams[x.club], k);
                  })
                }
              >
                {k}
              </Btn>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {STYLES.map((k) => (
              <Btn
                key={k}
                on={g.style == k}
                onClick={() =>
                  upd((x) => {
                    x.style = k;
                  })
                }
              >
                {k}
              </Btn>
            ))}
          </div>
          <Squad
            sq={sq}
            lineup={g.lineup}
            form={g.form}
            onChange={(l) =>
              upd((x) => {
                x.lineup = l;
              })
            }
          />
        </div>
      )}

      {tab == "market" && (
        <div className="space-y-3">
          <div className="flex gap-2">
            <Btn on={mode == "buy"} onClick={() => setMode("buy")}>
              Sotib olish
            </Btn>
            <Btn on={mode == "sell"} onClick={() => setMode("sell")}>
              Sotish
            </Btn>
          </div>
          {mode == "buy" ? (
            <>
              <div className="flex flex-wrap gap-2 text-sm">
                <input
                  placeholder="Ism bo'yicha"
                  value={f.q}
                  onChange={(e) => setF({ ...f, q: e.target.value })}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5"
                />
                <select
                  value={f.pos}
                  onChange={(e) => setF({ ...f, pos: e.target.value })}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5"
                >
                  <option value="">Barcha pozitsiya</option>
                  {["GK", "DEF", "MID", "FWD"].map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder="Min reyting"
                  onChange={(e) =>
                    setF({ ...f, o: +e.target.value || 0 })
                  }
                  className="w-28 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5"
                />
                <input
                  type="number"
                  placeholder="Maks narx (M)"
                  onChange={(e) =>
                    setF({ ...f, p: +e.target.value || 999 })
                  }
                  className="w-32 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5"
                />
              </div>
              <div className="space-y-1.5">
                {market.map((p) => (
                  <P
                    key={p.id}
                    p={p}
                    right={
                      <>
                        <span className="hidden w-28 truncate text-xs text-slate-400 md:block">
                          {p.club}
                        </span>
                        <Btn on onClick={() => upd((x) => buy(x, p.id))}>
                          Ol
                        </Btn>
                      </>
                    }
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="space-y-1.5">
              {sq.map((p) => (
                <P
                  key={p.id}
                  p={p}
                  right={
                    <Btn on onClick={() => upd((x) => sell(x, p.id))}>
                      Sotish
                    </Btn>
                  }
                />
              ))}
            </div>
          )}
        </div>
      )}

      {tab == "table" && (
        <div className="rounded-xl border border-slate-700 bg-slate-900 p-3">
          <Table rows={tb} />
        </div>
      )}

      <OpponentSquadModal
        oppName={scoutOpp}
        oppSquad={scoutOpp ? g.teams?.[scoutOpp] : null}
        onClose={() => setScoutOpp(null)}
      />
    </div>
  );
}