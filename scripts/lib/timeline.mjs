export function parseGlobalTimeline(markdown, { includeSectionEras = true } = {}) {
  const markerPattern = /\s+<!-- jun-event:(\d{3,}) -->\s*$/;
  const lines = markdown.split(/\r?\n/);
  const explicitIds = new Set(lines.filter((line) => /^ {2}- +/.test(line)).map((line) => line.match(markerPattern)?.[1]).filter(Boolean));
  const eras = [];
  const events = [];
  const preamble = [];
  const years = [];
  let era;
  let year;
  let intro;
  let month = "Context";
  let legacyId = 0;
  let beforeGlobal = true;

  for (const line of lines) {
    if (line.startsWith("## Global")) {
      beforeGlobal = false;
      continue;
    }
    if (beforeGlobal && line.trim() && !line.startsWith("#")) preamble.push(line.trim());

    const eraMatch = line.match(/^#{2,3} (.+)$/);
    if (eraMatch && (includeSectionEras || line.startsWith("### "))) {
      era = { title: eraMatch[1].trim(), years: [] };
      eras.push(era);
      year = undefined;
      continue;
    }

    const yearMatch = line.match(/^#### (\d{4})(?:[–-](\d{4}))?/);
    if (yearMatch) {
      if (!era) {
        era = { title: "Global context", years: [] };
        eras.push(era);
      }
      const [, start, end = start] = yearMatch;
      year = { year: start, end, context: [], events: [] };
      era.years.push(year);
      years.push(year);
      month = "Context";
      continue;
    }

    if (!year) continue;
    const monthMatch = line.match(/^\s*-\s+\*\*([^*]+)\*\*:\s*$/);
    if (monthMatch) {
      month = monthMatch[1].trim();
      continue;
    }
    if (line.startsWith(">")) {
      const context = line.replace(/^>\s?/, "");
      year.context.push(context);
      if (!intro && year.year === "1991") intro = { id: "000", era: era.title, year: year.year, month, markdown: context };
      continue;
    }

    const record = line.match(/^ {2}- +(.+)$/);
    if (record) {
      const marker = record[1].match(markerPattern);
      let id = marker?.[1];
      if (!id) {
        do {
          id = String(++legacyId).padStart(3, "0");
        } while (explicitIds.has(id));
      }
      const text = marker ? record[1].slice(0, marker.index) : record[1];
      const event = { id, era: era.title, year: year.year, end: year.end, month, markdown: text };
      year.events.push(event);
      events.push(event);
    }
  }

  if (new Set(events.map(({ id }) => id)).size !== events.length) throw new Error("Duplicate Global Timeline event ID.");
  return { preamble: preamble.join(" "), eras, years, events, intro };
}

export function* markdownLinks(markdown) {
  for (const match of markdown.matchAll(/\[([^\]]+)\]\(([^()\s]+(?:\([^()\s]*\)[^()\s]*)*)\)/g)) {
    yield { text: match[1], url: match[2], index: match.index, length: match[0].length };
  }
}

export function timelineText(markdown) {
  let result = "";
  let cursor = 0;
  for (const link of markdownLinks(markdown)) {
    result += markdown.slice(cursor, link.index) + link.text;
    cursor = link.index + link.length;
  }
  return (result + markdown.slice(cursor)).replaceAll("`", "").replace(/\*\*([^*]+)\*\*/g, "$1");
}
