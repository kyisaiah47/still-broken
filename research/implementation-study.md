# How nine hackathon winners were built

Studied 26 Dec 2026 from shallow clones in `/tmp/oaw-src/winners/`. Code was read only. Nothing was installed or run, so no test was run by us. Test counts come from a text search for declared cases. "Reported" means the number comes from the repo's own files.
Live sites were fetched without a script engine, so only the page shell was seen. No live app was used. Devpost titles were not confirmed: the one Devpost page tried (BlackBox) returned 403. The Hindsight repo links https://devpost.com/software/hindsight-cpxymj, which was not opened. Prize claims were not checked here.
File paths are inside each repo.

## 1. KnowYourBuilding (TenantHelper)
https://github.com/LuckyPrado/TenantHelper
- Stack: Next 16, React 19, TypeScript, Tailwind, Mapbox, Postgres/Timescale, ElevenLabs. No README.
- AI: one Gemini call (`lib/gemini.ts`) writes a summary from a fact sheet. Temperature 0.2, 30 s timeout, told to give no legal advice. No tools, no loop.
- Code decides: grade rules are data and are shown on screen (`lib/grade.ts`). Rights text is fixed, with official links (`lib/rights.ts`).
- Data: 9 sources load at once and each keeps its own value or error (`lib/nyc/report.ts`). `lib/nyc/socrata.ts` checks HTTP status, JSON, error bodies sent with status 200, and array shape. 20 s timeout. Retries without the key on 403.
- City data trap: HPD violations (`wvxf-dwi5`) have no `bbl` column, so the code uses borough, block and lot without zero padding (`lib/nyc/hpdViolations.ts`).
- Cache and fallback: 1 hour for reports, 24 hours for the CSV with shared in-flight loads (`stabilized.ts`). Database first, then CSV (`lib/tiger/reads.ts`). If AI fails, the summary box hides.
- Tests: 23 files, 204 declared cases. Live checks are separate: 2 for Gemini, 16 for city data (`lib/nyc/datalayer.live.test.ts`). No AI accuracy score found.
- Sample data: tests pin a real building, 500 W 175 St.
- UI: paper record look, 3D map flies to the building, source link beside numbers, listen button.
- Weak: `rights.ts` uses `?? 0`, so unknown can act as zero. A letter grade still shows when sources are missing. The summary is not checked. Speech makes a second summary, so audio can differ from screen.
- Opened: code read. Live URL not found.

## 2. URBAN
https://github.com/Steve-Dusty/urban
- Stack: FastAPI, LangGraph, Gemini 2.0 Flash, Parallel.ai search, Next.js, Mapbox. No README.
- AI: a supervisor graph picks an agent (`backend/simulation_agents/orchestrate.py`). Known actions are routed by code. The model routes only when no action is given.
- AI also reads the policy PDF and writes the final summary (`simulation_agent.py`).
- Code decides: the "simulation" uses random agents, canned activity lines and `random.randint` changes. It is not a model of a city.
- Data: web search, then regex or JSON extraction (`city_data_agent.py`). Memory cache keyed by document and city (`data_cache.py`).
- Fallback: missing data becomes set defaults, such as 1,000,000 people. A Gemini failure gives a stock sentence.
- Tests and evals: none found. `frontend/app/test` is a page, not a test.
- Sample data: `mockPolicyMetrics.ts` is used in the analytics dashboard.
- UI: strong live feel, with streamed agent messages and a moving map.
- Weak: `policyMetricsService.ts` says it uses only PDF values, yet calls `Math.random()`. A prompt says never return null for traffic or GDP. One node is a "not yet implemented" placeholder. The API address is fixed to localhost.
- Opened: code read. Live URL not found.

## 3. Marionette
https://github.com/youneslaaroussi/Marionette
- Stack: Chrome extension (Plasmo, React 18, TypeScript), Gemini Nano on the device, Transformers.js embeddings.
- AI: text function calls are parsed and repaired in `lib/tools.ts`. One spec file per tool in `lib/tool-registry.ts` (25 active entries counted, README says 22).
- Loop: max 60 turns (`lib/chat-context.tsx`). It sends one format correction, stops on a repeat format error, warns after the same tool runs 3 times or cycles, and shortens history near the token limit.
- Code decides: which elements exist. The model clicks by index, not by its own selector (`lib/tools/clickElement.ts`). Failed tools return a next-step hint.
- Data: pages are stored in IndexedDB in 500 character chunks, then matched by meaning with a 0.3 cutoff (`lib/vault.ts`).
- Fallback: unknown tool names get similar suggestions. If Nano is missing, it throws. No second route was found.
- Tests and evals: no assertion-based suite or measured result found. `lib/ui-test-runner.ts` plays scripted model steps for UI work.
- UI: side panel chat, spoken line per tool, site playbooks (`lib/playbooks/`).
- Weak: access to all URLs. No confirm step was found before clicks or fills in the code read. The prompt tells the model not to ask permission and to hide tool failures. Tool inputs are not checked against a schema. Logs hold full content.
- Opened: code read. Live site not found (extension).

## 4. AAC Board AI
https://github.com/shayc/aac-board-ai
- Stack: React, TypeScript, Vite, MUI, installable web app with no backend. Uses Chrome's built-in Proofreader, Rewriter and Translator.
- AI: 3 narrow calls run together: proofread, rewrite, casual rewrite (`src/features/board/suggestions/sources/`). The prompt says not to answer or add ideas.
- Code decides: `select-suggestion-phrases.ts` drops artifacts, repeats and unchanged text. The user must pick a suggestion.
- Boundaries: `docs/architecture.md` says core speech never depends on AI or network. Lint rules enforce which folders may use AI or IndexedDB.
- Data: translate once, save atomically, queue by language (`library/translation/`). Logs leave out board text.
- Fallback: failed translation keeps the original. `suggestion-support.ts` separates language missing from device missing. Old requests are cancelled.
- Tests: 104 files, 1,022 declared cases. AI is faked in `src/shared/testing/stub-built-in-ai.ts`. Offline use has its own test, `e2e/pwa-offline.spec.ts`. No AI quality score found.
- Sample data: a starter board opens on first load.
- UI: arrow keys, one tab stop, switch scanning, right-to-left text, contrast tests.
- Weak: AI works only in supporting browsers. The filter also drops any suggestion that holds a double quote.
- Opened: code read, entry page only (https://aacboard.app).

## 5. Hindsight
https://github.com/gmassello/hindsight
- Stack: Python 3.13, FastAPI, React, Vite, MCP client to DataHub. Gemini, Anthropic or Bedrock.
- AI: 6 phases, then a stop for approval, then commit and learn (`backend/src/hindsight/agent/orchestrator.py`). Each phase has its own tool allowlist, turn limit and final submit tool checked by Pydantic (`agent/phase_agent.py`).
- Code decides: blast radius (`datahub/lineage.py`). It drops any change whose target was not seen during the run (`agent/phases/propose.py`).
- Data and memory: past postmortems steer the next run (`recall.py`).
- Fallback: MCP write, then GraphQL (`commit.py`). Up to 3 tries for valid output (`llm/structured.py`). JSONL audit log.
- Verify: writes are read back through a second API (`safety/verify.py`).
- Tests: 12 files, 37 declared cases. Reported results: 5/5, 4/4, cold 5/6, warm 8/9. Both misses are published. `backend/tests/test_readme_claims.py` checks the README table against saved run state.
- Demo: the static site replays recorded runs and still pauses at approval (`frontend/src/useInvestigation.ts`, `frontend/public/recordings.json`).
- Weak: evidence IDs are asked for in the prompt but not checked by code, and they also widen the change allowlist. Confidence is the model's own word. Cold against warm is one pair.
- Opened: code read, entry page only (https://gmassello.github.io/hindsight/).

## 6. Paracelsus
https://github.com/fiya-chris-and-AI/paracelsus
- Stack: Python engine, DataHub MCP, plain HTML, CSS and JS board.
- AI: no model call was found in the engine or board.
- Code decides everything: risk = hazard x exposure x how sensitive the user of the data is x uncertainty (`engine/risk_engine.py`), with weights in `weights.yaml`. Advice is template text (`recommended_action.py`).
- Unknowns: missing evidence raises uncertainty and gives a written reason. Unconfirmed defects score zero dose.
- Data: the engine saves JSON files and the board only shows them (`board/data/`).
- Checks: every write is read back (`write_back.py`). `preflight.py` checks setup and names the fix.
- Tests: no automated tests found. Reported example: 67 assets, 27 assessed, 5 seeded (`examples/naive_vs_real_five_seeded_incidents.md`).
- Sample data: seeded cards carry a "MOCKED/CURATED" badge.
- UI: one toggle re-sorts from naive rank to real rank. CUSTOMERS moves from 17 to 2. The point is clear in seconds.
- Weak: Python writes bare `Infinity`, so the board must patch the JSON. Weights are set by hand with no check on real incidents. The other 22 assessed assets all score 0.00.
- Opened: code read, entry page only (https://fiya-chris-and-ai.github.io/paracelsus/board/).

## 7. Anchor
https://github.com/JaivardhanSamadhiya/Anchor
- Stack: static TypeScript/JS web app, Supabase edge function, Tesseract, PDF.js, pdf-lib.
- AI: the cloud call takes only listed public topics, never personal text (`supabase/functions/anchor-assistant/program-policy.ts`). 4,096 byte limit, sign-in, quota, 22 s timeout.
- Guard: `handler.ts` rejects extra keys, URLs, money, percentages, "you qualify" and unknown citation IDs. Code turns IDs into links. The browser checks the reply again.
- Code decides: notice facts, dates and conflicts (`web/engine.js`). Each fact keeps its exact source text. Conflicting dates stay open. Only checked dates reach the calendar.
- Data: letters are read on the device. Source search is BM25 (`knowledge-library.ts`; README says 32 passages, 18 sources).
- Fallback: any AI failure shows source guidance, labeled as that and never as AI.
- Tests: 37 files, 315 declared cases. Reported classifier result: 24/24 and 6/6 correct refusals (`web/models/evaluation.json`). The app itself says these short made-up letters show no ML advantage.
- Output and demo: PDF packet, filled official forms with field names tested against the real PDFs, `.ics`. Demo and own workspace are separate modes. Spanish included.
- Weak: test letters are made up. Form coverage is narrow. Word filters can miss a false claim in new wording. Cloud help needs sign-in.
- Opened: code read, entry page only (https://jaivardhansamadhiya.github.io/Anchor/).

## 8. CounterNotice
https://github.com/manojmulammagari/CounterNotice
- Stack: Next.js, TypeScript, Tailwind, Google GenAI.
- AI: one vision call reads the notice into a JSON schema with enums and nulls (`src/lib/extraction/gemini.ts`). The prompt says never judge legality.
- Code decides: pure rules return pass, violation or unknown (`src/lib/engine/evaluate.ts`, `rules/tx-24-005.rules.json`). Unknown notice types and other states are refused.
- Dates: `src/lib/deadline/compute.ts` returns null on bad input and flags weekends. The holiday list covers only 2026.
- Output: template letter, print style and `.ics`. AI polish exists but the page uses the template (`src/lib/letter/`).
- Tests: 5 files, 30 declared cases. No score for photo reading found.
- Demo: 7 sample chips (`extraction/mock.ts`), prerecorded voice, forced 700 ms loader.
- UI: the WhyPanel puts notice words beside the statute.
- Weak 1: AI output is parsed and cast, with no runtime check. `guardrails/verify.ts` claims to prove no false accusations but never calls the rule engine. One clause name mismatch means its evidence is always empty.
- Weak 2: demo mode silently swaps a user's real photo for a sample. The deadline uses issue date while a comment says delivery date.
- Opened: code read. Live URL not found.

## 9. BlackBox
https://github.com/alejandro-publius/blackbox-datahub (Devpost: https://devpost.com/software/project-blackbox)
- Stack: Python, Anthropic SDK, DuckDB, DataHub MCP, web frontend, Phoenix tracing.
- AI: a tool loop with 16 tools, 60 turn limit and 2 nudges (`backend/blackbox/agent/investigator.py`). It stops at the root cause, then a person approves repair.
- Code decides: `t_confirm_root_cause` in `agent/tools.py` rejects a claim unless the evidence IDs exist, two kinds of evidence are cited, the named field and asset appear in them, and the numbers are truly odd. Errors go back so the model can correct itself.
- Limits: it may edit only the file for the diagnosed asset or a direct neighbour.
- Fallback: an unverified end state is marked FAILED. The patch is undone and data rebuilt.
- Tests: 6 files, 81 declared cases. `tests/test_completion_claims.py` says skipped never counts as passed.
- Evals: graded from state, logs, tests and diff, not the model's word (`evals/`). Reported runs are mixed and kept: main case failed in run 3, passed in 4, 6, 7; no-incident control passed in 5, 9, failed in 8; bad repair rejected in 1, 5, 8; repeat test 0/2 with no turns run.
- Demo: `?preview=1` shows a constant "PREVIEW DATA" mark. README has a 45 second judge path. The agent opened a real PR as proof.
- Weak: one seeded incident. No good repeat pass rate. The field check is a substring match. Cut-off tool results can be broken JSON. Needs Docker and an API key.
- Opened: code read. No hosted app found. Devpost page returned 403.

## 10. EcoLafaek
- https://github.com/ajitonelsonn/EcoLafaek.git returned "repository not found". Not studied.

## Methods that repeat

Each was seen in code in at least 3 repos. URBAN is a useful opposite on several of them.

| Method | Winners and file evidence | How we could use it |
|---|---|---|
| AI reads or explains, code decides | KnowYourBuilding `lib/grade.ts`; CounterNotice `engine/evaluate.ts`; Anchor `web/engine.js`; Hindsight `propose.py`; BlackBox `agent/tools.py` | Agents gather and explain. Code matches the violation, sets dates and decides if a dispute is possible. |
| Code check after the AI replies | Anchor `handler.ts`; Hindsight `phase_agent.py`; BlackBox `agent/tools.py`; AAC `select-suggestion-phrases.ts` | Check every agent message for shape, IDs and allowed facts. Drop bad ones and show why. |
| Tool loop with limits and useful errors | Hindsight `phase_agent.py`; BlackBox `investigator.py`; Marionette `lib/chat-context.tsx` | Set tools and turn limits per agent. Return exact errors. End with a submit tool. |
| Claims tied to a source | BlackBox evidence IDs in `tools.py`; Anchor source spans and citation IDs; CounterNotice WhyPanel; KnowYourBuilding source links | Give every city row an ID. Each claim and letter line opens its row. |
| Useful result when AI fails | Anchor source guidance; CounterNotice template letter; KnowYourBuilding hides only the summary; AAC core speech | Finish the full dispute with no model. Label it honestly. |
| Unknown is a real answer | KnowYourBuilding `socrata.ts`; CounterNotice `evaluate.ts`; Anchor date conflicts; Paracelsus `risk_engine.py` | Show "could not check". Never turn a failed city call into zero violations. |
| A person approves the key step | Hindsight approval stop; BlackBox repair stop; Anchor checked dates; AAC picked suggestion | Ask before data moves between sites and before the final letter. Show the exact fields. |
| Sample or recorded data for judges | Hindsight `recordings.json`; BlackBox `?preview=1`; Paracelsus badge; Anchor demo mode; CounterNotice `mock.ts` | One-click real case, dated and marked as recorded. Use the same code path as live. Do not copy CounterNotice's silent swap. |
| Read back or test after acting | Hindsight `safety/verify.py`; Paracelsus `write_back.py`; BlackBox rebuild and checks | Read the made PDF back and compare name, date, address and violation number. |
| A finished item to take away | CounterNotice letter and `.ics`; Anchor PDF and `.ics`; BlackBox pull request | Give a ready letter, evidence page and calendar file. |
| Offline tests with fake services | AAC `stub-built-in-ai.ts`; KnowYourBuilding offline suite plus `*.live.test.ts`; BlackBox scenario with no model | Save city replies as fixtures. Keep live checks separate, run on this computer. |
| Work and storage on the device | Marionette `lib/vault.ts`; AAC `library/storage/`; Anchor on-device OCR and PDF | Keep the tenant's story and photos in the browser. Send only the ID needed for a search. |

## What would make ours clearly deeper than these

1. **A proof gate on every claim.** Code checks that the row exists, the building, unit and violation number match, and the date in the claim equals the row. BlackBox is closest, but its field check is a substring match. Hindsight only asks in the prompt.
2. **Real permission walls between sites.** Each agent has named fields it may ask for. Code blocks everything else, and the prompt shows the exact values leaving. Test refusal, a wrong site and a revoked permission. Marionette shows the risk of having no confirm step.
3. **Unknown stays unknown to the end.** Use one result type from fetch to letter, with no `?? 0`. A missing source must block or soften the related claim. KnowYourBuilding does this in fetching but loses it in `rights.ts`.
4. **A second agent that tries to prove the dispute wrong.** It makes its own query for a later inspection, closed status or wrong unit. Code settles conflicts. It must be able to stop a letter.
5. **Dates with proof.** Test weekends, holidays, year ends, missing service dates and changed rules. Show the start date, the rule and its official source. CounterNotice's one-year holiday list is a warning.
6. **A letter that can be traced and checked.** Every factual line links to a city row or to "tenant says". Read the final PDF back and compare its facts.
7. **A public test on real closed and open cases.** Include true repairs where the right answer is "do not dispute", missing data and wrong units. Publish failures and repeat pass rates. None of the nine showed a strong repeated score on many real cases.
8. **Live and replay share the same checks.** Recorded city replies enter through the same parser, gates and permission prompts. Show the capture date. Never swap a user's own input for a sample.
9. **Full use with no AI model or key.** A judge on any modern browser gets the whole result. A model adds clearer words, not the core decision. This also keeps cost at zero.
10. **A visible, exportable log, plus attack tests.** Show who asked, what was shared, what was refused and why. Put hostile instructions in landlord and city text and prove they cannot change tools, permissions or dates.
