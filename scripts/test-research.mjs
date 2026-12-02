import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseGlobalTimeline } from "./lib/timeline.mjs";

const cli = fileURLToPath(new URL("./research.mjs", import.meta.url));

const movedRecord = parseGlobalTimeline(`## Global
#### 2012
  - First legacy entry
  - Third legacy entry
  - Second entry moved to a later date <!-- jun-event:002 -->`);
assert.deepEqual(movedRecord.events.map(({ id }) => id), ["001", "003", "002"]);

function plan(...args) {
  return JSON.parse(execFileSync(process.execPath, [cli, "plan", ...args, "--json"], { encoding: "utf8" }));
}

const [music] = plan("--country", "BE", "--from", "2001", "--to", "2001",
  "--focus", "music", "--type", "release", "--seed", "Da Boy Tommy", "--limit", "12");
assert.equal(music.tasks.length, 12);
assert.ok(music.tasks.every(({ country, focus, query }) =>
  country === "BE" && focus === "music" && query.includes('"Da Boy Tommy"') && query.endsWith("2001")));
assert.ok(music.tasks.some(({ language, query }) => language === "nl" && query.includes("België")));
assert.ok(music.tasks.some(({ query }) => query.includes("site:ultratop.be")));
assert.deepEqual(music.queries, music.tasks.map(({ query }) => query));
assert.equal(new Set(music.queries.map((query) => query.toLowerCase())).size, music.queries.length);

const [dance] = plan("--country", "JP", "--from", "2007", "--to", "2007", "--type", "meeting");
assert.ok(dance.tasks.some(({ language, query }) => language === "ja" && query.includes("ジャンプスタイル")));
assert.ok(dance.tasks.some(({ strategy, query }) => strategy === "city or scene" && /大阪|Osaka/.test(query)));

const [fallback] = plan("--country", "AO", "--from", "2009", "--to", "2009", "--limit", "1");
assert.equal(fallback.tasks[0].country, "AO");
assert.match(fallback.tasks[0].query, /Angola/);

const periods = plan("--from", "2007", "--to", "2008");
assert.deepEqual(periods.map(({ from, to }) => [from, to]), [[2007, 2007], [2008, 2008]]);
for (const { tasks } of periods) {
  assert.ok(tasks.every(({ focus }) => focus === "dance"));
  assert.deepEqual(new Set(tasks.map(({ type }) => type)), new Set(["meeting", "competition", "teaching", "media"]));
}
assert.ok(new Set(periods[1].tasks.map(({ country }) => country)).size > 10);

const [release] = plan("--country", "BE", "--from", "2001", "--to", "2001", "--type", "release");
assert.ok(release.tasks.length > 0);
assert.ok(release.tasks.every(({ focus, type }) => focus === "music" && type === "release"));

console.log("check: research planner ok");
