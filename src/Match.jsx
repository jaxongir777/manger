import { useEffect, useRef, useState } from "react";
import { Ambulance } from "lucide-react";
import { auto, str, chance, R, STYLES } from "./engine";
import { Squad } from "./ui";

const BASE_SLOTS = [
  { x: 8, y: 50, pos: "GK" },
  { x: 23, y: 17, pos: "DEF" },
  { x: 21, y: 39, pos: "DEF" },
  { x: 21, y: 61, pos: "DEF" },
  { x: 23, y: 83, pos: "DEF" },
  { x: 42, y: 22, pos: "MID" },
  { x: 39, y: 50, pos: "MID" },
  { x: 42, y: 78, pos: "MID" },
  { x: 61, y: 20, pos: "FWD" },
  { x: 65, y: 50, pos: "FWD" },
  { x: 61, y: 80, pos: "FWD" },
];

function hashSeed(strVal) {
  let h = 2166136261;
  const s = String(strVal || "player");
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function separatePlayers(placed, minDistX = 7.5, minDistY = 12.5) {
  const arr = placed.map((p) => ({ ...p }));
  for (let iter = 0; iter < 5; iter++) {
    for (let i = 0; i < arr.length; i++) {
      if (arr[i].pos === "GK") continue;
      for (let j = i + 1; j < arr.length; j++) {
        if (arr[j].pos === "GK") continue;
        const dx = arr[j].x - arr[i].x;
        const dy = arr[j].y - arr[i].y;
        const normX = Math.abs(dx) / minDistX;
        const normY = Math.abs(dy) / minDistY;
        const dist = Math.hypot(normX, normY);
        if (dist < 1) {
          const push = (1 - dist) * 0.45;
          const signX = dx >= 0 ? 1 : -1;
          const signY = dy >= 0 ? 1 : -1;
          arr[i].x -= signX * push * minDistX * 0.5;
          arr[j].x += signX * push * minDistX * 0.5;
          arr[i].y -= signY * push * minDistY * 0.5;
          arr[j].y += signY * push * minDistY * 0.5;
        }
      }
    }
  }
  return arr;
}

function computePlayerPositions(players, side, attackDir, ball, tick) {
  const ballPullX = ((ball.x - 50) / 50) * 18;
  const ballPullY = ((ball.y - 50) / 50) * 15;

  const rawPlaced = players.slice(0, 11).map((p, idx) => {
    const base = BASE_SLOTS[idx] || {
      x: 35,
      y: 20 + ((idx * 7) % 60),
      pos: p.pos || "MID",
    };
    const role = p.pos || base.pos;
    const seed = hashSeed(p.id ?? `${side}-${p.name}-${idx}`);
    const phase = (seed % 360) * (Math.PI / 180);
    const freqX = 0.22 + ((seed % 17) / 100);
    const freqY = 0.27 + (((seed >> 4) % 19) / 100);

    const roamX = Math.sin(tick * freqX + phase) * (role === "GK" ? 1.5 : 8.5);
    const roamY = Math.cos(tick * freqY + phase * 1.3) * (role === "GK" ? 4 : 11);

    const towardBallX =
      role === "GK"
        ? ((ball.y - 50) / 50) * 2
        : ballPullX * (role === "FWD" ? 0.95 : role === "MID" ? 0.8 : 0.55) +
          attackDir * 4.5;

    const towardBallY =
      role === "GK"
        ? ((ball.y - 50) / 50) * 6
        : ballPullY * (role === "FWD" ? 0.75 : role === "MID" ? 0.7 : 0.5);

    let x = side === "left" ? base.x : 100 - base.x;
    let y = base.y;

    x += towardBallX + roamX;
    y += towardBallY + roamY;

    const minX =
      role === "GK" ? (side === "left" ? 4 : 90) : side === "left" ? 10 : 14;
    const maxX =
      role === "GK" ? (side === "left" ? 10 : 96) : side === "left" ? 86 : 90;
    x = Math.min(maxX, Math.max(minX, x));
    y = Math.min(89, Math.max(11, y));

    const shortName = (p.name || "Player")
      .trim()
      .split(" ")
      .slice(-1)[0]
      .slice(0, 7);

    return {
      id: p.id ?? `${side}-${idx}`,
      name: p.name,
      shortName,
      pos: role,
      x,
      y,
      yc: +p.yc || 0,
      red: Boolean(p.red),
      inj: +p.inj || 0,
    };
  });

  const separated = separatePlayers(rawPlaced);
  return separated.map((pl) => ({
    ...pl,
    x: Math.min(95, Math.max(5, pl.x)),
    y: Math.min(89, Math.max(11, pl.y)),
  }));
}

function getPointsEarned(us, os) {
  if (us > os) return { pts: 3, label: "G'alaba (+3 ball)" };
  if (us === os) return { pts: 1, label: "Durang (+1 ball)" };
  return { pts: 0, label: "Mag'lubiyat (0 ball)" };
}

function pullSub(sq, lineup, preferredPos) {
  const candidates = sq.filter(
    (x) => !x.inj && !x.red && (+x.yc || 0) < 2 && !lineup.includes(x.id)
  );
  if (!candidates.length) return null;
  const samePos = candidates
    .filter((x) => x.pos === preferredPos)
    .sort((a, b) => b.ovr - a.ovr);
  if (samePos.length) return samePos[0];
  return candidates.sort((a, b) => b.ovr - a.ovr)[0];
}

export default function Match({ g, opp, home, cup, done }) {
  const W = useRef(null);
  if (!W.current) W.current = structuredClone(g);

  const S = useRef({
    m: 0,
    us: 0,
    os: 0,
    log: [],
    ph: "play",
    pen: null,
    yc: {},
    ball: { x: 50, y: 50 },
    momentum: "Markaz",
    flash: "",
  });

  const [, rr] = useState(0);
  const re = () => rr((x) => x + 1);
  const [fast, setFast] = useState(false);

  const setBallPos = (teamSide, danger = false) => {
    const s = S.current;
    const laneY = R(14, 86);
    if (danger) {
      s.ball = {
        x: teamSide === "home" ? R(76, 94) : R(6, 24),
        y: R(22, 78),
      };
      return;
    }
    s.ball = {
      x: teamSide === "home" ? R(36, 84) : R(16, 64),
      y: laneY,
    };
  };

  useEffect(() => {
    const t = setInterval(() => {
      const s = S.current;
      if (s.ph != "play") return;

      const w = W.current,
        sq = w.teams[w.club] || [],
        os = w.teams[opp] || [];
      const lp = w.lineup.map((i) => sq.find((p) => p.id == i)).filter(Boolean),
        op = auto(os, "4-4-2")
          .map((i) => os.find((p) => p.id == i))
          .filter(Boolean);
      const A = str(lp, w.style),
        B = str(op, STYLES[1]);

      s.m++;
      s.flash = "";

      const ev = (x) => s.log.unshift(s.m + "' " + x);

      const usAttackChance = Math.min(
        0.85,
        Math.max(0.15, 0.48 + (A.a - B.d) / 140)
      );
      const usAttacking = Math.random() < usAttackChance;
      const ourSide = home ? "home" : "away";
      const oppSide = home ? "away" : "home";

      if (usAttacking) {
        s.momentum = `${w.club} hujumda`;
        setBallPos(ourSide, false);
      } else {
        s.momentum = `${opp} hujumda`;
        setBallPos(oppSide, false);
      }

      if (Math.random() < chance(A.a, B.d, home)) {
        const c = lp
          .filter((p) => p.pos != "GK")
          .flatMap((p) =>
            Array(p.pos == "FWD" ? 4 : p.pos == "MID" ? 2 : 1).fill(p)
          );
        const scorer = c[R(0, c.length - 1)] || lp[0];
        if (scorer) {
          s.us++;
          s.momentum = `⚽ GOL! ${w.club}`;
          s.flash = "goal-us";
          s.ball = { x: home ? 95 : 5, y: R(35, 65) };
          ev("⚽ GOL! " + scorer.name + " (" + w.club + ")");
        }
      } else if (usAttacking && Math.random() < 0.14) {
        const c = lp.filter((p) => p.pos != "GK");
        const shooter = c[R(0, c.length - 1)];
        if (shooter) {
          setBallPos(ourSide, true);
          ev("🎯 Xavfli zarba: " + shooter.name);
        }
      }

      if (Math.random() < chance(B.a, A.d, !home)) {
        const x = op.filter((p) => p.pos != "GK");
        const scorer = x[R(0, x.length - 1)] || op[0];
        if (scorer) {
          s.os++;
          s.momentum = `⚽ GOL! ${opp}`;
          s.flash = "goal-os";
          s.ball = { x: home ? 5 : 95, y: R(35, 65) };
          ev("⚽ " + opp + " gol urdi: " + scorer.name);
        }
      } else if (!usAttacking && Math.random() < 0.12) {
        const x = op.filter((p) => p.pos != "GK");
        const shooter = x[R(0, x.length - 1)];
        if (shooter) {
          setBallPos(oppSide, true);
          ev("🛡️ " + opp + " xavfli hujum qildi (" + shooter.name + ")");
        }
      }

      if (Math.random() < 0.005) {
        const p = lp[R(0, lp.length - 1)];
        if (p) {
          const nextYc = (+p.yc || 0) + 1;
          p.yc = nextYc;
          s.yc[p.id] = nextYc;
          if (nextYc >= 2) {
            p.red = true;
            ev("🟥 Qizil kartochka: " + p.name);
            w.lineup = w.lineup.filter((i) => i != p.id);
            const sub = pullSub(sq, w.lineup, p.pos);
            if (sub) {
              sub.slot = p.slot || p.exactPos || p.pos;
              w.lineup.push(sub.id);
              ev("🔁 Almashtirish: " + sub.name + " tushdi");
            }
          } else {
            ev("🟨 Sariq kartochka: " + p.name);
          }
        }
      }

      if (Math.random() < 0.004) {
        const p = lp[R(0, lp.length - 1)];
        if (p) {
          const injGames = R(2, 5);
          p.inj = injGames;
          ev(`🚑 Jarohat (${injGames} o'yin): ` + p.name);
          w.lineup = w.lineup.filter((i) => i != p.id);
          const b = pullSub(sq, w.lineup, p.pos);
          if (b) {
            b.slot = p.slot || p.exactPos || p.pos;
            w.lineup.push(b.id);
            ev("🔁 Almashtirish: " + b.name + " tushdi");
          }
        }
      }

      if (s.m == 45) {
        s.ph = "ht";
        s.ball = { x: 50, y: 50 };
        s.momentum = "Tanaffus";
        ev("⏸ Tanaffus");
      }

      if (s.m >= 90) {
        s.ph = "end";
        s.ball = { x: 50, y: 50 };
        const res = getPointsEarned(s.us, s.os);
        s.momentum = `O'yin yakunlandi • ${res.label}`;
        ev(`🏁 O'yin yakunlandi (${res.label})`);
        if (cup && s.us == s.os) {
          s.pen = Math.random() < 0.5 + (A.a - B.a) / 100;
          ev(
            "🥅 Penaltilar seriyasi: " +
              (s.pen ? "g'alaba" : "mag'lubiyat")
          );
        }
      }

      re();
    }, fast ? 40 : 200);
    return () => clearInterval(t);
  }, [fast, opp, home]);

  const s = S.current,
    w = W.current,
    hs = home ? s.us : s.os,
    as = home ? s.os : s.us;

  const sq = w.teams[w.club] || [];
  const os = w.teams[opp] || [];
  const lp = w.lineup.map((i) => sq.find((p) => p.id == i)).filter(Boolean);
  const op = auto(os, "4-4-2")
    .map((i) => os.find((p) => p.id == i))
    .filter(Boolean);

  const leftTeam = home ? w.club : opp;
  const rightTeam = home ? opp : w.club;

  const leftPlayers = computePlayerPositions(
    home ? lp : op,
    "left",
    home ? 1 : -1,
    s.ball,
    s.m
  );
  const rightPlayers = computePlayerPositions(
    home ? op : lp,
    "right",
    home ? -1 : 1,
    s.ball,
    s.m
  );

  const ptsInfo = getPointsEarned(s.us, s.os);

  return (
    <div className="mx-auto min-h-screen max-w-4xl space-y-3 p-4 text-slate-100">
      <div className="rounded-2xl border border-emerald-500/25 bg-gradient-to-b from-green-950 via-slate-900 to-slate-950 p-4 text-center shadow-xl">
        <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-emerald-300">
          <span>{cup ? "Kubok" : "Liga"}</span>
          <span>•</span>
          <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono font-bold text-emerald-200">
            {s.m}'
          </span>
          <span>•</span>
          <span className="rounded bg-amber-400/15 px-2.5 py-0.5 text-xs font-bold text-amber-300">
            Joriy ball: +{ptsInfo.pts} ({ptsInfo.label.split(" ")[0]})
          </span>
        </div>

        <div className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
          {leftTeam}{" "}
          <span className="text-emerald-400">
            {hs} : {as}
          </span>{" "}
          {rightTeam}
        </div>

        <div className="mt-1.5 text-xs font-medium text-amber-300">
          {s.momentum}
        </div>

        {s.ph == "play" && (
          <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1 text-xs text-slate-200">
            <input
              type="checkbox"
              checked={fast}
              onChange={(e) => setFast(e.target.checked)}
              className="accent-emerald-500"
            />
            Tezlashtirish
          </label>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-emerald-400/30 bg-slate-950 p-2.5 shadow-2xl">
        <div className="mb-2 flex items-center justify-between px-2 text-xs text-slate-300">
          <span className="font-semibold text-emerald-300">
            {home ? `🟢 ${w.club} (Siz)` : `🔴 ${opp}`}
          </span>
          <span className="text-slate-400">Jonli 2D maydon</span>
          <span className="font-semibold text-rose-300">
            {!home ? `🟢 ${w.club} (Siz)` : `🔴 ${opp}`}
          </span>
        </div>

        <div
          className={`relative h-64 w-full overflow-hidden rounded-xl border border-emerald-300/35 transition-colors duration-300 sm:h-72 ${
            s.flash === "goal-us"
              ? "ring-4 ring-emerald-400"
              : s.flash === "goal-os"
              ? "ring-4 ring-rose-500"
              : ""
          }`}
          style={{
            background:
              "repeating-linear-gradient(to right, #15803d 0px, #15803d 48px, #166534 48px, #166534 96px)",
          }}
        >
          <svg
            viewBox="0 0 800 400"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
          >
            <rect
              x="20"
              y="20"
              width="760"
              height="360"
              rx="10"
              fill="none"
              stroke="#ffffff"
              strokeWidth="4"
            />
            <line
              x1="400"
              y1="20"
              x2="400"
              y2="380"
              stroke="#ffffff"
              strokeWidth="3.5"
            />
            <circle
              cx="400"
              cy="200"
              r="62"
              fill="none"
              stroke="#ffffff"
              strokeWidth="3.5"
            />
            <circle cx="400" cy="200" r="5" fill="#ffffff" />
            <rect
              x="20"
              y="95"
              width="115"
              height="210"
              fill="none"
              stroke="#ffffff"
              strokeWidth="3.5"
            />
            <rect
              x="4"
              y="150"
              width="16"
              height="100"
              fill="none"
              stroke="#fde047"
              strokeWidth="3.5"
            />
            <rect
              x="665"
              y="95"
              width="115"
              height="210"
              fill="none"
              stroke="#ffffff"
              strokeWidth="3.5"
            />
            <rect
              x="780"
              y="150"
              width="16"
              height="100"
              fill="none"
              stroke="#fde047"
              strokeWidth="3.5"
            />
          </svg>

          {[
            ...leftPlayers.map((pl) => ({ ...pl, sideKey: "L", isOurs: home })),
            ...rightPlayers.map((pl) => ({ ...pl, sideKey: "R", isOurs: !home })),
          ].map((pl) => {
            const hasRed = pl.red || pl.yc >= 2;
            const hasYellow = !hasRed && pl.yc === 1;
            const hasInj = pl.inj > 0;

            return (
              <div
                key={`${pl.sideKey}-${pl.id}`}
                style={{ left: `${pl.x}%`, top: `${pl.y}%` }}
                title={`${pl.name} (${pl.pos})`}
                className="pointer-events-none absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition-all duration-200 ease-out"
              >
                {(hasRed || hasYellow || hasInj) && (
                  <div className="mb-0.5 flex items-center gap-0.5 rounded bg-slate-950/90 px-1 py-0.5 text-[8px] font-bold shadow">
                    {hasRed && (
                      <span className="inline-block h-2.5 w-2 rounded-[2px] bg-red-500" />
                    )}
                    {hasYellow && (
                      <span className="inline-block h-2.5 w-2 rounded-[2px] bg-amber-400" />
                    )}
                    {hasInj && (
                      <span className="inline-flex items-center gap-0.5 text-rose-300">
                        <Ambulance size={9} />
                        {pl.inj}
                      </span>
                    )}
                  </div>
                )}

                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full border border-white text-[9px] font-extrabold shadow sm:h-6 sm:w-6 sm:text-[10px] ${
                    pl.isOurs
                      ? "bg-emerald-500 text-slate-950"
                      : pl.sideKey === "L"
                      ? "bg-sky-500 text-slate-950"
                      : "bg-rose-500 text-white"
                  }`}
                >
                  {pl.pos === "GK"
                    ? "GK"
                    : pl.shortName.slice(0, 2).toUpperCase()}
                </span>
                <span className="mt-0.5 whitespace-nowrap rounded bg-slate-950/75 px-1 text-[9px] font-semibold text-white">
                  {pl.shortName}
                </span>
              </div>
            );
          })}

          <div
            style={{
              left: `${s.ball.x}%`,
              top: `${s.ball.y}%`,
            }}
            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2 transition-all duration-200 ease-out"
          >
            <div className="relative flex h-6 w-6 items-center justify-center rounded-full border-2 border-slate-900 bg-white text-[11px] shadow-[0_0_16px_rgba(255,255,255,0.95)]">
              ⚽
            </div>
          </div>
        </div>
      </div>

      {s.ph == "ht" && (
        <div className="space-y-3 rounded-2xl border border-emerald-700/70 bg-slate-900/90 p-4">
          <h3 className="font-semibold text-emerald-300">
            Tanaffus: tarkib va uslubni o'zgartiring
          </h3>
          <div className="flex flex-wrap gap-2">
            {STYLES.map((x) => (
              <button
                key={x}
                onClick={() => {
                  w.style = x;
                  re();
                }}
                className={`rounded-lg px-3 py-1 text-sm font-medium ${
                  w.style == x
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-800 text-slate-300"
                }`}
              >
                {x}
              </button>
            ))}
          </div>
          <Squad
            sq={w.teams[w.club]}
            lineup={w.lineup}
            form={w.form}
            onChange={(l) => {
              w.lineup = l;
              re();
            }}
          />
          <button
            onClick={() => {
              s.ph = "play";
              re();
            }}
            className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-500"
          >
            Ikkinchi bo'limni boshlash
          </button>
        </div>
      )}

      {s.ph == "end" && (
        <div className="space-y-2 rounded-2xl border border-emerald-500/30 bg-slate-900/90 p-3 text-center">
          <div className="text-sm font-bold text-amber-300">
            Yakuniy natija bo‘yicha ball: +{ptsInfo.pts} ({ptsInfo.label})
          </div>
          <button
            onClick={() =>
              done(
                w,
                home ? [s.us, s.os] : [s.os, s.us],
                s.pen,
                ptsInfo.pts
              )
            }
            className="w-full rounded-xl bg-emerald-600 py-3 font-semibold text-white hover:bg-emerald-500"
          >
            Davom etish
          </button>
        </div>
      )}

      <div className="max-h-72 space-y-1 overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900/95 p-3.5 text-sm">
        {s.log.map((x, i) => (
          <div
            key={i}
            className="border-b border-slate-800/70 py-1 last:border-none"
          >
            {x}
          </div>
        ))}
        {!s.log.length && (
          <div className="text-slate-500">O'yin boshlanmoqda...</div>
        )}
      </div>
    </div>
  );
}