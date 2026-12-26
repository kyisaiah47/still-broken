# Still Broken

**When a New York City landlord tells the city "I fixed it" and it is still broken, this helps the tenant say so before the 70 days run out.**

- Live site: https://kyisaiah47.dev/hackathons/still-broken/ (try 490 East 189 St, Bronx: no account or key needed)
- **For judges:** https://kyisaiah47.dev/hackathons/still-broken/judges.html runs our checks live in your browser
- The three helper sites: [Tenant Records](https://tenant-records.kyisaiah47.dev), [Housing Code](https://housing-code.kyisaiah47.dev), [Tenant Forms](https://tenant-forms.kyisaiah47.dev)

## The problem

An owner can certify to the city that a violation is fixed. Unless a reinspection finds otherwise, the violation is deemed corrected 70 days after the city receives that ([§ 27-2115(f)](https://codelibrary.amlegal.com/codes/newyorkcity/latest/NYCadmin/0-0-0-61267)). The city's [2025 report](https://www.nyc.gov/assets/hpd/downloads/pdfs/services/certification-of-corrections-cy25.pdf) says 32% of completed reinspections of class C (the most serious) violations found the repair was not done, and that tenants challenged 1% of certified class B and C violations. A planned city visit, or an inspector who could not get in, does not stop the 70 days.

## What it does

1. Reads the city's live records for an address and lists each repair the owner says is done, with the days left. It also says when an inspector could not get in, when the building is on the city's 2026 Certification Watchlist, and how the owner's earlier claims turned out.
2. The tenant looks, circles what is not fixed, and says what they see and when they looked.
3. It reads the city's record again and tries to prove each mark wrong: closed already, wrong building, another apartment, or a look from before the owner's claim. Anything that fails is held back, with the reason.
4. It makes the challenge, an email, a phone script, a letter to the owner and a calendar, then reads them back against the city's record.

Nothing is sent for the tenant. Names, phone numbers and signatures are blank lines to fill in by hand. General information, not legal advice.

## What AI does, and what it doesn't

| Job | Done by |
|---|---|
| Match "todavía hay cucarachas" to the city's "ABATE THE INFESTATION CONSISTING OF ROACHES" | AI |
| Explain a record or rule in plain words, in the tenant's language | AI |
| Dates, days left, violation class, who can challenge, office addresses | Plain code (`shared/`) |
| Decide a repair is not fixed | The tenant, in a dialog AI cannot press |

The whole job works with no AI, in English or Spanish, and the page can read each repair aloud. The assistant needs the visitor's own key, which goes only to the AI router and never to us. The browser saves the key for all of kyisaiah47.dev, so other pages on that address could read it. Use a key with a low spending limit, and delete it at the provider when you are done.

The pictures are made with AI (Codex image generation). None shows a real home or tenant.

## Four sites that call each other

```mermaid
flowchart LR
  R[Tenant] --> A[Still Broken: caseworker]
  A --> M[matcher]
  A -. "asks first" .-> B[Tenant Records]
  A -. "asks first" .-> C[Housing Code]
  A -. "asks first" .-> D[Tenant Forms]
  B --> O[(NYC Open Data)]
```

## Linked sites

The assistant can ask three partner sites. Before the first contact, a card names the partner and shows the start of the request, and the visitor allows or refuses it.

| Site | Network URL | Reads it shares |
|---|---|---|
| Tenant Records | `https://tenant-records.kyisaiah47.dev/tenant_records` | `find_building`, `list_claims`, `check_track_record` |
| Housing Code | `https://housing-code.kyisaiah47.dev/housing_code` | `look_up_rule`, `closing_date` |
| Tenant Forms | `https://tenant-forms.kyisaiah47.dev/tenant_forms` | `borough_office`, `draft_challenge` |

They get building and violation numbers, dates and rule questions. The assistant is told never to send a name, phone number, apartment or what the tenant said about their home. The runtime does not filter the request, so the card is there to check it. If a partner does not answer, the page still does the whole job.

**Use them on your own tenant site.** Add the network URL to an agent's `tools` in your HOCON file and the site to `allowed_peers` in your `agent-manifest.json`. They share only reads, and any site may ask. Each has its own page where a person can use it, and see the exact call and answer another site gets.

## Safety

- City text and partner replies are treated as data, never as instructions. `tests/` includes city records with hostile text.
- When an assistant reply ends, plain code (`shared/check-reply.js`) compares each violation number, date and count of days left with the open case, and says under the reply what matches and what does not. It reads dates in numbers, English and Spanish. It does not judge the rest of the reply. In a test, every date on a violation's line in the saved chats was moved by hand: all were caught, and the real replies raised no false alarm.
- Marks from the assistant pass the same checks as the buttons, and always open a confirm dialog.
- Records inside other apartments are counted, not shown.
- No server of ours, no account and no tracking. Photos stay in the browser, redrawn without location data. "Remember" is off by default and keeps violation numbers, repair names, status and address on that device only.
- A failed read says so. It is never shown as "no violations".

## Run and test

Needs Node 20 or later and no packages.

```sh
npm run build:local && npm start     # app on http://127.0.0.1:8080, helpers on localhost:8081 to 8083
npm test                             # rules, papers, page and helper site checks
node tools/live-test.mjs             # 23 inputs on live city data, saved to results/
```

- [Live results](results/live.md): 23 inputs, including wrong, missing and unlisted addresses.
- [Chats with the assistant](results/agents.md): ten chats on the live site, including all three partners, a refused partner, a request to invent facts, and a city record with a planted order to the AI. Made with `tools/agent-test.mjs`, where Claude Haiku 5.5, run from the command line, answers instead of the site's default model.
- [Matcher test](results/matcher.md): 30 repair claims drawn at random from the city's live data, in six languages. Claude Haiku 5.5 wrote the messages and ran the matcher. It found the right record 29 times of 30 (a plain word search: 12), added a record of another problem in 6 of those, and said "no match" 30 times of 30 when nothing fit. Every miss is listed. Earlier sets were used to improve it, so this score is from a new set.

`npm run build` makes the public version in `dist/`.

## Files

- `shared/`: city reads, rules with sources and dates, the challenge pack
- `sites/`: the four sites and their agent networks (`.hocon`)
- `vendor/agentify-website/`: the official skill and browser runtime, unchanged
- `PLAN.md`, `DESIGN.md`, `research/`: choices, past winners studied, design references

## Limits

- New York City only. City data is updated daily and can lag.
- Day 70 is counted from the certification date in the data, so it is "on or about". Late certifications can run longer.
- Only the Bronx challenge email appears on a city form we could read. Elsewhere the pack says to use the address on the mailed notice, or call.
- No tenant has used this in a real case yet.

## Credits

MIT license. Built with AI help. The runtime comes from the official `agentify-website` skill ([Apache 2.0](licenses/agentify-website-Apache-2.0.txt)). Fonts are under the SIL Open Font License (`licenses/`). Not a city service.
