const vocabulary = [
  ["jumpstyle", "jump style", "jumpen", "джампстайл"],
  ["meeting", "meetings", "meetup", "meet-ups", "encontro", "encontros", "encuentro", "rencontre", "treffen", "zlot", "zloty", "встреча"],
  ["league", "leagues", "liga", "ligas", "ligue", "лига"],
  ["championship", "championships", "campeonato", "championnat", "meisterschaft", "mistrzostwa", "чемпионат"],
  ["tutorial", "tutorials", "tutoriais", "cours", "anleitung", "unterricht", "урок"],
  ["release", "releases", "lançamento", "lancamentos", "sortie", "uitgave"],
  ["hardjump", "hard jump"],
  ["sidejump", "side jump"],
  ["tekstyle", "tek style", "french tek"],
  ["ownstyle", "own style"],
  ["multijump", "multi jump"],
  ["mr covin", "mccovin"],
  ["badsz", "badszhard"],
  ["anointed", "woren"],
  ["yabujin", "gyrottazao", "gyrotta zao"],
];

export function normalizeSearch(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .toLowerCase()
    .replace(/\p{M}/gu, "")
    .replace(/ł/g, "l")
    .replace(/ß/g, "ss")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const synonyms = new Map();
for (const group of vocabulary) {
  const terms = group.map(normalizeSearch);
  for (const term of terms) synonyms.set(term, terms);
}

const locales = ["en", "pt-BR", "es", "fr", "nl", "de", "pl", "ru"];
const regions = locales.map((locale) => new Intl.DisplayNames(locale, { type: "region", fallback: "none" }));

export function countrySearchNames(code, name = "") {
  if (code === "GLOBAL") return "global international world mundial internacional";
  return [...new Set([code, name, ...regions.map((region) => region.of(code))])].filter(Boolean).join(" ");
}

export function compileQuery(query) {
  const phrase = normalizeSearch(query);
  const parts = [];
  let unquoted = [];
  function flushWords() {
    while (unquoted.length) {
      const pair = unquoted.slice(0, 2).join(" ");
      const size = unquoted.length >= 2 && synonyms.has(pair) ? 2 : 1;
      const value = unquoted.splice(0, size).join(" ");
      parts.push({ value, alternatives: synonyms.get(value) ?? [value], exact: false });
    }
  }
  for (const match of String(query ?? "").matchAll(/"([^"]+)"|([^\s"]+)/g)) {
    const value = normalizeSearch(match[1] ?? match[2]);
    if (!value) continue;
    if (match[1]) {
      flushWords();
      parts.push({ value, alternatives: [value], exact: true });
    } else unquoted.push(...value.split(" "));
  }
  flushWords();
  return { phrase, parts };
}

export function indexFields(fields) {
  return fields.map(([value, weight]) => {
    const text = normalizeSearch(value);
    return { text, words: new Set(text.split(" ")), weight };
  });
}

export function searchScore(index, { phrase, parts }) {
  if (!parts.length) return 1;
  let score = 0;
  for (const { value, alternatives, exact } of parts) {
    let best = 0;
    for (const { text, words, weight } of index) {
      if (hasTerm(text, words, value)) best = Math.max(best, weight * 4);
      else if (!exact && alternatives.some((term) => hasTerm(text, words, term))) best = Math.max(best, weight * 3);
      else if (!exact && value.length >= 3 && !/^\d/.test(value) && [...words].some((word) => word.startsWith(value))) best = Math.max(best, weight * 2);
    }
    if (!best) return 0;
    score += best;
  }
  if (parts.length > 1) {
    score += Math.max(0, ...index.filter(({ text, words }) => hasTerm(text, words, phrase)).map(({ weight }) => weight * 2));
  }
  return score;
}

function hasTerm(text, words, term) {
  return term.includes(" ") ? (` ${text} `).includes(` ${term} `) : words.has(term);
}

export function youtubeId(value) {
  try {
    const url = new URL(value);
    let id;
    if (url.hostname === "youtu.be") id = url.pathname.split("/")[1];
    else if (["youtube.com", "www.youtube.com", "m.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(url.hostname)) {
      id = url.pathname === "/watch" ? url.searchParams.get("v") : url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1];
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id ?? "") ? id : "";
  } catch {
    return "";
  }
}

export function sourceKey(value) {
  const videoId = youtubeId(value);
  if (videoId) return `youtube:${videoId}`;
  try {
    const url = new URL(value);
    if (!/^https?:$/.test(url.protocol)) return "";
    for (const key of [...url.searchParams.keys()]) {
      if (/^(?:utm_.+|fbclid|gclid)$/i.test(key)) url.searchParams.delete(key);
    }
    url.searchParams.sort();
    return `${url.hostname.replace(/^www\./, "")}${url.pathname.replace(/\/$/, "")}${url.search}`;
  } catch {
    return "";
  }
}
