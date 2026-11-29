# Machine-readable Research Data

This directory exposes repository maturity and source information without requiring an agent to infer status from prose.

## `country-catalog.json`

The catalog defines the complete ISO 3166-1 country and territory scaffold,
with Kosovo included under the user-assigned `XK` code. It is the source of
truth for creating national research files without claiming that every country
already has verified Jumpstyle history.

## `country-research.json`

Each country record contains:

- `code`: ISO-style two-letter project code.
- `name`: English country name.
- `timeline`: repository-relative timeline path, or `null` when no file exists.
- `status`: `research-in-progress`, `research-needed` or `no-national-file`.
- `legacyTemplate`: whether the national file still contains original placeholder scaffolding.

The registry includes every catalog entry. Update the status only after inspecting the national file and its public evidence.

## `source-registry.json`

Each public source contains:

- `id`: stable lowercase identifier.
- `type`: source category.
- `language`: source language code.
- `countries`: related country codes or `GLOBAL`.
- `status`: evidence status from `docs/EDITORIAL_POLICY.md`.
- `url`: canonical public or archived URL.

The registry is not a complete bibliography yet. It records sources independently checked during the current research pass and should grow as national reviews progress.
New records can add `recordIds`, `eventDate`, `uploadDate`, `publicationDate`,
`archiveDate` and `accessDate`. Record partial dates at the precision supported
by the source. Example date forms are `1998`, `2015-09` and `2026-11-08/2026-11-18`.

## `global-event-countries.json`

This manifest assigns every detailed Global Timeline record to zero or more
countries. An empty country array means that a record is global context and
should not be duplicated into a national history. Run `npm run sync:national`
after changing the Global Timeline or its assignments.

## `video-index.json`

Checked YouTube video IDs and their public titles and channel names. The museum
uses this file for click-to-load players. Run `npm run research:videos` to
refresh it before promoting new videos into the exhibition.

## `research-vocabulary.json`

The documentary planner reads era priorities, music and dance topics, local
search terms, city spellings, known scene anchors and source domains. Add
public names and local terms here so they can be reused across investigations.
See the [documentary investigation workflow](../docs/COUNTRY_RESEARCH.md#documentary-investigation).

## Privacy boundary

Never create a registry for raw private messages. A private lead may result in a public source record only after the public URL and non-private metadata have been independently checked.
