import {
  CLUBS,
  HISTORIC_ROSTERS,
  getClubRosterForYear,
  getTransferPoolForYear,
} from "./data";

export const FORMS = {
  "4-3-3": { GK: 1, DEF: 4, MID: 3, FWD: 3 },
  "4-2-3-1": { GK: 1, DEF: 4, MID: 5, FWD: 1 },
  "4-4-2": { GK: 1, DEF: 4, MID: 4, FWD: 2 },
  "3-5-2": { GK: 1, DEF: 3, MID: 5, FWD: 2 },
};

export const STYLES = ["Hujumkor", "Muvozanatli", "Himoyaviy / Pressing"];
export const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

let n = Date.now();
const LN = [
  "Karimov", "Silva", "Rossi", "Muller", "Dubois", "Petrov", "Garcia", "Jones",
  "Yilmaz", "Costa", "Nilsson", "Kowalski", "Ali", "Santos", "Novak", "Brown",
];

export const price = (o) => Math.max(0.5, +(((o - 55) ** 2) / 12).toFixed(1));

const VALID_GROUPS = new Set(["GK", "DEF", "MID", "FWD"]);

const normalizeGroup = (rawGroup, exactPos) => {
  const g = (rawGroup || "").trim().toUpperCase();
  if (VALID_GROUPS.has(g)) return g;
  const e = (exactPos || "").trim().toUpperCase();
  if (e === "GK") return "GK";
  if (["CB", "RB", "LB", "RWB", "LWB", "SW"].includes(e)) return "DEF";
  if (["ST", "CF", "LW", "RW", "LF", "RF"].includes(e)) return "FWD";
  return "MID";
};

const mk = (club, name, pos, ovr, exactPos = "") => {
  const safePos = normalizeGroup(pos, exactPos);
  const safeOvr = Number.isFinite(+ovr) && +ovr > 0 ? +ovr : 70;
  return {
    id: "p" + n++,
    name: (name || "Player").trim(),
    pos: safePos,
    exactPos: (exactPos || safePos).trim(),
    ovr: safeOvr,
    price: price(safeOvr),
    club,
    inj: 0,
    fat: 0,
  };
};

export const filler = (club, pos, base) =>
  mk(
    club,
    "ABDEFGJKMNRST"[R(0, 12)] + ". " + LN[R(0, 15)],
    pos,
    Math.max(50, (Number.isFinite(+base) ? +base : 70) + R(-5, 5))
  );

function mkSquad(club, base, stars = "") {
  const safeBase = Number.isFinite(+base) ? +base : 70;
  const s =
    typeof stars === "string" && stars.trim()
      ? stars
          .split(",")
          .map((raw) => {
            const [a, b, c, d] = raw.split(":");
            if (!a || !a.trim()) return null;
            return mk(club, a, b, c, d);
          })
          .filter(Boolean)
      : [];

  const need = { GK: 2, DEF: 6, MID: 6, FWD: 5 };
  s.forEach((p) => {
    if (need[p.pos] > 0) need[p.pos]--;
  });
  for (const k in need) {
    for (let i = 0; i < need[k]; i++) {
      s.push(filler(club, k, safeBase));
    }
  }
  return s;
}

export const auto = (sq, f) => {
  const c = FORMS[f] || FORMS["4-3-3"],
    ids = [];
  for (const k in c) {
    sq.filter((p) => p.pos == k && !p.inj)
      .sort((a, b) => b.ovr - a.ovr)
      .slice(0, c[k])
      .forEach((p) => ids.push(p.id));
  }
  return ids;
};

export function str(ps, style) {
  const e = (p) => p.ovr - p.fat / 10;
  const av = (a) => (a.length ? a.reduce((s, p) => s + e(p), 0) / a.length : 40);
  const k = style == STYLES[0] ? 3 : style == STYLES[2] ? -3 : 0;
  return {
    a: av(ps.filter((p) => p.pos == "MID" || p.pos == "FWD")) + k,
    d: av(ps.filter((p) => p.pos == "GK" || p.pos == "DEF")) - k,
  };
}

export const chance = (a, d, home) =>
  Math.min(0.08, 0.015 * Math.pow((a * (home ? 1.05 : 1)) / Math.max(1, d), 8));

const quick = (A, B) => {
  let x = 0,
    y = 0;
  for (let m = 0; m < 90; m++) {
    if (Math.random() < chance(A.a, B.d, 1)) x++;
    if (Math.random() < chance(B.a, A.d, 0)) y++;
  }
  return [x, y];
};

export const fix = (t) => {
  const r = [],
    k = t.length;
  let a = [...t];
  for (let i = 0; i < k - 1; i++) {
    r.push(Array.from({ length: k / 2 }, (_, j) => [a[j], a[k - 1 - j]]));
    a.splice(1, 0, a.pop());
  }
  return r;
};

export const tbl = (t) =>
  Object.fromEntries(
    t.map((x) => [x, { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }])
  );

export const sorted = (g) =>
  Object.entries(g.table).sort(
    (a, b) =>
      b[1].pts - a[1].pts ||
      b[1].gf - b[1].ga - (a[1].gf - a[1].ga) ||
      b[1].gf - a[1].gf
  );

const pres = (big, b) => ({
  b,
  goal: big ? "Chempionlik va kubok g'alabasi" : "Jadvalda yuqori 6 talikka kirish",
  msg: big
    ? "Klub tarixiga mos natija kutamiz. Kuchli futbolchilar sotib oling!"
    : "Bizda resurs kam, lekin aqlli transferlar bilan hammasiga erishamiz.",
});

const pl = (sq, ids) => ids.map((i) => sq.find((p) => p.id == i)).filter(Boolean);
const ts = (g, t) => {
  const sq = g.teams[t];
  return str(
    pl(sq, t == g.club ? g.lineup : auto(sq, "4-4-2")),
    t == g.club ? g.style : STYLES[1]
  );
};

export function repair(g) {
  const sq = g.teams[g.club];
  const L = g.lineup.filter((id) => {
    const p = sq.find((x) => x.id == id);
    return p && !p.inj;
  });
  const c = FORMS[g.form] || FORMS["4-3-3"];
  for (const k in c) {
    const have = L.filter((id) => sq.find((x) => x.id == id)?.pos == k).length;
    sq.filter((p) => p.pos == k && !p.inj && !L.includes(p.id))
      .sort((a, b) => b.ovr - a.ovr)
      .slice(0, Math.max(0, c[k] - have))
      .forEach((p) => L.push(p.id));
  }
  g.lineup = L;
}

export function newGame(club, custom, customRoster) {
  const selectedYear =
    !custom && customRoster && typeof customRoster === "object" && customRoster.year
      ? customRoster.year
      : "2026/27";

  const teams = {};
  for (const k in CLUBS) {
    const yrInfo = getClubRosterForYear(k, selectedYear) || CLUBS[k];
    teams[k] = mkSquad(k, yrInfo?.[0] ?? 70, yrInfo?.[1] ?? "");
  }

  let baseRating = CLUBS[club]?.[0] ?? 70;
  if (custom) {
    baseRating = 62;
    teams[club] = mkSquad(club, 62, "");
  } else if (Array.isArray(customRoster) && customRoster.length >= 2) {
    baseRating = customRoster[0] ?? baseRating;
    teams[club] = mkSquad(club, baseRating, customRoster[1] ?? "");
  } else if (customRoster && typeof customRoster === "object") {
    baseRating = customRoster.rating ?? baseRating;
    teams[club] = mkSquad(
      club,
      baseRating,
      customRoster.stars ?? CLUBS[club]?.[1] ?? ""
    );
  } else {
    teams[club] = mkSquad(club, baseRating, CLUBS[club]?.[1] ?? "");
  }

  const extraPool = getTransferPoolForYear(selectedYear);
  if (Array.isArray(extraPool) && extraPool.length) {
    const marketClub =
      Object.keys(teams).find((k) => k !== club) || Object.keys(teams)[0];
    if (marketClub) {
      const existingNames = new Set(
        teams[club].map((p) => p.name.toLowerCase())
      );
      extraPool.forEach((entry) => {
        if (typeof entry !== "string") return;
        const [pName, pGroup, pOvr, pPos, pClub] = entry.split(":");
        if (!pName || !pName.trim()) return;
        if (existingNames.has(pName.trim().toLowerCase())) return;
        teams[marketClub].push(
          mk(
            (pClub || marketClub).trim(),
            pName.trim(),
            (pGroup || "MID").trim(),
            +(pOvr || 82),
            (pPos || pGroup || "MID").trim()
          )
        );
      });
    }
  }

  const big = !custom && baseRating >= 76,
    b = big ? R(70, 160) : R(15, 45);
  const league = [
    club,
    ...Object.keys(teams)
      .filter((k) => k != club)
      .sort(() => Math.random() - 0.5)
      .slice(0, 11),
  ].sort(() => Math.random() - 0.5);

  const g = {
    club,
    big,
    teams,
    league,
    season: 1,
    seasonYear: selectedYear,
    round: 0,
    fixtures: fix(league),
    table: tbl(league),
    form: "4-3-3",
    style: STYLES[1],
    lineup: [],
    phase: "league",
    cup: null,
    log: [],
    pres: pres(big, b),
    budget: b,
    matchPoints: 0,
  };
  g.lineup = auto(teams[club], g.form);
  return g;
}

function rest(g) {
  const sq = g.teams[g.club];
  sq.forEach((p) => {
    p.fat = g.lineup.includes(p.id)
      ? Math.min(100, p.fat + 15)
      : Math.max(0, p.fat - 20);
    if (p.inj > 0) p.inj--;
  });
  sq.forEach((p) => {
    if (g.lineup.includes(p.id) && !p.inj && Math.random() < 0.05) p.inj = R(1, 4);
  });
  repair(g);
}

export function finishRound(g, res) {
  g.fixtures[g.round].forEach(([h, a]) => {
    const mine = h == g.club || a == g.club,
      r = mine ? res : quick(ts(g, h), ts(g, a));
    [
      [h, r[0], r[1]],
      [a, r[1], r[0]],
    ].forEach(([k, f, c]) => {
      const t = g.table[k];
      t.p++;
      t.gf += f;
      t.ga += c;
      if (f > c) {
        t.w++;
        t.pts += 3;
      } else if (f == c) {
        t.d++;
        t.pts++;
      } else t.l++;
    });
    if (mine) g.log.unshift(`Liga ${g.round + 1}-tur: ${h} ${r[0]}:${r[1]} ${a}`);
  });
  g.round++;
  rest(g);
  if (g.round >= g.fixtures.length) {
    const s = sorted(g)
      .slice(0, 8)
      .map((x) => x[0]);
    if (!s.includes(g.club)) {
      g.phase = "end";
      g.cup = { out: "Kubokka yo'l olmadi", teams: [], names: [], r: 0 };
    } else {
      g.phase = "cup";
      g.cup = {
        teams: [s[0], s[7], s[1], s[6], s[2], s[5], s[3], s[4]],
        r: 0,
        names: ["Chorak final", "Yarim final", "Final"],
      };
    }
  }
}

export function finishCup(g, res, pen) {
  const c = g.cup,
    uw = res[0] > res[1] || (res[0] == res[1] && pen),
    nx = [];
  for (let j = 0; j < c.teams.length; j += 2) {
    const a = c.teams[j],
      b = c.teams[j + 1];
    if (a == g.club || b == g.club) nx.push(uw ? g.club : a == g.club ? b : a);
    else {
      const [x, y] = quick(ts(g, a), ts(g, b));
      nx.push(x > y || (x == y && Math.random() < 0.5) ? a : b);
    }
  }
  g.log.unshift(
    `Kubok (${c.names[c.r]}): ${res[0]}:${res[1]}${
      res[0] == res[1]
        ? pen
          ? " (penalti: g'alaba)"
          : " (penalti: mag'lubiyat)"
        : ""
    }`
  );
  rest(g);
  if (!uw) {
    c.out = c.names[c.r];
    g.phase = "end";
  } else if (nx.length == 1) {
    c.won = true;
    g.phase = "end";
  } else {
    c.teams = nx;
    c.r++;
  }
}

export function newSeason(g) {
  const pos = sorted(g).findIndex((r) => r[0] == g.club) + 1,
    b = g.big ? R(70, 160) : R(15, 45),
    prize = Math.max(0, (13 - pos) * 1.5) + (g.cup.won ? 10 : 0);
  g.season++;
  g.round = 0;
  g.fixtures = fix(g.league);
  g.table = tbl(g.league);
  g.budget = +(g.budget + prize + b).toFixed(1);
  g.pres = pres(g.big, b);
  g.phase = "league";
  g.cup = null;
  g.teams[g.club].forEach((p) => {
    p.fat = 0;
    p.inj = 0;
  });
  repair(g);
}

export function buy(g, id) {
  let from, p;
  for (const t in g.teams) {
    if (t != g.club) {
      const q = g.teams[t].find((x) => x.id == id);
      if (q) {
        from = t;
        p = q;
      }
    }
  }
  if (!p) return "Futbolchi topilmadi";
  if (g.budget < p.price) return "Byudjet yetarli emas";
  if (g.teams[g.club].length >= 28) return "Tarkib to'la (maks. 28)";
  g.teams[from] = g.teams[from].filter((x) => x.id != id);
  g.teams[from].push(filler(from, p.pos, 68));
  p.club = g.club;
  g.teams[g.club].push(p);
  g.budget = +(g.budget - p.price).toFixed(1);
  repair(g);
  return null;
}

export function sell(g, id) {
  const sq = g.teams[g.club],
    p = sq.find((x) => x.id == id);
  if (sq.length <= 16) return "Kamida 16 futbolchi qolishi kerak";
  if (sq.filter((x) => x.pos == p.pos).length <= (p.pos == "GK" ? 2 : 3))
    return "Bu pozitsiyada futbolchi yetishmay qoladi";
  g.teams[g.club] = sq.filter((x) => x.id != id);
  const o = g.league.filter((x) => x != g.club),
    to = o[R(0, o.length - 1)];
  p.club = to;
  g.teams[to].push(p);
  g.budget = +(g.budget + p.price * 0.9).toFixed(1);
  g.lineup = g.lineup.filter((i) => i != id);
  repair(g);
  return null;
}

export { HISTORIC_ROSTERS, getClubRosterForYear, getTransferPoolForYear };