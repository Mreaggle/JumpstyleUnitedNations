import { normalizeSearch } from "./search.mjs";

export function researchPlan({ vocabulary, countryNames, events, from, to, country, focus, type, seeds, limit }) {
  const selectedFocus = focus ?? (type ? vocabulary.types[type].focus : "dance");
  return vocabulary.eras
    .filter((era) => era.from <= to && era.to >= from)
    .map((era) => {
      const first = Math.max(era.from, from);
      const last = Math.min(era.to, to);
      const codes = country && country !== "GLOBAL" ? [country] : era.countries;
      const topics = (type ? [type] : era.types).filter((id) => vocabulary.types[id].focus === selectedFocus);
      const span = events.filter((event) => Number(event.year) >= first && Number(event.year) <= last);
      const yearScope = country ? span.filter((event) => event.countries.includes(country)) : span;
      const yearsWithoutPublicLinks = [];
      for (let year = first; year <= last; year += 1) {
        if (!yearScope.some((event) => Number(event.year) === year && event.publicHosts.length)) yearsWithoutPublicLinks.push(year);
      }
      const markets = codes.map((code) => {
        const local = span.filter((event) => event.countries.includes(code));
        return {
          code,
          records: local.length,
          linkedRecords: local.filter((event) => event.publicHosts.length).length,
          sourceHosts: new Set(local.flatMap((event) => event.publicHosts)).size,
        };
      });
      const tasks = generateTasks({ vocabulary, countryNames, events, codes, topics, first, last, seeds, limit });
      return {
        from: first, to: last, name: era.name, market: codes.join("/"), yearsWithoutPublicLinks,
        markets, queries: tasks.map(({ query }) => query), tasks,
      };
    });
}

function generateTasks({ vocabulary, countryNames, events, codes, topics, first, last, seeds, limit }) {
  const markets = codes.map((code) => ({
    code,
    ...vocabulary.countries[code],
    languages: vocabulary.countries[code]?.languages ?? ["en"],
  }));
  const tasks = [];
  const seen = new Set();
  const strategies = ["local terms", "city or scene", "catalogue or archive", "style variants"];
  const passes = strategies.length * Math.max(markets.length, ...markets.map(({ languages }) => languages.length + 2));
  const years = first === last ? String(first) : `${first}..${last}`;
  const phase = last < 1991 ? "context" : last <= 2004 ? "early" : "later";
  const archiveTextByCountry = new Map(markets.map(({ code }) => [
    code,
    normalizeSearch(events.filter((event) =>
      event.countries.includes(code) && Number(event.year) <= last && Number(event.end) >= first
    ).map((event) => event.text).join(" ")),
  ]));

  for (let pass = 0; pass < passes && tasks.length < limit; pass += 1) {
    const strategyIndex = pass % strategies.length;
    const cycle = Math.floor(pass / strategies.length);
    for (const [index, type] of topics.entries()) {
      const market = markets[(pass * topics.length + index + cycle) % markets.length];
      const { code, languages, places = [] } = market;
      const language = languages[(pass + index + cycle) % languages.length];
      const localName = new Intl.DisplayNames(language, { type: "region" }).of(code) || countryNames.get(code);
      const theme = vocabulary.types[type];
      const localizedTerms = vocabulary.languages[language][type];
      const periodStyles = vocabulary.styles[theme.focus][phase];
      const localStyles = phase === "context" ? [] : (vocabulary.styles.local[language] ?? []);
      const genre = [...new Set([...localStyles, ...periodStyles])];
      const baseline = phase === "early" && theme.focus === "music" ? periodStyles[0] : (localStyles[0] ?? periodStyles[0]);
      const style = strategyIndex === 3 ? genre[(cycle + index + 1) % genre.length] : baseline;
      const terms = localizedTerms[(cycle + strategyIndex) % localizedTerms.length];
      const archiveText = ` ${archiveTextByCountry.get(code)} `;
      const anchors = (market.seeds?.[type] ?? []).filter((term) => archiveText.includes(` ${normalizeSearch(term)} `));
      const location = strategyIndex === 1 && places.length ? places[(cycle + index) % places.length] : localName;
      const sources = [...new Set([...(market.sites?.[type] ?? []), ...theme.sites])];
      const source = strategyIndex === 2 ? sources[cycle % sources.length] : undefined;
      const seed = seeds.length ? seeds[(pass + index) % seeds.length] : (strategyIndex === 1 ? anchors[cycle % anchors.length] : undefined);
      const parts = [phrase(style), phrase(terms), phrase(location), seed && phrase(seed), source && `site:${source}`, years].filter(Boolean);
      const query = [...new Set(parts)].join(" ");
      if (seen.has(query.toLowerCase())) continue;
      seen.add(query.toLowerCase());
      tasks.push({ country: code, language, focus: theme.focus, type, strategy: strategies[strategyIndex], query });
      if (tasks.length === limit) break;
    }
  }
  return tasks;
}

function phrase(value) {
  const text = value.replaceAll('"', "").trim();
  return /[\s.]/u.test(text) ? `"${text}"` : text;
}
