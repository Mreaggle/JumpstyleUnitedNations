import fs from "node:fs/promises";
import { markdownLinks, parseGlobalTimeline } from "./lib/timeline.mjs";
import { youtubeId } from "./lib/search.mjs";

const read = (file) => fs.readFile(new URL(`../${file}`, import.meta.url), "utf8");
const timeline = parseGlobalTimeline(await read("JumpstyleTimeline/Global/global-timeline.md"));
const { sources } = JSON.parse(await read("data/source-registry.json"));
const excluded = new Set([
  "B4FP-ACzWks", // Gabber Piet's clip is cited as a generic reference in unrelated entries.
  "N9RD2dlP5KQ", // A 1998 Cherry Moon audio tape does not show the origin of the dance.
  "hx0jyzKvTTo", // The cited upload does not substantiate the former Prague attribution.
]);
const urls = [
  ...timeline.events.flatMap((event) => [...markdownLinks(event.markdown)].map(({ url }) => url)),
  ...sources.map(({ url }) => url),
];
const ids = [...new Set(urls.map(youtubeId).filter((id) => id && !excluded.has(id)))].sort();
const videos = {};
const unavailable = [];

for (let start = 0; start < ids.length; start += 4) {
  const batch = ids.slice(start, start + 4);
  const results = await Promise.all(batch.map(checkVideo));
  for (const [index, data] of results.entries()) {
    const id = batch[index];
    if (data) videos[id] = data;
    else unavailable.push(id);
  }
}

const output = { schemaVersion: 1, lastChecked: new Date().toISOString().slice(0, 10), videos };
await fs.writeFile(new URL("../data/video-index.json", import.meta.url), `${JSON.stringify(output, null, 2)}\n`);
console.log(`Video index: ${Object.keys(videos).length} eligible players; ${unavailable.length} videos without an embeddable response.`);
if (unavailable.length) console.log(`Unavailable: ${unavailable.join(", ")}`);

async function checkVideo(id) {
  const request = new URL("https://www.youtube.com/oembed");
  request.searchParams.set("url", `https://www.youtube.com/watch?v=${id}`);
  request.searchParams.set("format", "json");
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(request, { signal: AbortSignal.timeout(8000) });
      if ([401, 403, 404, 410].includes(response.status)) return undefined;
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (data.type !== "video" || !data.title || !data.author_name) throw new Error("Invalid oEmbed response");
      return { title: data.title, channel: data.author_name };
    } catch (error) {
      if (attempt === 1) throw new Error(`Could not verify YouTube ${id}`, { cause: error });
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
}
