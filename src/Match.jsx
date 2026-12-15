import { useEffect, useRef, useState } from "react";
import { auto, str, chance, R, STYLES } from "./engine";
import { Squad } from "./ui";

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
    // teamSide: "home" | "away"
    const s = S.current;
    const laneY = R(18, 82);
    if (danger) {
      s.ball = {
        x: teamSide === "home" ? R(78, 94) : R(6, 22),
        y: R(28, 72),
      };
      return;
    }
    s.ball = {
      x: teamSide === "home" ? R(48, 82) : R(18, 52),
      y: laneY,
    };
  };

  useEffect(() => {
    const t = setInterval(() => {
      const s = S.current;
      if (s.ph != "play") return;

      const w = W.current,
        sq = w.teams[w.club],
        os = w.teams[opp];
      const lp = w.lineup.map((i) => sq.find((p) => p.id == i)).filter(Boolean),
        op = auto(os, "4-4-2").map((i) => os.find((p) => p.id == i));
      const A = str(lp, w.style),
        B = str(op, STYLES[1]);

      s.m++;
      s.flash = "";

      const ev = (x) => s.log.unshift(s.m + "' " + x);

      const usAttackChance = Math.min(0.85, Math.max(0.15, 0.48 + (A.a - B.d) / 140));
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
          .flatMap((p) => Array(p.pos == "FWD" ? 4 : p.pos == "MID" ? 2 : 1).fill(p));
        const scorer = c[R(0, c.length - 1)] || lp[0];
        s.us++;
        s.momentum = `⚽ GOL! ${w.club}`;
        s.flash = "goal-us";
        s.ball = { x: home ? 95 : 5, y: R(38, 62) };
        ev("⚽ GOL! " + scorer.name + " (" + w.club + ")");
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
        s.os++;
        s.momentum = `⚽ GOL! ${opp}`;
        s.flash = "goal-os";
        s.ball = { x: home ? 5 : 95, y: R(38, 62) };
        ev("⚽ " + opp + " gol urdi: " + scorer.name);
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
          s.yc[p.id] = (s.yc[p.id] || 0) + 1;
          if (s.yc[p.id] > 1) {
            ev("🟥 Qizil kartochka: " + p.name);
            w.lineup = w.lineup.filter((i) => i != p.id);
          } else ev("🟨 Sariq kartochka: " + p.name);
        }
      }

      if (Math.random() < 0.004) {
        const p = lp[R(0, lp.length - 1)];
        if (p) {
          p.inj = R(2, 5);
          ev("🚑 Jarohat: " + p.name);
          w.lineup = w.lineup.filter((i) => i != p.id);
          const b = sq
            .filter((x) => x.pos == p.pos && !x.inj && !w.lineup.includes(x.id))
            .sort((a, b) => b.ovr - a.ovr)[0];
          if (b) {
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
        s.momentum = "O'yin yakunlandi";
        ev("🏁 O'yin yakunlandi");
        if (cup && s.us == s.os) {
          s.pen = Math.random() < 0.5 + (A.a - B.a) / 100;
          ev("🥅 Penaltilar seriyasi: " + (s.pen ? "g'alaba" : "mag'lubiyat"));
        }
      }

      re();
    }, fast ? 40 : 200);
    return () => clearInterval(t);
  }, [fast]);

  const s = S.current,
    w = W.current,
    hs = home ? s.us : s.os,
    as = home ? s.os : s.us;

  const leftTeam = home ? w.club : opp;
  const rightTeam = home ? opp : w.club;

  return (
    <div className="mx-auto min-h-screen max-w-4xl space-y-3 p-4 text-slate-100">
      {/* Yuqori hisob paneli */}
      <div className="rounded-2xl border border-emerald-500/25 bg-gradient-to-b from-green-950 via-slate-900 to-slate-950 p-4 text-center shadow-xl">
        <div className="flex items-center justify-center gap-2 text-sm text-emerald-300">
          <span>{cup ? "Kubok" : "Liga"}</span>
          <span>•</span>
          <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono font-bold text-emerald-200">
            {s.m}'
          </span>
        </div>

        <div className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
          {leftTeam} <span className="text-emerald-400">{hs} : {as}</span> {rightTeam}
        </div>

        <div className="mt-1.5 text-xs font-medium text-amber-300">{s.momentum}</div>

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

      {/* 2D Jonli futbol maydoni va harakatlanuvchi to'p */}
      <div className="overflow-hidden rounded-2xl border border-emerald-400/30 bg-slate-950 p-2.5 shadow-2xl">
        <div className="mb-2 flex items-center justify-between px-2 text-xs text-slate-300">
          <span className="font-semibold text-emerald-300">
            {home ? `🏠 ${w.club} (Siz)` : `✈️ ${opp}`}
          </span>
          <span className="text-slate-400">Jonli maydon translyatsiyasi</span>
          <span className="font-semibold text-sky-300">
            {!home ? `🏠 ${w.club} (Siz)` : `✈️ ${opp}`}
          </span>
        </div>

        <div
          className={`relative h-56 sm:h-64 w-full overflow-hidden rounded-xl border border-emerald-300/35 transition-colors duration-300 ${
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
          {/* Maydon chiziqlari */}
          <svg
            viewBox="0 0 800 400"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
          >
            <rect x="20" y="20" width="760" height="360" rx="10" fill="none" stroke="#ffffff" strokeWidth="4" />
            <line x1="400" y1="20" x2="400" y2="380" stroke="#ffffff" strokeWidth="3.5" />
            <circle cx="400" cy="200" r="62" fill="none" stroke="#ffffff" strokeWidth="3.5" />
            <circle cx="400" cy="200" r="5" fill="#ffffff" />
            {/* Chap jarima maydoni va darvoza */}
            <rect x="20" y="95" width="115" height="210" fill="none" stroke="#ffffff" strokeWidth="3.5" />
            <rect x="4" y="150" width="16" height="100" fill="none" stroke="#fde047" strokeWidth="3.5" />
            {/* O'ng jarima maydoni va darvoza */}
            <rect x="665" y="95" width="115" height="210" fill="none" stroke="#ffffff" strokeWidth="3.5" />
            <rect x="780" y="150" width="16" height="100" fill="none" stroke="#fde047" strokeWidth="3.5" />
          </svg>

          {/* Harakatlanuvchi futbol to'pi */}
          <div
            style={{
              left: `${s.ball.x}%`,
              top: `${s.ball.y}%`,
            }}
            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2 transition-all duration-200 ease-out"
          >
            <div className="relative flex h-6 w-6 items-center justify-center rounded-full border-2 border-slate-900 bg-white text-[11px] shadow-[0_0_16px_rgba(255,255,255,0.9)]">
              ⚽
            </div>
          </div>
        </div>
      </div>

      {/* Tanaffus menyusi */}
      {s.ph == "ht" && (
        <div className="space-y-3 rounded-2xl border border-emerald-700/70 bg-slate-900/90 p-4">
          <h3 className="font-semibold text-emerald-300">Tanaffus: tarkib va uslubni o'zgartiring</h3>
          <div className="flex flex-wrap gap-2">
            {STYLES.map((x) => (
              <button
                key={x}
                onClick={() => {
                  w.style = x;
                  re();
                }}
                className={`rounded-lg px-3 py-1 text-sm font-medium ${
                  w.style == x ? "bg-emerald-600 text-white" : "bg-slate-800 text-slate-300"
                }`}
              >
                {x}
              </button>
            ))}
          </div>
          <Squad
            sq={w.teams[w.club]}
            lineup={w.lineup}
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

      {/* O'yin yakuni tugmasi */}
      {s.ph == "end" && (
        <button
          onClick={() => done(w, home ? [s.us, s.os] : [s.os, s.us], s.pen)}
          className="w-full rounded-xl bg-emerald-600 py-3 font-semibold text-white hover:bg-emerald-500"
        >
          Davom etish
        </button>
      )}

      {/* Matnli translyatsiya lentasi */}
      <div className="max-h-72 space-y-1 overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900/95 p-3.5 text-sm">
        {s.log.map((x, i) => (
          <div key={i} className="border-b border-slate-800/70 py-1 last:border-none">
            {x}
          </div>
        ))}
        {!s.log.length && <div className="text-slate-500">O'yin boshlanmoqda...</div>}
      </div>
    </div>
  );
}