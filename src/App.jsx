import { useEffect, useState } from "react";
import { Wallet, Users, ArrowLeftRight, Table2, Play, RotateCcw, Home } from "lucide-react";
import { CLUBS } from "./data";
import { newGame, newSeason, finishRound, finishCup, buy, sell, auto, sorted, FORMS, STYLES } from "./engine";
import { P, Squad, m$ } from "./ui";
import Match from "./Match";

const nextOf = (g) => {
  if (g.phase == "cup") return { opp: g.cup.teams[g.cup.teams.indexOf(g.club) ^ 1], home: true, cup: true };
  const p = g.fixtures[g.round].find((x) => x.includes(g.club));
  return { opp: p[0] == g.club ? p[1] : p[0], home: p[0] == g.club, cup: false };
};
const Btn = ({ on, ...r }) => <button {...r} className={`rounded-lg px-3 py-1.5 text-sm ${on ? "bg-green-600 font-semibold" : "bg-slate-800 hover:bg-slate-700"}`} />;

function Pick({ onStart }) {
  const [c, setC] = useState("");
  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4">
      <h1 className="text-3xl font-bold text-green-400">Futbol Murabbiyi</h1>
      <p className="text-slate-400">Klubingizni tanlang va bosh murabbiy sifatida mavsumni boshlang.</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {Object.entries(CLUBS).map(([k, v]) => (
          <button key={k} onClick={() => onStart(newGame(k, false))} className="flex justify-between rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-left hover:border-green-500">
            <span>{k}</span><span className="text-xs text-slate-400">{v[0] >= 76 ? "Grand klub" : "O'rta/kichik klub"}</span>
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <input value={c} onChange={(e) => setC(e.target.value)} placeholder="O'z klubingiz nomi" className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2" />
        <Btn on onClick={() => c.trim() && !CLUBS[c.trim()] && onStart(newGame(c.trim(), true))}>Yangi klub yaratish</Btn>
      </div>
    </div>
  );
}

export default function App() {
  const [g, setG] = useState(() => { try { return JSON.parse(localStorage.getItem("fm-save")); } catch { return null; } });
  const [tab, setTab] = useState("home"), [live, setLive] = useState(null), [mode, setMode] = useState("buy"), [f, setF] = useState({ q: "", pos: "", o: 0, p: 999 });
  useEffect(() => { g ? localStorage.setItem("fm-save", JSON.stringify(g)) : localStorage.removeItem("fm-save"); }, [g]);
  const upd = (fn) => { const x = structuredClone(g); const e = fn(x); e ? alert(e) : setG(x); };
  if (!g) return <Pick onStart={setG} />;
  if (live) return <Match g={g} {...live} done={(w, r, pen) => { w.phase == "league" ? finishRound(w, r) : finishCup(w, r, pen); setG(w); setLive(null); }} />;
  const sq = g.teams[g.club], nx = g.phase != "end" ? nextOf(g) : null, tb = sorted(g);
  const tabs = [["home", Home, "Bosh sahifa"], ["squad", Users, "Tarkib"], ["market", ArrowLeftRight, "Transfer"], ["table", Table2, "Jadval"]];
  const market = Object.entries(g.teams).filter(([k]) => k != g.club).flatMap(([, v]) => v).filter((p) => p.name.toLowerCase().includes(f.q.toLowerCase()) && (!f.pos || p.pos == f.pos) && p.ovr >= f.o && p.price <= f.p).sort((a, b) => b.ovr - a.ovr).slice(0, 40);
  const Table = ({ rows }) => (
    <table className="w-full text-sm"><thead className="text-slate-400"><tr><th className="text-left">#</th><th className="text-left">Klub</th><th>O</th><th>G</th><th>D</th><th>M</th><th>TF</th><th>Och</th></tr></thead>
      <tbody>{rows.map(([k, r], i) => <tr key={k} className={`${k == g.club ? "bg-green-900/40 font-semibold" : ""} text-center`}><td className="text-left">{i + 1}</td><td className="text-left">{k}</td><td>{r.p}</td><td>{r.w}</td><td>{r.d}</td><td>{r.l}</td><td>{r.gf - r.ga}</td><td>{r.pts}</td></tr>)}</tbody></table>
  );
  const pos = tb.findIndex((r) => r[0] == g.club) + 1;
  return (
    <div className="mx-auto max-w-4xl space-y-3 p-3">
      <header className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gradient-to-r from-green-900 to-slate-900 p-3">
        <div><b className="text-lg">{g.club}</b><div className="text-xs text-green-200">{g.season}-mavsum • {g.phase == "league" ? `${g.round + 1}-tur` : g.phase == "cup" ? "Kubok" : "Mavsum yakuni"}</div></div>
        <div className="flex items-center gap-3"><span className="flex items-center gap-1 font-semibold"><Wallet size={16} />{m$(g.budget)}</span>
          <Btn onClick={() => confirm("Yangi o'yin boshlansinmi? Barcha progress o'chadi.") && setG(null)}><RotateCcw size={14} className="inline" /> Yangi o'yin</Btn></div>
      </header>
      <nav className="flex gap-2 overflow-x-auto">{tabs.map(([k, I, t]) => <Btn key={k} on={tab == k} onClick={() => setTab(k)}><I size={14} className="mr-1 inline" />{t}</Btn>)}</nav>

      {tab == "home" && (
        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-2 rounded-xl border border-slate-700 bg-slate-900 p-4"><h3 className="font-semibold text-green-400">Klub Prezidenti</h3>
            <p className="text-sm">"{g.pres.msg}"</p><p className="text-sm">Mavsum byudjeti: <b>{m$(g.pres.b)}</b></p><p className="text-sm">Maqsad: <b>{g.pres.goal}</b></p></div>
          <div className="space-y-2 rounded-xl border border-slate-700 bg-slate-900 p-4"><h3 className="font-semibold text-green-400">{g.phase == "end" ? "Mavsum natijalari" : g.phase == "cup" ? `Kubok: ${g.cup.names[g.cup.r]}` : "Keyingi o'yin"}</h3>
            {nx && <><p>{nx.home ? `${g.club} — ${nx.opp}` : `${nx.opp} — ${g.club}`}</p>
              <p className="text-xs text-slate-400">Sxema {g.form} • {g.style}</p>
              {g.lineup.length < 11 && <p className="text-sm text-red-400">Asosiy tarkibda 11 ta o'yinchi yo'q — Tarkib bo'limini tekshiring.</p>}
              <button disabled={g.lineup.length < 11} onClick={() => setLive(nx)} className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 font-semibold disabled:opacity-40"><Play size={16} />O'yinni boshlash</button></>}
            {g.phase == "end" && <>
              <p>Ligada {pos}-o'rin. {pos <= (g.big ? 1 : 6) ? "Prezident maqsadi bajarildi!" : "Prezident maqsadi bajarilmadi."}</p>
              <p>{g.cup.won ? "Kubok g'olibi!" : `Kubok: ${g.cup.out}`}</p>
              <button onClick={() => upd((x) => { newSeason(x); })} className="rounded-lg bg-green-600 px-4 py-2 font-semibold">Keyingi mavsumga o'tish</button></>}
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-4"><h3 className="mb-2 font-semibold text-green-400">So'nggi natijalar</h3>{g.log.slice(0, 6).map((x, i) => <div key={i} className="text-sm">{x}</div>)}{!g.log.length && <p className="text-sm text-slate-500">Hali o'yin o'ynalmagan.</p>}</div>
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-4"><h3 className="mb-2 font-semibold text-green-400">Jadval (top 5)</h3><Table rows={tb.slice(0, 5)} /></div>
        </div>
      )}

      {tab == "squad" && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">{Object.keys(FORMS).map((k) => <Btn key={k} on={g.form == k} onClick={() => upd((x) => { x.form = k; x.lineup = auto(x.teams[x.club], k); })}>{k}</Btn>)}</div>
          <div className="flex flex-wrap gap-2">{STYLES.map((k) => <Btn key={k} on={g.style == k} onClick={() => upd((x) => { x.style = k; })}>{k}</Btn>)}</div>
          <Squad sq={sq} lineup={g.lineup} onChange={(l) => upd((x) => { x.lineup = l; })} />
        </div>
      )}

      {tab == "market" && (
        <div className="space-y-3">
          <div className="flex gap-2"><Btn on={mode == "buy"} onClick={() => setMode("buy")}>Sotib olish</Btn><Btn on={mode == "sell"} onClick={() => setMode("sell")}>Sotish</Btn></div>
          {mode == "buy" ? <>
            <div className="flex flex-wrap gap-2 text-sm">
              <input placeholder="Ism bo'yicha" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1" />
              <select value={f.pos} onChange={(e) => setF({ ...f, pos: e.target.value })} className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1"><option value="">Barcha pozitsiya</option>{["GK", "DEF", "MID", "FWD"].map((p) => <option key={p}>{p}</option>)}</select>
              <input type="number" placeholder="Min reyting" onChange={(e) => setF({ ...f, o: +e.target.value || 0 })} className="w-28 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1" />
              <input type="number" placeholder="Maks narx (M)" onChange={(e) => setF({ ...f, p: +e.target.value || 999 })} className="w-32 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1" />
            </div>
            <div className="space-y-1">{market.map((p) => <P key={p.id} p={p} right={<><span className="hidden w-28 truncate text-xs text-slate-400 sm:block">{p.club}</span><Btn onClick={() => upd((x) => buy(x, p.id))}>Sotib olish</Btn></>} />)}</div>
          </> : <div className="space-y-1">{sq.map((p) => <P key={p.id} p={p} right={<Btn onClick={() => upd((x) => sell(x, p.id))}>Sotish</Btn>} />)}</div>}
        </div>
      )}

      {tab == "table" && <div className="rounded-xl bg-slate-900 p-3"><Table rows={tb} /></div>}
    </div>
  );
}
