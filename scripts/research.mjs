import fs from "node:fs";
import { parseArgs } from "node:util";
import { markdownLinks, parseGlobalTimeline, timelineText } from "./lib/timeline.mjs";
import { compileQuery, countrySearchNames, indexFields, searchScore, sourceKey } from "./lib/search.mjs";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    country: { type: "string" }, from: { type: "string" }, to: { type: "string" },
    url: { type: "string" }, limit: { type: "string", default: "20" },
    json: { type: "boolean" },
  },
});
const [command = "coverage", ...words] = positionals;
const timeline = parseGlobalTimeline(read("JumpstyleTimeline/Global/global-timeline.md"));
const assignments = json("data/global-event-countries.json").events;
const registry = json("data/source-registry.json").sources;
const countries = new Map(json("data/country-research.json").countries.map(({ code, name }) => [code, countrySearchNames(code, name)]));
const country = values.country?.toUpperCase();

if (country && country !== "GLOBAL" && !countries.has(country)) fail(`Unknown country code: ${country}`);
const cutoff = timeline.events.at(-1).year;
const from = parseYear(values.from ?? (command === "coverage" ? "1991" : "1900"));
const to = parseYear(values.to ?? cutoff);
const limit = Number(values.limit);
if (from > to || !Number.isSafeInteger(limit) || limit < 1) fail("Use an ordered year range and a positive result limit.");
if (values.url && !sourceKey(values.url)) fail("Pass a public HTTP(S) URL to --url.");

const events = timeline.events.map((event) => ({ ...event, countries: assignments[event.id]?.length ? assignments[event.id] : ["GLOBAL"], links: [...markdownLinks(event.markdown)].map(({ url }) => url) }));
const inRange = events.filter((event) => Number(event.year) <= to && Number(event.end) >= from && (!country || event.countries.includes(country)));

switch (command) {
  case "coverage": {
    const range = Array.from({ length: to - from + 1 }, (_, offset) => from + offset);
    const coverage = range.map((year) => {
      const records = inRange.filter((event) => Number(event.year) === year);
      const cited = records.filter((event) => event.links.some(sourceKey)).length;
      return { year, records: records.length, cited, withoutPublicLink: records.length - cited };
    });
    if (values.json) console.log(JSON.stringify(coverage, null, 2));
    else {
      console.table(coverage);
      console.log("Zero public links is a documentation gap. A citation count does not establish reliability or completeness.");
    }
    break;
  }
  case "search": {
    const query = compileQuery(words.join(" "));
    const wantedUrl = values.url && sourceKey(values.url);
    const archiveHits = inRange.map((event) => {
      const score = searchScore(indexFields([
        [timelineText(event.markdown), 5], [`${event.year} ${event.end} ${event.month} ${event.era}`, 2],
        [event.countries.map((code) => countries.get(code) ?? countrySearchNames(code)).join(" "), 3],
        [event.links.join(" "), 1],
      ]), query);
      return { ...event, score, kind: "timeline", text: timelineText(event.markdown) };
    });
    const sourceHits = registry.filter((source) => !country || source.countries.includes(country)).map((source) => ({
      ...source, kind: "source", text: `${source.id} · ${source.type} · ${source.status}`, links: [source.url, source.archiveUrl].filter(Boolean),
      score: searchScore(indexFields([[source.id, 5], [source.type, 2], [source.url, 1], [source.countries.join(" "), 2]]), query),
    }));
    const matches = [...archiveHits, ...sourceHits]
      .filter((item) => item.score && (!wantedUrl || item.links.some((url) => sourceKey(url) === wantedUrl)))
      .sort((a, b) => b.score - a.score);
    if (values.json) console.log(JSON.stringify(matches.slice(0, limit), null, 2));
    else {
      console.log(`${matches.length} archive matches${matches.length > limit ? ` · showing ${limit}` : ""}`);
      for (const hit of matches.slice(0, limit)) {
        console.log(`${hit.kind === "timeline" ? `#${hit.id} ${hit.year} ${hit.month}` : "Source"} | ${hit.countries.join(", ")} | ${hit.text}`);
        if (hit.links.length) console.log(`  ${hit.links.join("\n  ")}`);
      }
    }
    break;
  }
  case "plan": {
    const periods = [
      { start: 1991, end: 2004, market: "BE/NL/FR", queries: ['Belgique "jump" "DJ Furax" Ultratop discographie', 'jump muziek jumpen België club twaalf inch catalogus Jumper Records', '"jump" "Cap\'tain" compilation techno Belgique France'] },
      { start: 2005, end: 2007, market: "BE/NL/DE", queries: ['jumpen reportage schoolplein Patrick Jumpen archief', 'Jumpstyle treffen Deutschland Fernsehbericht Tanzschule', 'Belgian Jumpstyle cours vidéo compétition site:youtube.com'] },
      { start: 2008, end: 2015, market: "PL/RU/BR/MX/JP", queries: ['jumpstyle zlot liga Polska nagranie', 'джампстайл встреча чемпионат site:jumpstylers.ru', 'jumpstyle encontro Brasil Ibirapuera campeonato jornal', 'jumpstyle encuentro México salto meeting site:youtube.com', 'ジャンプスタイル 日本 大会 jumpstyle meeting site:youtube.com'] },
      { start: 2016, end: 2019, market: "FR/PL/DE/BR/ES", queries: ['jumpstyle "To Da Bone" festival programme site:ballet-de-marseille.com', 'jumpstyle zlot warsztaty miasto', 'Jumpstyle Meisterschaft Deutschland Ergebnis site:taf-germany.de', 'jumpstyle encuentro campeonato España Brasil arquivo'] },
      { start: 2020, end: 2099, market: "Global", queries: ['jumpstyle competition final results TOPJUMPERZ league', 'jumpstyle meeting zlot championship Jumpstyle site:adtjumpstyle.com OR site:taf-germany.de', 'Jumpstyle Tekstyle official release festival programme', 'Jumpstyle encontro Brasil Chile competição dança audiovisual'] },
    ];
    const plan = periods.filter(({ start, end }) => start <= to && end >= from).map(({ start, end, market, queries }) => {
      const first = Math.max(start, from);
      const last = Math.min(end, to);
      const missing = [];
      for (let year = first; year <= last; year += 1) {
        if (!inRange.some((event) => Number(event.year) === year && event.links.some(sourceKey))) missing.push(year);
      }
      const scope = country ? ` ${country}` : "";
      return { from: first, to: last, market, yearsWithoutPublicLinks: missing, queries: queries.map((query) => `${query}${scope} ${first === last ? first : `${first}..${last}`}`) };
    });
    if (values.json) console.log(JSON.stringify(plan, null, 2));
    else for (const period of plan) {
      console.log(`${period.from}–${period.to} · ${period.market} · Years without public links: ${period.yearsWithoutPublicLinks.join(", ") || "none"}`);
      for (const query of period.queries) console.log(`  ${query}`);
    }
    break;
  }
  default:
    fail("Use coverage, plan or search. Options: --from YYYY --to YYYY --country ISO --url URL --limit N --json.");
}

function parseYear(value) {
  if (!/^\d{4}$/.test(value)) fail(`Invalid year: ${value}`);
  return Number(value);
}

function read(file) {
  return fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
}

function json(file) {
  return JSON.parse(read(file));
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
