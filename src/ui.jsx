import { useState } from "react";
import { Ban } from "lucide-react";

export const m$ = (v) => "€" + v.toFixed(1) + "M";

const col = {
  GK: "bg-yellow-400",
  DEF: "bg-sky-400",
  MID: "bg-emerald-400",
  FWD: "bg-rose-400",
};

const slotCol = {
  GK: "bg-yellow-400 text-black",
  LB: "bg-sky-400 text-black",
  CB: "bg-sky-500 text-slate-950",
  RB: "bg-sky-400 text-black",
  LM: "bg-emerald-300 text-black",
  CDM: "bg-teal-400 text-black",
  CM: "bg-emerald-400 text-black",
  RM: "bg-emerald-300 text-black",
  CAM: "bg-lime-400 text-black",
  LW: "bg-rose-400 text-black",
  ST: "bg-rose-500 text-white",
  RW: "bg-rose-400 text-black",
};

const slotToGroup = {
  GK: "GK",
  LB: "DEF",
  CB: "DEF",
  RB: "DEF",
  LM: "MID",
  CDM: "MID",
  CM: "MID",
  RM: "MID",
  CAM: "MID",
  LW: "FWD",
  ST: "FWD",
  RW: "FWD",
};

const DETAILED_SLOTS = ["GK", "LB", "CB", "RB", "LM", "CDM", "CM", "RM", "CAM", "LW", "ST", "RW"];

function getExactPos(p, fallbackSlot) {
  if (!p) return fallbackSlot || "CM";
  if (fallbackSlot && DETAILED_SLOTS.includes(fallbackSlot)) return fallbackSlot;
  if (p.slot && DETAILED_SLOTS.includes(p.slot)) return p.slot;
  if (p.exactPos && DETAILED_SLOTS.includes(p.exactPos)) return p.exactPos;
  if (DETAILED_SLOTS.includes(p.pos)) return p.pos;

  const seedStr = String(p.id ?? p.name ?? "");
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) % 1000;
  }

  if (p.pos === "GK") return "GK";
  if (p.pos === "DEF") {
    const defs = ["LB", "CB", "CB", "RB"];
    return defs[hash % defs.length];
  }
  if (p.pos === "MID") {
    const mids = ["CDM", "CM", "CAM", "LM", "RM"];
    return mids[hash % mids.length];
  }
  if (p.pos === "FWD") {
    const fwds = ["LW", "ST", "RW"];
    return fwds[hash % fwds.length];
  }
  return p.pos || "CM";
}

const PITCH_LAYOUTS = {
  "4-3-3": [
    ["LW", "ST", "RW"],
    ["CM", "CM", "CM"],
    ["LB", "CB", "CB", "RB"],
    ["GK"],
  ],
  "4-2-3-1": [
    ["ST"],
    ["LW", "CAM", "RW"],
    ["CDM", "CDM"],
    ["LB", "CB", "CB", "RB"],
    ["GK"],
  ],
  "4-4-2": [
    ["ST", "ST"],
    ["LM", "CM", "CM", "RM"],
    ["LB", "CB", "CB", "RB"],
    ["GK"],
  ],
  "3-5-2": [
    ["ST", "ST"],
    ["LM", "CM", "CAM", "CM", "RM"],
    ["CB", "CB", "CB"],
    ["GK"],
  ],
};

function detectFormation(xi) {
  const d = xi.filter((p) => p.pos === "DEF").length;
  const m = xi.filter((p) => p.pos === "MID").length;
  const f = xi.filter((p) => p.pos === "FWD").length;
  if (d === 3 && m >= 4) return "3-5-2";
  if (f === 2 && m >= 4) return "4-4-2";
  if (m >= 4 && f === 1) return "4-2-3-1";
  return "4-3-3";
}

function assignPlayersToSlots(xi, formation) {
  const rows = PITCH_LAYOUTS[formation] || PITCH_LAYOUTS["4-3-3"];
  const pool = {
    GK: xi.filter((p) => p.pos === "GK"),
    DEF: xi.filter((p) => p.pos === "DEF"),
    MID: xi.filter((p) => p.pos === "MID"),
    FWD: xi.filter((p) => p.pos === "FWD"),
  };
  const usedIds = new Set();

  const mappedRows = rows.map((rowSlots) =>
    rowSlots.map((slotCode) => {
      const grp = slotToGroup[slotCode] || "MID";
      let chosen = pool[grp].find((p) => !usedIds.has(p.id));
      if (!chosen) {
        chosen = xi.find((p) => !usedIds.has(p.id)) || null;
      }
      if (chosen) usedIds.add(chosen.id);
      return { slot: slotCode, player: chosen };
    })
  );

  const leftovers = xi.filter((p) => !usedIds.has(p.id));
  if (leftovers.length) {
    mappedRows.splice(
      1,
      0,
      leftovers.map((p) => ({
        slot: getExactPos(p),
        player: p,
      }))
    );
  }

  return mappedRows;
}

export const P = ({ p, sel, matchTarget, onClick, right, slot }) => {
  const exactPos = getExactPos(p, slot);
  const badgeStyle = slotCol[exactPos] || `${col[p.pos] || "bg-slate-400"} text-black`;

  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-sm transition ${
        sel
          ? "border-amber-300 bg-emerald-950/90 ring-2 ring-amber-300/50"
          : matchTarget
          ? "border-emerald-400/80 bg-emerald-950/50"
          : "border-slate-800 bg-slate-900/80"
      } ${onClick ? "cursor-pointer hover:border-emerald-400" : ""}`}
    >
      <span className={`${badgeStyle} w-11 rounded text-center text-xs font-extrabold`}>
        {exactPos}
      </span>
      <span className="flex-1 truncate font-medium text-slate-100">{p.name}</span>
      {p.inj > 0 && (
        <span className="flex items-center gap-0.5 text-xs text-rose-400">
          <Ban size={12} />
          {p.inj}
        </span>
      )}
      <span className="text-xs text-slate-400">⚡{100 - p.fat}%</span>
      <b className="w-7 text-right text-emerald-400">{p.ovr}</b>
      <span className="w-16 text-right text-xs text-slate-300">{m$(p.price)}</span>
      {right}
    </div>
  );
};

const PitchPlayer = ({ slot, p, sel, matchTarget, onClick }) => {
  if (!p) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`flex w-20 sm:w-24 flex-col items-center justify-center rounded-xl border border-dashed px-1.5 py-2 text-center transition ${
          matchTarget
            ? "border-amber-300 bg-amber-400/15 text-amber-200"
            : "border-white/30 bg-slate-950/45 text-white/60"
        }`}
      >
        <span
          className={`${
            slotCol[slot] || "bg-slate-400 text-black"
          } rounded px-1.5 py-0.5 text-[10px] font-extrabold`}
        >
          {slot}
        </span>
        <span className="mt-1 text-[10px]">{matchTarget ? "Shu yerga qo‘y" : "Bo‘sh"}</span>
      </button>
    );
  }

  const energy = Math.max(0, 100 - (p.fat || 0));
  const lastName = p.name.trim().split(" ").slice(-1)[0];

  return (
    <button
      type="button"
      onClick={onClick}
      title={`${p.name} • Pozitsiya: ${slot} (${p.pos}) • Reyting: ${p.ovr} • Energiya: ${energy}%`}
      className={`relative flex w-20 sm:w-24 flex-col items-center rounded-xl border px-1.5 py-1.5 text-center backdrop-blur-md transition ${
        sel
          ? "scale-105 border-amber-300 bg-slate-950/95 shadow-lg shadow-amber-400/30 ring-2 ring-amber-300/60"
          : matchTarget
          ? "border-amber-300/80 bg-slate-950/85 hover:scale-105"
          : "border-white/25 bg-slate-950/80 hover:scale-105 hover:border-emerald-300"
      }`}
    >
      <div className="flex w-full items-center justify-between gap-1 text-[10px] font-bold">
        <span className={`${slotCol[slot] || col[p.pos]} rounded px-1 py-0.5 font-extrabold`}>
          {slot}
        </span>
        <span className="rounded bg-emerald-500/20 px-1 py-0.5 text-emerald-300">{p.ovr}</span>
      </div>

      <div className="mt-1 flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-slate-800/90 text-[11px] font-extrabold text-white">
        {lastName.slice(0, 2).toUpperCase()}
      </div>

      <span className="mt-1 w-full truncate text-[11px] font-semibold text-white">
        {lastName}
      </span>

      <div className="mt-0.5 flex items-center gap-1 text-[10px]">
        <span
          className={
            energy > 65 ? "text-emerald-300" : energy > 40 ? "text-amber-300" : "text-rose-400"
          }
        >
          ⚡{energy}%
        </span>
        {p.inj > 0 && (
          <span className="flex items-center text-red-400">
            <Ban size={10} />
            {p.inj}
          </span>
        )}
      </div>
    </button>
  );
};

const PitchLines = () => (
  <svg
    viewBox="0 0 600 820"
    preserveAspectRatio="none"
    className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
  >
    <rect x="24" y="24" width="552" height="772" rx="14" fill="none" stroke="#ecfdf5" strokeWidth="4" />
    <line x1="24" y1="410" x2="576" y2="410" stroke="#ecfdf5" strokeWidth="3.5" />
    <circle cx="300" cy="410" r="78" fill="none" stroke="#ecfdf5" strokeWidth="3.5" />
    <circle cx="300" cy="410" r="5" fill="#ecfdf5" />
    <rect x="145" y="24" width="310" height="125" fill="none" stroke="#ecfdf5" strokeWidth="3.5" />
    <rect x="220" y="24" width="160" height="50" fill="none" stroke="#ecfdf5" strokeWidth="3" />
    <rect x="145" y="671" width="310" height="125" fill="none" stroke="#ecfdf5" strokeWidth="3.5" />
    <rect x="220" y="746" width="160" height="50" fill="none" stroke="#ecfdf5" strokeWidth="3" />
  </svg>
);

export function Squad({ sq, lineup, onChange, form }) {
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState("");
  const by = (id) => sq.find((p) => p.id == id);

  const click = (p, targetSlot) => {
    if (!p) {
      // Bo'sh slotga zaxiradagi mos guruhdagi o'yinchini qo'yish
      if (!s) return;
      const a = by(s);
      setS(null);
      if (!a || lineup.includes(a.id)) return;
      if (a.inj) {
        setMsg("Jarohatlangan futbolchi tarkibga qo'yilmaydi!");
        return;
      }
      const needGrp = slotToGroup[targetSlot];
      if (needGrp && a.pos !== needGrp) {
        setMsg(`${targetSlot} pozitsiyasiga faqat ${needGrp} guruhidagi o'yinchi qo'yiladi.`);
        return;
      }
      if (lineup.length < 11) {
        setMsg("");
        onChange([...lineup, a.id]);
      }
      return;
    }

    if (!s) {
      setMsg("");
      return setS(p.id);
    }

    if (s == p.id) {
      setS(null);
      setMsg("");
      return;
    }

    const a = by(s);
    setS(null);
    if (!a) return;

    if (a.pos != p.pos) {
      setMsg(`Pozitsiya guruhi mos emas: ${a.name} (${a.pos}) va ${p.name} (${p.pos}). Bir xil guruhdagi o'yinchini tanlang.`);
      return;
    }

    const inA = lineup.includes(a.id),
      inB = lineup.includes(p.id);

    if (inA == inB) {
      setMsg("Biri asosiy tarkibda, ikkinchisi zaxirada bo'lishi kerak.");
      return;
    }

    const out = inA ? a : p,
      inn = inA ? p : a;

    if (inn.inj) {
      setMsg(`${inn.name} jarohatlangan — asosiy tarkibga qo'yilmaydi!`);
      return;
    }

    setMsg("");
    onChange(lineup.map((i) => (i == out.id ? inn.id : i)));
  };

  const selectedPlayer = s ? by(s) : null;
  const xi = lineup.map(by).filter(Boolean);
  const bench = sq.filter((p) => !lineup.includes(p.id));
  const ord = ["GK", "DEF", "MID", "FWD"];
  const activeForm = PITCH_LAYOUTS[form] ? form : detectFormation(xi);
  const pitchRows = assignPlayersToSlots(xi, activeForm);

  const isTarget = (candidate) => {
    if (!selectedPlayer || !candidate) return false;
    if (selectedPlayer.id == candidate.id) return false;
    if (selectedPlayer.pos != candidate.pos) return false;
    const selInXi = lineup.includes(selectedPlayer.id);
    const candInXi = lineup.includes(candidate.id);
    return selInXi != candInXi;
  };

  return (
    <div className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/35 p-3 sm:p-4 shadow-2xl">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-300">
          Almashtirish: <b className="text-emerald-300">GK, DEF, MID, FWD</b> guruhidagi bir o‘yinchini (maydondan yoki zaxiradan) bosing, keyin mos o‘yinchini bosing.
        </p>
        {msg && <span className="text-xs font-medium text-amber-300">{msg}</span>}
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="mb-1.5 flex items-center justify-between px-1">
            <h3 className="font-semibold text-emerald-300">
              Asosiy {xi.length}/11 • {activeForm}
            </h3>
            {selectedPlayer && (
              <span className="text-xs text-amber-300">
                Tanlandi: {selectedPlayer.name} ({selectedPlayer.pos}) — bekor qilish uchun yana bosing
              </span>
            )}
          </div>

          <div
            className="relative flex min-h-[540px] flex-col justify-between overflow-hidden rounded-2xl border border-emerald-400/35 p-3 sm:p-4 shadow-xl"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.14), transparent 70%), repeating-linear-gradient(to bottom, #0f5132 0px, #0f5132 64px, #14532d 64px, #14532d 128px)",
            }}
          >
            <PitchLines />

            {pitchRows.map((row, idx) => (
              <div
                key={idx}
                className="relative z-10 flex items-center justify-around gap-1.5 sm:gap-3"
              >
                {row.map((item, j) => {
                  const emptyTarget =
                    !item.player &&
                    selectedPlayer &&
                    !lineup.includes(selectedPlayer.id) &&
                    slotToGroup[item.slot] === selectedPlayer.pos;

                  return (
                    <PitchPlayer
                      key={item.player ? item.player.id : `${item.slot}-${idx}-${j}`}
                      slot={item.slot}
                      p={item.player}
                      sel={item.player && s == item.player.id}
                      matchTarget={isTarget(item.player) || emptyTarget}
                      onClick={() => click(item.player, item.slot)}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-1.5 rounded-2xl border border-slate-800/90 bg-slate-950/85 p-3 backdrop-blur-sm">
          <h3 className="mb-2 font-semibold text-slate-200">Zaxira ({bench.length})</h3>
          {ord.flatMap((k) => bench.filter((p) => p.pos == k)).map((p) => (
            <P
              key={p.id}
              p={p}
              sel={s == p.id}
              matchTarget={isTarget(p)}
              onClick={() => click(p)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}