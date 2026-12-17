import { useEffect, useState } from "react";
import { Ambulance } from "lucide-react";

export const m$ = (v) => "€" + (+v || 0).toFixed(1) + "M";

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

const DETAILED_SLOTS = [
  "GK",
  "LB",
  "CB",
  "RB",
  "LM",
  "CDM",
  "CM",
  "RM",
  "CAM",
  "LW",
  "ST",
  "RW",
];

// Klub logotiplari (linklar)
export const CLUB_LOGO_LINKS = {
  "Real Madrid":
    "https://upload.wikimedia.org/wikipedia/en/5/56/Real_Madrid_CF.svg",
  "FC Barcelona":
    "https://upload.wikimedia.org/wikipedia/en/4/47/FC_Barcelona_%28crest%29.svg",
  "Manchester City":
    "https://upload.wikimedia.org/wikipedia/en/e/eb/Manchester_City_FC_badge.svg",
  Arsenal: "https://upload.wikimedia.org/wikipedia/en/5/53/Arsenal_FC.svg",
  Liverpool: "https://upload.wikimedia.org/wikipedia/en/0/0c/Liverpool_FC.svg",
  "Bayern Munich":
    "https://upload.wikimedia.org/wikipedia/commons/1/1b/FC_Bayern_M%C3%BCnchen_logo_%282017%29.svg",
  PSG:
    "https://upload.wikimedia.org/wikipedia/en/a/a7/Paris_Saint-Germain_F.C..svg",
  "Inter Milan":
    "https://upload.wikimedia.org/wikipedia/commons/0/05/FC_Internazionale_Milano_2021.svg",
  Everton: "https://upload.wikimedia.org/wikipedia/en/7/7c/Everton_FC_logo.svg",
  Getafe: "https://upload.wikimedia.org/wikipedia/en/4/46/Getafe_CF_logo.svg",
  "Rayo Vallecano":
    "https://upload.wikimedia.org/wikipedia/en/1/12/Rayo_Vallecano_logo.svg",
  "Leicester City":
    "https://upload.wikimedia.org/wikipedia/en/2/2d/Leicester_City_crest.svg",
  Albacete:
    "https://upload.wikimedia.org/wikipedia/en/5/5e/Albacete_Balompie_logo.svg",
  Paxtakor:
    "https://upload.wikimedia.org/wikipedia/en/6/64/Pakhtakor_Tashkent_FC_logo.svg",
};

const wikiPhoto = (path) => [
  `https://images.weserv.nl/?url=upload.wikimedia.org/wikipedia/commons/${path}&w=120&h=120&fit=cover&a=top`,
  `https://upload.wikimedia.org/wikipedia/commons/${path}`,
];

export const EXTRA_PLAYER_PHOTOS = {
  "zinedine zidane": wikiPhoto("6/69/Zinedine_Zidane_by_TG_2005.jpg"),
  ronaldinho: wikiPhoto("e/e8/Ronaldinho_in_2007.jpg"),
  "thierry henry": wikiPhoto("6/6e/Thierry_Henry_2012.jpg"),
  "fernando torres": wikiPhoto("7/7d/Fernando_Torres_2012.jpg"),
  "frank lampard": wikiPhoto("3/3b/Frank_Lampard_2012.jpg"),
  "didier drogba": wikiPhoto("2/28/Didier_Drogba_2010.jpg"),
  "petr cech": wikiPhoto("8/87/Petr_Čech_2012.jpg"),
  "john terry": wikiPhoto("9/98/John_Terry_2012.jpg"),
  "rio ferdinand": wikiPhoto("6/6e/Rio_Ferdinand_2011.jpg"),
  "paul scholes": wikiPhoto("6/6e/Paul_Scholes_2011.jpg"),
  "ryan giggs": wikiPhoto("8/89/Ryan_Giggs_2011.jpg"),
  klose: wikiPhoto("1/10/Miroslav_Klose_2014.jpg"),
  lahm: wikiPhoto("6/69/Philipp_Lahm_2014.jpg"),
  schweinsteiger: wikiPhoto("2/25/Bastian_Schweinsteiger_2015.jpg"),
  hummels: wikiPhoto("d/d8/Mats_Hummels_2014.jpg"),
  reus: wikiPhoto("1/1d/Marco_Reus_2017.jpg"),
  aubameyang: wikiPhoto("5/5c/Pierre-Emerick_Aubameyang_2018.jpg"),
  "son heung-min": wikiPhoto("c/c1/Son_Heung-min_2018.jpg"),
  mahrez: wikiPhoto("8/81/Riyad_Mahrez_2019.jpg"),
  "bernardo silva": wikiPhoto("5/5f/Bernardo_Silva_2018.jpg"),
  gundogan: wikiPhoto("8/8c/İlkay_Gündoğan_2018.jpg"),
  walker: wikiPhoto("9/90/Kyle_Walker_2018.jpg"),
  robertson: wikiPhoto("9/9d/Andrew_Robertson_2018.jpg"),
  kompany: wikiPhoto("5/50/Vincent_Kompany_2018.jpg"),
  fabinho: wikiPhoto("2/29/Fabinho_2018.jpg"),
  wijnaldum: wikiPhoto("f/f3/Georginio_Wijnaldum_2018.jpg"),
  verratti: wikiPhoto("0/0f/Marco_Verratti_2018.jpg"),
  "di natale": wikiPhoto("7/7e/Antonio_Di_Natale_2012.jpg"),
  bonucci: wikiPhoto("6/67/Leonardo_Bonucci_2016.jpg"),
  marchisio: wikiPhoto("a/a4/Claudio_Marchisio_2016.jpg"),
  "arturo vidal": wikiPhoto("9/9e/Arturo_Vidal_2015.jpg"),
  cazorla: wikiPhoto("1/1e/Santi_Cazorla_2015.jpg"),
  ramsey: wikiPhoto("4/4c/Aaron_Ramsey_2016.jpg"),
  bellerin: wikiPhoto("3/3e/Héctor_Bellerín_2017.jpg"),
  lacazette: wikiPhoto("d/d4/Alexandre_Lacazette_2018.jpg"),
  depay: wikiPhoto("1/1e/Memphis_Depay_2015.jpg"),
  sterling: wikiPhoto("d/d4/Raheem_Sterling_2018.jpg"),
  rashford: wikiPhoto("0/0f/Marcus_Rashford_2018.jpg"),
  mount: wikiPhoto("7/7e/Mason_Mount_2021.jpg"),
  zaha: wikiPhoto("3/30/Wilfried_Zaha_2018.jpg"),
  maddison: wikiPhoto("3/3b/James_Maddison_2021.jpg"),
  vardy: wikiPhoto("0/0a/Jamie_Vardy_2018.jpg"),
  kepa: wikiPhoto("0/0b/Kepa_Arrizabalaga_2018.jpg"),
  azpilicueta: wikiPhoto("2/2f/César_Azpilicueta_2018.jpg"),
  morata: wikiPhoto("8/87/Álvaro_Morata_2018.jpg"),
  isco: wikiPhoto("5/5d/Isco_2018.jpg"),
  asensio: wikiPhoto("4/4c/Marco_Asensio_2018.jpg"),
  varane: wikiPhoto("3/3b/Raphaël_Varane_2018.jpg"),
  nacho: wikiPhoto("a/a2/Nacho_Fernández_2018.jpg"),
  rakitic: wikiPhoto("8/8c/Ivan_Rakitić_2018.jpg"),
  mascherano: wikiPhoto("7/79/Javier_Mascherano_2014.jpg"),
  pedro: wikiPhoto("4/48/Pedro_Rodríguez_2014.jpg"),
  coutinho: wikiPhoto("8/8b/Philippe_Coutinho_2018.jpg"),
  coman: wikiPhoto("1/1f/Kingsley_Coman_2018.jpg"),
  gnabry: wikiPhoto("0/04/Serge_Gnabry_2019.jpg"),
  sane: wikiPhoto("4/47/Leroy_Sané_2018.jpg"),
  alaba: wikiPhoto("d/d7/David_Alaba_2019.jpg"),
  boateng: wikiPhoto("1/1d/Jérôme_Boateng_2016.jpg"),
  paredes: wikiPhoto("6/6b/Leandro_Paredes_2019.jpg"),
  icardi: wikiPhoto("4/47/Mauro_Icardi_2018.jpg"),
  perisic: wikiPhoto("8/8d/Ivan_Perišić_2018.jpg"),
  brozovic: wikiPhoto("a/a2/Marcelo_Brozović_2018.jpg"),
  skriniar: wikiPhoto("4/49/Milan_Škriniar_2018.jpg"),
  handanovic: wikiPhoto("8/87/Samir_Handanović_2016.jpg"),
};

// Mashhur futbolchilar rasmlari (linklar)
export const PLAYER_PHOTO_LINKS = {
  ...EXTRA_PLAYER_PHOTOS,
  messi: wikiPhoto(
    "b/b4/Lionel-Messi-Argentina-2022-FIFA-World-Cup_%28cropped%29.jpg"
  ),
  "cristiano ronaldo": wikiPhoto("8/8c/Cristiano_Ronaldo_2018.jpg"),
  neymar: wikiPhoto(
    "6/65/Neymar_Jr._with_Al_Hilal%2C_3_October_2023_-_03_%28cropped%29.jpg"
  ),
  mbappe: wikiPhoto("9/9c/Kylian_Mbapp%C3%A9_2019.jpg"),
  haaland: wikiPhoto("2/29/Erling_Haaland_2023_%28cropped%29.jpg"),
  bellingham: wikiPhoto("1/12/Jude_Bellingham_2024.jpg"),
  yamal: wikiPhoto("6/6d/Lamine_Yamal_2024_%28cropped%29.jpg"),
  salah: wikiPhoto("4/4a/Mohamed_Salah_2018.jpg"),
  "de bruyne": wikiPhoto("4/40/Kevin_De_Bruyne_2021.jpg"),
  modric: wikiPhoto("0/0a/Luka_Modri%C4%87_2022.jpg"),
  lewandowski: wikiPhoto("0/03/Robert_Lewandowski%2C_2022_%28cropped%29.jpg"),
  pedri: wikiPhoto("3/34/Pedri_2022_%28cropped%29.jpg"),
  rodri: wikiPhoto("7/7c/Rodri_2024_%28cropped%29.jpg"),
  saka: wikiPhoto("1/1f/Bukayo_Saka_2022.jpg"),
  "vinicius jr": wikiPhoto("f/f3/Vinicius_Jr_2021.jpg"),
  kane: wikiPhoto("2/2e/Harry_Kane_in_Euro_2020_final_01.jpg"),
  raphinha: wikiPhoto("9/93/Raphinha_2022.jpg"),
  gavi: wikiPhoto("8/8e/Gavi_2022_%28cropped%29.jpg"),
  "frenkie de jong": wikiPhoto("5/5f/Frenkie_de_Jong_2019.jpg"),
  "dani olmo": wikiPhoto("4/4c/Dani_Olmo_2021.jpg"),
  kounde: wikiPhoto("d/d7/Jules_Kound%C3%A9_2022.jpg"),
  balde: wikiPhoto("b/b3/Alejandro_Balde_2023.jpg"),
  valverde: wikiPhoto("4/45/Federico_Valverde_2022.jpg"),
  camavinga: wikiPhoto("1/15/Eduardo_Camavinga_2021.jpg"),
  tchouameni: wikiPhoto("7/79/Aur%C3%A9lien_Tchouam%C3%A9ni_2022.jpg"),
  rodrygo: wikiPhoto("9/91/Rodrygo_2022.jpg"),
  rudiger: wikiPhoto("3/37/Antonio_R%C3%BCdiger_2018.jpg"),
  carvajal: wikiPhoto("9/9c/Dani_Carvajal_2018.jpg"),
  "trent alexander-arnold": wikiPhoto("2/2f/Trent_Alexander-Arnold_2018.jpg"),
  foden: wikiPhoto("5/5e/Phil_Foden_2021.jpg"),
  gvardiol: wikiPhoto("5/5c/Jo%C5%A1ko_Gvardiol_2022.jpg"),
  dias: wikiPhoto("8/8b/R%C3%BAben_Dias_2021.jpg"),
  donnarumma: wikiPhoto("9/90/Gianluigi_Donnarumma_2021.jpg"),
  odegaard: wikiPhoto("8/87/Martin_%C3%98degaard_2021.jpg"),
  rice: wikiPhoto("8/8b/Declan_Rice_2021.jpg"),
  saliba: wikiPhoto("6/6e/William_Saliba_2022.jpg"),
  havertz: wikiPhoto("4/46/Kai_Havertz_2021.jpg"),
  musiala: wikiPhoto("0/0f/Jamal_Musiala_2022.jpg"),
  kimmich: wikiPhoto("c/c3/Joshua_Kimmich_2018.jpg"),
  davies: wikiPhoto("a/a4/Alphonso_Davies_2020.jpg"),
  dembele: wikiPhoto("2/27/Ousmane_Demb%C3%A9l%C3%A9_2018.jpg"),
  hakimi: wikiPhoto("1/1d/Achraf_Hakimi_2022.jpg"),
  marquinhos: wikiPhoto("a/a4/Marquinhos_2018.jpg"),
  kvaratskhelia: wikiPhoto("2/2b/Khvicha_Kvaratskhelia_2023.jpg"),
  lautaro: wikiPhoto("a/a3/Lautaro_Mart%C3%ADnez_2022.jpg"),
  barella: wikiPhoto("a/a5/Nicol%C3%B2_Barella_2021.jpg"),
  bastoni: wikiPhoto("3/3c/Alessandro_Bastoni_2021.jpg"),
  neuer: wikiPhoto("1/10/Manuel_Neuer_2018.jpg"),
  courtois: wikiPhoto("6/60/Thibaut_Courtois_2018.jpg"),
  alisson: wikiPhoto("0/06/Alisson_Becker_2020.jpg"),
  "ter stegen": wikiPhoto("7/70/Marc-Andr%C3%A9_ter_Stegen_2018.jpg"),
  ederson: wikiPhoto("3/34/Ederson_Moraes_2018.jpg"),
  oblak: wikiPhoto("4/4d/Jan_Oblak_2018.jpg"),
  "de gea": wikiPhoto("8/87/David_de_Gea_2017.jpg"),
  pickford: wikiPhoto("4/4f/Jordan_Pickford_2018.jpg"),
  szczesny: wikiPhoto("a/a2/Wojciech_Szcz%C4%99sny_2018.jpg"),
  "keylor navas": wikiPhoto("3/38/Keylor_Navas_2018.jpg"),
  casillas: wikiPhoto("7/7a/Iker_Casillas_2012.jpg"),
  buffon: wikiPhoto("0/0f/Gianluigi_Buffon_2012.jpg"),
  suarez: wikiPhoto("3/3e/Luis_Su%C3%A1rez_2018.jpg"),
  xavi: wikiPhoto("8/8c/Xavi_2012.jpg"),
  iniesta: wikiPhoto("6/67/Andr%C3%A9s_Iniesta.jpg"),
  "sergio ramos": wikiPhoto("2/22/Sergio_Ramos_2018.jpg"),
  "van dijk": wikiPhoto("2/24/Virgil_van_Dijk_2020.jpg"),
  pique: wikiPhoto("6/6d/Gerard_Piqu%C3%A9_2018.jpg"),
  puyol: wikiPhoto("1/10/Carles_Puyol_2011.jpg"),
  busquets: wikiPhoto("1/1a/Sergio_Busquets_2018.jpg"),
  "dani alves": wikiPhoto("9/9b/Dani_Alves_2018.jpg"),
  "jordi alba": wikiPhoto("4/45/Jordi_Alba_2018.jpg"),
  "david villa": wikiPhoto("5/5f/David_Villa_2014.jpg"),
  benzema: wikiPhoto("e/ec/Karim_Benzema_2018.jpg"),
  bale: wikiPhoto("9/92/Gareth_Bale_2018.jpg"),
  kroos: wikiPhoto("9/98/Toni_Kroos_2018.jpg"),
  marcelo: wikiPhoto("2/2f/Marcelo_Vieira_2018.jpg"),
  casemiro: wikiPhoto("8/88/Casemiro_2018.jpg"),
  ozil: wikiPhoto("8/82/Mesut_%C3%96zil_2018.jpg"),
  "di maria": wikiPhoto("6/65/%C3%81ngel_Di_Mar%C3%ADa_2018.jpg"),
  kaka: wikiPhoto("3/3b/Kak%C3%A1_2012.jpg"),
  "wayne rooney": wikiPhoto("6/6d/Wayne_Rooney_2011.jpg"),
  hazard: wikiPhoto("2/27/Eden_Hazard_2018.jpg"),
  gerrard: wikiPhoto("1/1e/Steven_Gerrard_2012.jpg"),
  pirlo: wikiPhoto("7/7d/Andrea_Pirlo_2012.jpg"),
  aguero: wikiPhoto("7/7b/Sergio_Ag%C3%BCero_2018.jpg"),
  pogba: wikiPhoto("8/8d/Paul_Pogba_2018.jpg"),
  kante: wikiPhoto("6/67/N%27Golo_Kant%C3%A9_2018.jpg"),
  griezmann: wikiPhoto("1/1e/Antoine_Griezmann_2018.jpg"),
  robben: wikiPhoto("3/3a/Arjen_Robben_2014.jpg"),
  ribery: wikiPhoto("8/8d/Franck_Rib%C3%A9ry_2013.jpg"),
  mane: wikiPhoto("4/48/Sadio_Man%C3%A9_2018.jpg"),
  firmino: wikiPhoto("3/3c/Roberto_Firmino_2018.jpg"),
  sneijder: wikiPhoto("c/c3/Wesley_Sneijder_2010.jpg"),
  "eto'o": wikiPhoto("8/87/Samuel_Eto%27o_2010.jpg"),
  ibrahimovic: wikiPhoto("0/09/Zlatan_Ibrahimovi%C4%87_2018.jpg"),
  fabregas: wikiPhoto("e/e6/Cesc_F%C3%A0bregas_2012.jpg"),
  "van persie": wikiPhoto("5/5d/Robin_van_Persie_2014.jpg"),
  vidic: wikiPhoto("c/c9/Nemanja_Vidi%C4%87_2011.jpg"),
  "thiago silva": wikiPhoto("5/5d/Thiago_Silva_2018.jpg"),
  chiellini: wikiPhoto("5/57/Giorgio_Chiellini_2018.jpg"),
  cavani: wikiPhoto("8/82/Edinson_Cavani_2018.jpg"),
  dybala: wikiPhoto("4/48/Paulo_Dybala_2018.jpg"),
  "bruno fernandes": wikiPhoto("8/8e/Bruno_Fernandes_2022.jpg"),
};

const WIKI_PHOTO_CACHE_KEY = "fm-wiki-player-photos-v1";

function loadWikiPhotoCache() {
  try {
    return JSON.parse(localStorage.getItem(WIKI_PHOTO_CACHE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveWikiPhotoCache(cache) {
  try {
    localStorage.setItem(WIKI_PHOTO_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore storage errors
  }
}

function normalizeLookupName(raw) {
  if (!raw) return "";
  return raw
    .trim()
    .replace(/^[A-Z]\.\s*/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isGeneratedInitialName(raw) {
  return /^[A-Z]\.\s+\S+$/i.test((raw || "").trim());
}

export function getClubLogoUrl(clubName) {
  if (!clubName) return "";
  return CLUB_LOGO_LINKS[clubName] || "";
}

export function getPlayerPhotoCandidates(playerName) {
  if (!playerName) return [];
  const clean = playerName.trim().toLowerCase();
  if (PLAYER_PHOTO_LINKS[clean]) return PLAYER_PHOTO_LINKS[clean];
  for (const key in PLAYER_PHOTO_LINKS) {
    if (clean.includes(key) || key.includes(clean)) {
      return PLAYER_PHOTO_LINKS[key];
    }
  }
  return [];
}

export function ClubBadge({ name, size = 24 }) {
  const [failed, setFailed] = useState(false);
  const url = getClubLogoUrl(name);

  useEffect(() => {
    setFailed(false);
  }, [name]);

  const initials = (name || "FC")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  if (url && !failed) {
    return (
      <img
        src={url}
        alt={name}
        width={size}
        height={size}
        onError={() => setFailed(true)}
        style={{ width: size, height: size }}
        className="shrink-0 rounded-full border border-white/20 bg-white/95 object-contain p-0.5"
      />
    );
  }

  return (
    <span
      style={{ width: size, height: size }}
      className="inline-flex shrink-0 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-950 text-[10px] font-extrabold text-emerald-300"
    >
      {initials}
    </span>
  );
}

export function PlayerAvatar({ name, pos, size = 28 }) {
  const candidates = getPlayerPhotoCandidates(name);
  const [idx, setIdx] = useState(0);
  const [wikiUrl, setWikiUrl] = useState("");
  const [wikiFailed, setWikiFailed] = useState(false);

  const lookupName = normalizeLookupName(name);
  const cacheKey = lookupName.toLowerCase();

  useEffect(() => {
    setIdx(0);
    setWikiFailed(false);

    if (!lookupName || isGeneratedInitialName(name)) {
      setWikiUrl("");
      return;
    }

    const cache = loadWikiPhotoCache();
    if (cacheKey in cache) {
      setWikiUrl(cache[cacheKey] || "");
      return;
    }

    setWikiUrl("");
    let cancelled = false;

    const queryTitle = encodeURIComponent(`${lookupName} footballer`);
    const endpoint = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${queryTitle}&gsrlimit=1&prop=pageimages&pithumbsize=160&format=json&origin=*`;

    fetch(endpoint)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        const pages = data?.query?.pages
          ? Object.values(data.query.pages)
          : [];
        const thumb = pages[0]?.thumbnail?.source || "";
        const nextCache = loadWikiPhotoCache();
        nextCache[cacheKey] = thumb;
        saveWikiPhotoCache(nextCache);
        setWikiUrl(thumb);
      })
      .catch(() => {
        if (!cancelled) setWikiUrl("");
      });

    return () => {
      cancelled = true;
    };
  }, [name, lookupName, cacheKey]);

  const parts = (name || "PL").trim().split(/\s+/).filter(Boolean);
  const initials =
    parts.length > 1
      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      : (parts[0]?.slice(0, 2) || "PL").toUpperCase();

  const staticUrl = candidates[idx];
  const activeSrc = staticUrl || (!wikiFailed ? wikiUrl : "");

  if (activeSrc) {
    return (
      <img
        src={activeSrc}
        alt={name}
        width={size}
        height={size}
        loading="lazy"
        onError={() => {
          if (staticUrl) {
            setIdx((prev) => prev + 1);
          } else {
            setWikiFailed(true);
          }
        }}
        style={{ width: size, height: size }}
        className="shrink-0 rounded-full border border-white/25 bg-slate-800 object-cover object-top"
      />
    );
  }

  return (
    <span
      style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-white/20 text-[10px] font-extrabold text-slate-950 ${
        col[pos] || "bg-slate-300"
      }`}
    >
      {initials}
    </span>
  );
}

// Futbolchi holati (jarohat, qizil/sariq kartochka) badge'lari
export function PlayerStatusBadges({ p, compact = false }) {
  if (!p) return null;

  const injCount = +p.inj || 0;
  const isRed = Boolean(p.red) || (+p.yc || 0) >= 2;
  const isYellow = !isRed && (+p.yc || 0) === 1;

  if (injCount <= 0 && !isRed && !isYellow) return null;

  return (
    <div className="flex flex-wrap items-center gap-1">
      {injCount > 0 && (
        <span
          title={`Jarohat: ${injCount} o'yinga`}
          className="inline-flex items-center gap-1 rounded-md border border-rose-400/50 bg-rose-950/90 px-1.5 py-0.5 text-[10px] font-bold text-rose-200 shadow-sm"
        >
          <Ambulance size={compact ? 10 : 12} className="text-rose-400" />
          <span>{injCount} o‘yin</span>
        </span>
      )}

      {isRed && (
        <span
          title="Qizil kartochka"
          className="inline-flex items-center gap-1 rounded-md border border-red-400/60 bg-red-950/95 px-1.5 py-0.5 text-[10px] font-extrabold text-red-200"
        >
          <span className="inline-block h-2.5 w-2 rounded-[2px] bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.8)]" />
          {!compact && <span>Qizil</span>}
        </span>
      )}

      {isYellow && (
        <span
          title="Sariq kartochka"
          className="inline-flex items-center gap-1 rounded-md border border-amber-300/60 bg-amber-950/90 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-200"
        >
          <span className="inline-block h-2.5 w-2 rounded-[2px] bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.7)]" />
          {!compact && <span>Sariq</span>}
        </span>
      )}
    </div>
  );
}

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
  const d = xi.filter(
    (p) => (p.slot ? slotToGroup[p.slot] : p.pos) === "DEF"
  ).length;
  const m = xi.filter(
    (p) => (p.slot ? slotToGroup[p.slot] : p.pos) === "MID"
  ).length;
  const f = xi.filter(
    (p) => (p.slot ? slotToGroup[p.slot] : p.pos) === "FWD"
  ).length;
  if (d === 3 && m >= 4) return "3-5-2";
  if (f === 2 && m >= 4) return "4-4-2";
  if (m >= 4 && f === 1) return "4-2-3-1";
  return "4-3-3";
}

function assignPlayersToSlots(xi, formation) {
  const rows = PITCH_LAYOUTS[formation] || PITCH_LAYOUTS["4-3-3"];
  const usedIds = new Set();

  const mappedRows = rows.map((rowSlots) =>
    rowSlots.map((slotCode) => {
      let chosen = xi.find(
        (p) =>
          !usedIds.has(p.id) &&
          (p.exactPos === slotCode || p.slot === slotCode)
      );

      if (!chosen) {
        const grp = slotToGroup[slotCode] || "MID";
        chosen = xi.find((p) => !usedIds.has(p.id) && p.pos === grp);
      }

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
  const badgeStyle =
    slotCol[exactPos] || `${col[p.pos] || "bg-slate-400"} text-black`;

  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-2 rounded-xl border px-2 py-2 text-sm transition ${
        sel
          ? "border-amber-300 bg-emerald-950/90 ring-2 ring-amber-300/50"
          : matchTarget
          ? "border-emerald-400/80 bg-emerald-950/50"
          : "border-slate-800 bg-slate-900/80"
      } ${onClick ? "cursor-pointer hover:border-emerald-400" : ""}`}
    >
      <span
        className={`${badgeStyle} w-10 shrink-0 rounded py-0.5 text-center text-[11px] font-extrabold sm:w-11 sm:text-xs`}
      >
        {exactPos}
      </span>

      <PlayerAvatar name={p.name} pos={p.pos} size={28} />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="break-words font-semibold leading-tight text-slate-100">
            {p.name}
          </span>
          <PlayerStatusBadges p={p} />
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
          <span>⚡{100 - (p.fat || 0)}%</span>
          <span className="text-[10px] text-slate-500">({p.pos})</span>
        </div>
      </div>

      <b className="w-7 shrink-0 text-right text-xs text-emerald-400 sm:text-sm">
        {p.ovr}
      </b>
      <span className="w-14 shrink-0 text-right text-[11px] text-slate-300 sm:w-16 sm:text-xs">
        {m$(p.price)}
      </span>
      {right && (
        <div className="flex shrink-0 items-center gap-1.5">{right}</div>
      )}
    </div>
  );
};

const PitchPlayer = ({ slot, p, sel, matchTarget, onClick }) => {
  if (!p) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`flex w-20 flex-col items-center justify-center rounded-xl border border-dashed px-1.5 py-2 text-center transition sm:w-24 ${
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
        <span className="mt-1 text-[10px]">
          {matchTarget ? "Shu yerga qo‘y" : "Bo‘sh"}
        </span>
      </button>
    );
  }

  const energy = Math.max(0, 100 - (p.fat || 0));
  const lastName = p.name.trim().split(" ").slice(-1)[0];

  return (
    <button
      type="button"
      onClick={onClick}
      title={`${p.name} • Katak: ${slot} (Asosiy: ${
        p.exactPos || p.pos
      }) • Reyting: ${p.ovr} • Energiya: ${energy}%`}
      className={`relative flex w-20 flex-col items-center rounded-xl border px-1.5 py-1.5 text-center backdrop-blur-md transition sm:w-24 ${
        sel
          ? "scale-105 border-amber-300 bg-slate-950/95 shadow-lg shadow-amber-400/30 ring-2 ring-amber-300/60"
          : matchTarget
          ? "border-amber-300/80 bg-slate-950/85 hover:scale-105"
          : "border-white/25 bg-slate-950/80 hover:scale-105 hover:border-emerald-300"
      }`}
    >
      <div className="flex w-full items-center justify-between gap-1 text-[10px] font-bold">
        <span
          className={`${
            slotCol[slot] || col[p.pos]
          } rounded px-1 py-0.5 font-extrabold`}
        >
          {slot}
        </span>
        <span className="rounded bg-emerald-500/20 px-1 py-0.5 text-emerald-300">
          {p.ovr}
        </span>
      </div>

      <div className="mt-1">
        <PlayerAvatar name={p.name} pos={p.pos} size={28} />
      </div>

      <span className="mt-1 w-full truncate text-[11px] font-semibold text-white">
        {lastName}
      </span>

      <div className="mt-0.5 flex flex-wrap items-center justify-center gap-1 text-[10px]">
        <span
          className={
            energy > 65
              ? "text-emerald-300"
              : energy > 40
              ? "text-amber-300"
              : "text-rose-400"
          }
        >
          ⚡{energy}%
        </span>
        <PlayerStatusBadges p={p} compact />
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
      x="220"
      y="24"
      width="160"
      height="50"
      fill="none"
      stroke="#ecfdf5"
      strokeWidth="3"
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
    <rect
      x="220"
      y="746"
      width="160"
      height="50"
      fill="none"
      stroke="#ecfdf5"
      strokeWidth="3"
    />
  </svg>
);

export function Squad({ sq, lineup, onChange, form }) {
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState("");
  const by = (id) => sq.find((p) => p.id == id);

  const isUnavailable = (p) =>
    Boolean(p?.inj > 0 || p?.red || (+p?.yc || 0) >= 2);

  const applySlot = (player, targetSlot) => {
    if (!player || !targetSlot) return;
    player.slot = targetSlot;
    player.exactPos = targetSlot;
    if (slotToGroup[targetSlot]) {
      player.pos = slotToGroup[targetSlot];
    }
  };

  const click = (p, targetSlot) => {
    if (!p) {
      if (!s) return;
      const a = by(s);
      setS(null);
      if (!a || lineup.includes(a.id)) return;
      if (isUnavailable(a)) {
        setMsg("Jarohatlangan yoki qizil kartochka olgan o'yinchi qo'yilmaydi!");
        return;
      }
      if (lineup.length < 11) {
        setMsg("");
        applySlot(a, targetSlot || a.exactPos || a.pos);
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

    const inA = lineup.includes(a.id);
    const inB = lineup.includes(p.id);

    if (inA && inB) {
      setMsg("");
      const next = [...lineup];
      const idxA = next.indexOf(a.id);
      const idxB = next.indexOf(p.id);
      if (idxA !== -1 && idxB !== -1) {
        const slotForA = targetSlot || p.slot || getExactPos(p);
        const slotForB = a.slot || getExactPos(a);
        applySlot(a, slotForA);
        applySlot(p, slotForB);
        next[idxA] = p.id;
        next[idxB] = a.id;
        onChange(next);
      }
      return;
    }

    if (!inA && !inB) {
      setMsg(
        "Ikkala futbolchi ham zaxirada. Maydondagi o'yinchi bilan almashtiring."
      );
      return;
    }

    const out = inA ? a : p;
    const inn = inA ? p : a;

    if (isUnavailable(inn)) {
      setMsg(
        `${inn.name} jarohatlangan yoki qizil kartochka olgan — maydonga tushirilmaydi!`
      );
      return;
    }

    const chosenSlot =
      targetSlot || out.slot || getExactPos(out) || getExactPos(inn);
    applySlot(inn, chosenSlot);

    setMsg("");
    onChange(lineup.map((i) => (i == out.id ? inn.id : i)));
  };

  const selectedPlayer = s ? by(s) : null;
  const xi = lineup.map(by).filter(Boolean);
  const bench = sq.filter((p) => !lineup.includes(p.id));
  const ord = ["GK", "DEF", "MID", "FWD"];
  const activeForm = form && PITCH_LAYOUTS[form] ? form : detectFormation(xi);
  const pitchRows = assignPlayersToSlots(xi, activeForm);

  const isTarget = (candidate) => {
    if (!selectedPlayer || !candidate) return false;
    if (selectedPlayer.id == candidate.id) return false;
    const selInXi = lineup.includes(selectedPlayer.id);
    const candInXi = lineup.includes(candidate.id);
    if (!selInXi && !candInXi) return false;
    if (!candInXi && isUnavailable(candidate)) return false;
    return true;
  };

  return (
    <div className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/35 p-3 shadow-2xl sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-300">
          Istalgan o‘yinchini (masalan, <b className="text-emerald-300">RM</b>{" "}
          ni <b className="text-rose-300">RW/ST</b> yoki{" "}
          <b className="text-sky-300">CM</b> ga) bosing va maydondagi xohlagan
          pozitsiyaga qo‘ying — sxema o‘zgarmaydi.
        </p>
        {msg && (
          <span className="text-xs font-medium text-amber-300">{msg}</span>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="mb-1.5 flex items-center justify-between px-1">
            <h3 className="font-semibold text-emerald-300">
              Asosiy {xi.length}/11 • {activeForm}
            </h3>
            {selectedPlayer && (
              <span className="text-xs text-amber-300">
                Tanlandi: {selectedPlayer.name} — istalgan pozitsiyaga bosing
              </span>
            )}
          </div>

          <div
            className="relative flex min-h-[540px] flex-col justify-between overflow-hidden rounded-2xl border border-emerald-400/35 p-3 shadow-xl sm:p-4"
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
                    !isUnavailable(selectedPlayer);

                  return (
                    <PitchPlayer
                      key={
                        item.player
                          ? item.player.id
                          : `${item.slot}-${idx}-${j}`
                      }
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

        <div className="space-y-1.5 rounded-2xl border border-slate-800/90 bg-slate-950/85 p-3 backdrop-blur-sm lg:col-span-5">
          <h3 className="mb-2 font-semibold text-slate-200">
            Zaxira ({bench.length})
          </h3>
          {ord
            .flatMap((k) => bench.filter((p) => p.pos == k))
            .map((p) => (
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