import fs from "node:fs";
import { parseArgs } from "node:util";
import { markdownLinks, parseGlobalTimeline, timelineText } from "./lib/timeline.mjs";
import { compileQuery, countrySearchNames, indexFields, searchScore, sourceKey } from "./lib/search.mjs";
import { researchPlan } from "./lib/research-plan.mjs";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    country: { type: "string" }, from: { type: "string" }, to: { type: "string" },
    url: { type: "string" }, limit: { type: "string", default: "20" },
    focus: { type: "string" }, type: { type: "string" }, seed: { type: "string", multiple: true },
    json: { type: "boolean" },
  },
});
const [command = "coverage", ...words] = positionals;
const timeline = parseGlobalTimeline(read("JumpstyleTimeline/Global/global-timeline.md"));
const assignments = json("data/global-event-countries.json").events;
const registry = json("data/source-registry.json").sources;
const countryNames = new Map(json("data/country-research.json").countries.map(({ code, name }) => [code, name]));
const countries = new Map([...countryNames].map(([code, name]) => [code, countrySearchNames(code, name)]));
const country = values.country?.toUpperCase();

if (country && country !== "GLOBAL" && !countries.has(country)) fail(`Unknown country code: ${country}`);
const cutoff = timeline.events.at(-1).year;
const from = parseYear(values.from ?? (command === "search" ? "1900" : "1991"));
const to = parseYear(values.to ?? cutoff);
const limit = Number(values.limit);
if (from > to || !Number.isSafeInteger(limit) || limit < 1) fail("Use an ordered year range and a positive result limit.");
if (values.url && !sourceKey(values.url)) fail("Pass a public HTTP(S) URL to --url.");
if (command !== "plan" && (values.focus || values.type || values.seed)) fail("--focus, --type and --seed apply to research plan.");

const events = timeline.events.map((event) => {
  const links = [...markdownLinks(event.markdown)].map(({ url }) => url);
  return {
    ...event, countries: assignments[event.id]?.length ? assignments[event.id] : ["GLOBAL"], links,
    text: timelineText(event.markdown), publicHosts: [...new Set(links.map(publicHost).filter(Boolean))],
  };
});
const inRange = events.filter((event) => Number(event.year) <= to && Number(event.end) >= from && (!country || event.countries.includes(country)));

switch (command) {
  case "coverage": {
    const range = Array.from({ length: to - from + 1 }, (_, offset) => from + offset);
    const coverage = range.map((year) => {
      const records = inRange.filter((event) => Number(event.year) === year);
      const cited = records.filter((event) => event.publicHosts.length).length;
      const sourceHosts = new Set(records.flatMap((event) => event.publicHosts)).size;
      return { year, records: records.length, cited, withoutPublicLink: records.length - cited, sourceHosts };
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
        [event.text, 5], [`${event.year} ${event.end} ${event.month} ${event.era}`, 2],
        [event.countries.map((code) => countries.get(code) ?? countrySearchNames(code)).join(" "), 3],
        [event.links.join(" "), 1],
      ]), query);
      return { ...event, score, kind: "timeline" };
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
    const vocabulary = json("data/research-vocabulary.json");
    const { focus, type } = values;
    if (focus && !["music", "dance"].includes(focus)) fail("Use --focus music or --focus dance.");
    if (type && !Object.hasOwn(vocabulary.types, type)) fail(`Use --type ${Object.keys(vocabulary.types).join(" | ")}.`);
    if (focus && type && vocabulary.types[type].focus !== focus) fail(`Search type ${type} belongs to ${vocabulary.types[type].focus}.`);
    const seeds = (values.seed ?? []).map((seed) => seed.trim()).filter(Boolean);
    const plan = researchPlan({ vocabulary, countryNames, events, from, to, country, focus, type, seeds, limit });
    if (values.json) console.log(JSON.stringify(plan, null, 2));
    else for (const period of plan) {
      console.log(`${period.from}–${period.to} · ${period.name} · Years without public links: ${period.yearsWithoutPublicLinks.join(", ") || "none"}`);
      console.log(`  Coverage (linked records / records, source hosts): ${period.markets.map(({ code, linkedRecords, records, sourceHosts }) => `${code} ${linkedRecords}/${records}, ${sourceHosts}`).join(" · ")}`);
      for (const task of period.tasks) console.log(`  [${task.country} · ${task.language} · ${task.type} · ${task.strategy}] ${task.query}`);
    }
    break;
  }
  default:
    fail("Use coverage, plan or search. Options: --from YYYY --to YYYY --country ISO --url URL --limit N --json. Plans default to dance and take --focus dance|music, --type TYPE and --seed TERM (repeatable).");
}

function publicHost(value) {
  const key = sourceKey(value);
  if (!key) return "";
  if (key.startsWith("youtube:")) return "youtube.com";
  return new URL(value).hostname.replace(/^www\./, "");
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
