# JUN International Research Index

## Editorial rule

The museum records an event date from the video title or description when one is stated. If neither contains a date, the publication date is used and explicitly identified as an upload date. Archive capture dates prove that a page existed by that point; they do not automatically become the event date.

Every timeline claim should retain a public URL and one of these evidence labels: primary record, contemporary press, official chart, archived community page, or community video. The private JUN chat is a discovery index only.

## Documentary investigation

1. **Scope a gap.** Compare years and countries with `research coverage` and the market summaries in `research plan`. Look at missing topics within covered years as well. One video host can preserve many original accounts, and several hosts can republish the same account. Host counts measure distribution, while reliability and independence come from checking the material.
2. **Research dance first.** Start each country or territory with footage, crews, meetings, competitions, classes and performances. Vary local terms, place names, aliases, alternate spellings and style names across eras. Follow uploader channels, brackets, community forums and local archives. Record any unresolved leads. Start the music pass once the available dance leads have been exhausted, then check release catalogues, flyers, DJ tracklists and broadcaster listings. A locally documented class, meeting or release can extend coverage even when the year already contains links.
3. **Follow identifiers across sources.** A record number, club name, venue, crew alias or video ID is often more durable than a genre tag. Check potential duplicates with `research search --url <URL>` and with words from the date, place and organizer. Compare a removed page with available public captures or mirrors. A reupload, a translated article and a copy of its original press release share the same underlying evidence.
4. **Check what the evidence establishes.** Open the original page or a public archived copy. Track event, publication, upload and archive dates separately. A flyer can establish an announcement. Footage, results or a contemporary report can establish what took place. When sources disagree, record the specific conflict as a lead and keep uncertain claims out of new timeline entries. Apply the [editorial policy](EDITORIAL_POLICY.md) before publishing.
5. **Close the pass.** Record the market, period, search terms, source links checked and the outcome in [Research Status](RESEARCH_STATUS.md). Register usable sources, preserve existing record IDs and regenerate the national timelines for promoted events. Retain useful local terms and confirmed source targets in [the vocabulary](../data/research-vocabulary.json) for the next pass.

```bash
npm run research -- coverage --country BE --from 1998 --to 2004
npm run research -- plan --country BE --from 1998 --to 2004 --type release --seed 'Da Boy Tommy'
npm run research -- plan --country DE --from 2008 --to 2008 --type teaching
npm run research -- plan --country CL --from 2010 --to 2013 --focus dance --seed 'Jumpstyle Chile' --json
```

The planner defaults to dance. When the dance pass is complete, use `--focus music` for music queries. `--type` narrows the plan to `release`, `club`, `meeting`, `competition`, `teaching` or `media` and selects the corresponding focus. Repeat `--seed` for public aliases, titles and scene names. `--limit` caps queries per era and `--json` preserves the query, language, market, topic and strategy for each task. Countries outside the curated profiles still get a country-specific plan in English. Where the archive mentions a known local anchor during the selected period, the planner can include it as a search term.

The planner prepares searches for public engines and catalogues. Execute the queries there and review results under the source policy. Years in a query refer to the subject being investigated. A historical recording may have been uploaded decades later.

## National history coverage

| Country | Current verified anchor | Research vocabulary and next archive target |
| --- | --- | --- |
| Belgium | Jumper Records, Ultratop, Qmusic, early club network | `jump`, `jumpen`, `jumpstyle meeting`, Cap'tain, Cherry Moon, The Oh!, Red & Blue |
| Netherlands | Dutch Top 40 and VPRO 3voor12 coverage of tutorials, charts and Herfstpop | `jumpen meeting`, `jumpstyle wedstrijd`, `multijump`, Google Video mirrors |
| Poland | Krakow and Poznan videos plus archived JumpstylePolska league and `Zloty` sections | `zlot jumpstyle`, `ogolnopolski`, `regionalny`, `lokalny`, Liga Jumpstyle Polska |
| Russia | First Russian Jumpstyle League videos and archived Jumpstylers.ru brackets | `джампстайл встреча`, `лига джампстайла`, `мультиджамп`, VK and Rutube mirrors |
| Ukraine | Kyiv, Donetsk, national league and JTP Cup videos dated from 2009 to 2017 | `джампстайл Украина`, `зустріч jumpstyle`, league and city crew archives |
| France | Le Monde's contemporary club report and videos by Spiady and Rey'Steal | `rencontre jumpstyle`, `rassemblement`, `battle`, HSA and Tecktonik-era forums |
| Italy | Genoa and Brescia meeting films, Milan revival meeting and Dany's public archive | `raduno jumpstyle`, `incontro`, `battle jumpstyle Italia` |
| Germany | TAF championship records and contemporary Berlin and Bremen reporting | `Jumpstyle Treffen`, `Deutschland`, `Berlin`, `Multijump` |
| Brazil | JUN Brazil timeline, Orkut-era site captures and the Olympikus meeting record | `encontro jumpstyle`, `encontro nacional`, Orkut snapshots, city crews |
| Mexico | Tampico, Toluca and CDMX meeting films plus Walle's public archive | `reunion jumpstyle`, `quedada`, `Mexico`, city and crew names |
| Chile | 2013 Summer Meet Up plus Lauth's public archive and JUN key figures | `junta jumpstyle`, `encuentro`, `Chile`, Fotolog and forum captures |
| Indonesia | Jakarta, Pamulang and Ownstylerz.ID meeting films from 2013-2015 | `jumpstyle gathering`, `Indonesia`, `komunitas`, regional crew names |
| United States | Archived sixth Los Angeles meeting page and video | `Jumpstyle meeting`, `meet-up`, `Los Angeles`, SoCal crews |
| Argentina | Buenos Aires and Puerto Madero meeting films from 2015 and 2017 | `reunion jumpstyle`, `encuentro`, `Argentina`, city and crew names |
| Colombia | Bogotá community meeting film and city-team records | `encuentro jumpstyle`, `Bogotá`, `Bucaramanga`, crew names |
| Czech Republic | Prague meeting films from 2008, 2009 and 2013 | `jumpstyle sraz`, `setkani`, `Cesko`, league and crew names |
| Hungary | First national Budapest meeting film from 27 July 2008 | `jumpstyle találkozó`, `Budapest`, league and crew names |
| Japan | Osaka and 2020 sudden meet-up videos | `jumpstyle meeting Japan`, `ジャンプスタイル`, event and crew names |
| Lithuania | Pitchfork's Yabujin and DJ GYROTTA ZAO revival lead | `jumpstyle Lietuva`, `susitikimas`, Yabujin, local dance crews |
| Malaysia | Lepax Boyzz Jumpen meeting film published in December 2013 | `jumpstyle gathering Malaysia`, `perjumpaan`, regional crew names |
| Spain | Bilbao meeting videos and contemporary local reporting from 2009-2011 | `quedada jumpstyle`, `encuentro`, `Espana`, battle and crew names |
| United Kingdom | JumpForce UK Cardiff meeting film published in February 2009 | `jumpstyle meeting UK`, `Cardiff`, `London`, crew names |
| Venezuela | JUN national timeline shell; no event promoted until a stable source is found | `reunion jumpstyle`, `encuentro`, `Venezuela`, city and crew names |

## Recovered meeting records

- **Russia, 10 December 2008:** `1/4 FIRST RUSSIAN JUMPSTYLE LEAGUE | PREVIEW`, with the publication date used because the surviving metadata does not state a separate event day. https://www.youtube.com/watch?v=bEzrZSwCEnM
- **Russia, January-February 2009:** archived Jumpstylers.ru pages and video metadata preserve quarterfinals, semifinals and a new-jumpers division. https://web.archive.org/web/20090210025827/http://jumpstylers.ru/
- **Poland, archived 16 April 2009:** JumpstylePolska preserves dedicated `Zloty` and national league forum sections. https://web.archive.org/web/20090416222333/http://www.jumpstylepolska.pl/
- **United States, 2013:** the event title identifies the sixth annual Los Angeles Jump Meeting as a 2013 event; the documentary upload is dated 18 January 2014. https://web.archive.org/web/20140214012333/http://jumpstyle.com.br/2014/02/6th-annual-los-angeles-jump-meeting-2013/
- **Central and Eastern Europe, 2008-2017:** direct meeting and league films now anchor Hungary, Czech Republic and Ukraine, while Jumpstylers.ru preserves cross-border event and winner indexes. https://jumpstylers.ru/forum/23-Event-Movies.html
- **Western Europe, 2008-2026:** official TAF results, contemporary German press, municipal Polish listings and club reports document championships and mass meetings beyond community recollection. https://taf.k5v.de/ceis/webShowCompetitionResultsListTaf.do?mandant=3&selYear=2008
- **Asia, 2013-2020:** dated community films now anchor organized meetings in Indonesia, Malaysia and Japan. https://www.youtube.com/watch?v=BKZxUQXs8WQ
- **Latin America, 2009-2019:** dated or explicitly upload-dated records now cover meetings in Spain, Mexico, Chile, Argentina and Colombia alongside the existing Brazilian record. https://www.youtube.com/watch?v=2bO2br4i7m8

## Expansion queue

1. Resolve original upload metadata for every meeting link and store event date, upload date, city, country, organizer and archive URL as separate fields.
2. Search each language term with year ranges from 2005 to 2015 and preserve deleted-video pages through the Wayback Machine.
3. Cross-check names and dates against contemporary national forums before promoting a video to the main timeline.
4. Add archived forum indexes for Orkut, JumpstylePolska and Jumpstylers.ru to a machine-readable source manifest.
5. Extend the country map only when at least one stable public evidence URL can support the national history entry.
