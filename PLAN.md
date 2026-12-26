# Still Broken: plan

Open Agentic Web Challenge. Deadline Jan 11, 2027, 11 AM ET. Aim: first place. Working app by Jan 6.

## The job
In New York City, an owner can tell the city a repair is done. Unless an inspector finds otherwise, the violation is deemed corrected 70 days after the city receives that claim. The tenant gets one form in the mail to object. The city's 2025 report says 32% of finished reinspections found the claim false, and tenants challenged 1% of class B and C claims.

Still Broken does the whole job: address, the repairs the owner says are done, how many days are left, what the tenant circles as not fixed, and a finished challenge pack.

## Three options, and the test of each one's riskiest part
| Option | Riskiest part | What we tested (Dec 26, 2026) | Result |
|---|---|---|---|
| **A. Still Broken** (challenge a false repair claim) | Do public records show live claims, by date, in time to act? | Read the city's open data from a browser for 5 real addresses, and counted the whole city | **Works.** 63,261 violations were open with a claim waiting. 3 of 5 test buildings had claims with days left |
| B. Repair case builder (letter, 311, court) | Is there a gap left? | Opened JustFix's tools and the court's filing pages | **No.** JustFix already sends a free certified letter. Court forms cannot be filed online |
| C. Move-out planner | Can it be different from SnapCycle, a past winner? | The city's collection-day service answers from a browser | It works, but the idea is **too close to a winner** |

**Picked: A.** It has a real deadline, a published number for the harm, live public data, and no tool we found that does it.

## Compared with three winners
| | KnowYourBuilding | CounterNotice | Anchor | Still Broken |
|---|---|---|---|---|
| Live official records | ✓ | — | — | ✓ |
| Finished papers to send | — | ✓ | ✓ | ✓ |
| Exact deadlines worked out by code | — | ✓ | — | ✓ |
| Tries to prove the user wrong first | — | — | — | ✓ |
| Finished papers read back against the record | — | — | — | ✓ |
| Comes back to see what changed | — | — | ✓ | ✓ |
| Other sites can call its parts | — | — | — | ✓ |

The marks come from their public pages and code, read Dec 26. "—" means we did not see it. We copy none of their code, text or look.

**The one thing nobody near us does:** it takes the owner's sworn claim, the tenant's own look and the city's current record, and only makes a challenge when all three fit together.

## How winners were built, and what we use
We read the code of 9 winners and the pages of 31 more (`research/`).

| Method that repeats (3 or more winners) | Used here |
|---|---|
| AI reads, plain code decides | Dates, classes and who can challenge are in `shared/rules.js` |
| Code checks the AI's answer | Violation numbers from the AI are looked up again before anything opens |
| Tools with limits and useful errors | Each action returns a reason and the field to fix |
| Every claim tied to a source | Each rule has its law section, link and date read |
| Still useful when the AI fails | The whole job works with no AI and no key |
| "Unknown" is an answer | Odd dates and unfamiliar statuses are "not clear", never a countdown |
| A person approves the key step | The renter confirms every circled repair |
| Read back after acting | `checkPack` compares the finished papers with a fresh city reply |
| A finished thing to take away | Printable challenge, email, phone script, owner letter, calendar |
| Tests with fake services, offline | `tests/` |
| Work stays on the device | No server of ours, no account. Photos never leave the browser |

## Why it needs agents, and more than one site
A tenant says "the heat is still off and the mice are back", in any language. The city's row says "ABATE THE INFESTATION CONSISTING OF MICE". Matching the two is the reading job for AI.

Three parts are useful to any tenant site, so each is its own site with its own agent that others can call after the visitor allows it:
1. **Records**: which repair claims are open in a building.
2. **Code**: what the housing rule says, and the date.
3. **Forms**: the challenge wording and the right borough office.

They get building and violation numbers. They never get a name, a phone number, an apartment or a photo.

## Not in this version
Filing anything for the tenant, legal advice, other cities, accounts.

## Judging (four equal parts)
| Part | What we show |
|---|---|
| Technology | Four sites on the official runtime, the official checker, attack tests, tests of when not to challenge |
| Design | One paper form, one red pen, one countdown |
| Impact | 63,261 claims waiting, 32% found false, 1% challenged |
| Idea | The missing second half of an inspection record: the tenant's answer |

## Schedule
- Dec 26-28: engine, page, four sites, public link, first official check
- Dec 29-31: 12+ address tests, reviewer who tries to reject it, fixes
- Jan 1-5: video script, screenshots, Devpost draft
- Jan 6: ready for recording. Jan 10: submit
