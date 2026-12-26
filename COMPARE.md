# Our draft against winning entries

Written December 26, 2026, on a full working draft. We opened every entry below again that day and used our own site as a stranger would. Winning entries show what worked. They do not prove why they won. We copied no code, text or pictures.

## What was really opened

| Entry | Prize | Opened | Not seen or not working |
|---|---|---|---|
| [Tally](https://devpost.com/software/tally-hi3t0w) | Grand Prize, Agents for Humans | Write-up, [live app](https://dtvxrkiam6.us-east-1.awsapprunner.com), [code](https://github.com/usv240/tally), full video (4:22) | Code read, not run |
| [Instanter](https://devpost.com/software/instanter) | Professional Silver, Agents for Humans | Write-up, [live app](https://d2ew2t4uldglcr.cloudfront.net), [code](https://github.com/StephenSook/instanter), video transcript (175 s) | Code read, not run. Phone apps not installed |
| [Plainletter](https://devpost.com/software/plainletter) | Good Neighbor Agents Bronze, Agents for Humans | Write-up, one letter read live on the [desk](https://plainletter-web.vercel.app/desk), [code](https://github.com/voyagi/plainletter) | Video not watched |
| [Before The Vote](https://devpost.com/software/before-the-vote) | Best Hack 3rd, CIVIC Hack 2026 | Write-up, [live app](https://before-the-vote-web.vercel.app/) | No code link. Video not opened |
| [Alza](https://devpost.com/software/alza) | Winner, WebMCP Challenge | Write-up, [live app](https://alza-dev.pages.dev/), [code](https://github.com/Elioz404/Alza) | Our browser had no WebMCP, so its agent tools were read in code, not used |
| [JupyterLite WebMCP](https://devpost.com/software/jupyterlite-webmcp) | Winner, WebMCP Challenge | Write-up, [live app](https://jupyterlite-web-mcp.vercel.app/lab/index.html), code, video transcript (154 s) | Same as Alza |
| [Clearclaim](https://devpost.com/software/claimwarrior) | 1st, SMU LIT | Write-up, [code](https://github.com/ze-2/owo-tech-legal) | No live link or video found |

Nine more winners were read in code only: [`research/implementation-study.md`](research/implementation-study.md).

## Side by side: people with paperwork and deadlines

| Row | Tally | Instanter | Plainletter | Before The Vote | Clearclaim | Still Broken | Verdict |
|---|---|---|---|---|---|---|---|
| Problem and user | Childcare providers lose meal money to paperwork | Legal helpers count eviction deadlines | Newcomers get official Dutch letters | Residents miss council votes | Workers file wage claims | Renters whose owner told the city "fixed" when it isn't | **Equal.** A clear person and a real clock |
| Idea | Do the evening paperwork | Catch deadlines that hand counting gets wrong | Read, then verify the reading | Plain words before a vote | Turn evidence into a claim | Answer a repair claim before day 70, after trying to prove it wrong | **Ahead on newness.** We found no tool for this step |
| How it was built | Rulebook as data, agent graph, server | Rules engine, agent with approval, server | Model plus a code verifier | Data pipeline, static pages | Chat plus forms, server | Four static sites, four agents, no server | **Equal.** Less machinery, but partners on other sites are real |
| How much really works | Whole job live | Whole job live | 12 sample letters live | Live pages | Tests only for us. README lists two open blockers | Whole job live for any NYC address. Chat needs the visitor's own free AI key | **Ahead on real use, behind on trying the AI without a key** |
| Hardest technical part | Reading messy photos | Approval that can't be fooled by a typo | Refusing any stray value | Tying each sentence to the city's text | Field-by-field approval | Matching any language to city shorthand, consent across sites, checking every AI date | **Equal** |
| Data and proof | 146 tests claimed, 13 chosen photos all right, 35 of 45 unchosen | 4 of 46 deadlines hand counting gets wrong, worked out live | "10 checked, 1 not" on each letter | 188 of 202 sentences passed | 39 tests claimed | Live count of 67,159 claims, 23 live inputs, 29 of 30 records found in a new set, ten full chats, 52 tests | **Equal.** Our data is live and official. Tally has more tests and photos |
| Design and ease of use | Clean, dark mode, judge page | Dense, for professionals | Calm, two languages side by side | Clear cards, map, read-aloud | Not seen | Paper form with a red pen, countdown, Spanish, read-aloud, judge page | **Behind on looks.** Isaiah's verdict on the first look was that it is plain. A full redesign is next. Ahead on languages and phone use |
| Video | 4:22, narrated, captions | 175 s | 256 s | Has one | None | None yet | **Behind** until Isaiah's voice is recorded |
| Write-up | Loss figure first, says what it refuses to do | Strong numbers | 25 pictures | Short and plain | Short | Plain, with failures told openly | **Equal**, behind on pictures until the draft is filled |

## Side by side: agents on websites

| Row | Alza | JupyterLite WebMCP | Still Broken | Verdict |
|---|---|---|---|---|
| Problem and user | Drawing a floor plan with an agent | Working in a notebook with an agent | A renter with a deadline | **Ahead on need** |
| How it was built | One command path for person and agent, 46 tools | 22 tools, refuses old writes | One shared set of rules for buttons and agents | **Equal idea, smaller scale** |
| How much really works | Full editor | Full notebook | Full job, four sites | **Equal** |
| Hardest technical part | Undo shared by person and agent, building-file export | Safe edits to a live notebook | Consent between sites, hostile city text, reply check | **Slightly behind on depth of tools** |
| Data and proof | 88 test files in our count | 469 test cases in our count | 52 tests and ten saved chats | **Behind on count** |
| Other sites can use it | One partner site | Not the goal | Three partner sites, each works alone | **Ahead** |
| Design | Polished 3D | The known notebook look | Its own look, works on a phone | **Equal** |
| Video and pictures | 49 pictures | 154 s video | Not made yet | **Behind** |

## Our three helper sites

| Site | Alone, for a stranger | As a partner | Verdict |
|---|---|---|---|
| [Tenant Records](https://tenant-records.kyisaiah47.dev) | Look up a building's open claims | Answers with record numbers and dates | **Ahead of Alza's partner**, which is a demo shop |
| [Housing Code](https://housing-code.kyisaiah47.dev) | Work out day 70 and read the rule | Rule with its source and date read | **Ahead**: useful with no AI |
| [Tenant Forms](https://tenant-forms.kyisaiah47.dev) | Find the office and wording | Wording and office for one borough | **Equal.** Smallest of the three. Four boroughs have no confirmed email |

## The four judging points

| Point | Verdict | Why |
|---|---|---|
| Technological implementation | **Equal** | Official check passes, partners are real, code checks the AI. Fewer tests than the biggest winners |
| Design | **Behind** until the redesign is done | Works well, looks plain. Spanish has not been read by a native speaker |
| Potential impact | **Equal** | A live city-wide number, but no tenant has used it in a real case |
| Quality of the idea | **Ahead** | The missing second half of an inspection record |

## Gaps, by how many points they could win

| Gap seen next to winners | Points it touches | Fix | After the fix |
|---|---|---|---|
| Wrong dates from the AI went unmarked. Plainletter and Tally check theirs | Technology, Idea | Plain code reads every AI reply and marks each number, date and day count | Behind, now **equal**. It does not judge other words, or a real number from the wrong repair |
| No city-wide view. Instanter shows its number live | Impact | Live city count and a day-70 chart | Behind, now **ahead** |
| No quick path for judges. Tally and Instanter have one | Technology, Design | [Judge page](https://kyisaiah47.dev/hackathons/still-broken/judges.html) with live checks and no key | Behind, now **equal** |
| No score on unseen cases | Technology | A new set of 30 real records in six languages, with each miss listed | Behind, now **equal** |
| Helper sites were bare pages | Design, Technology | Each does its job for a person too | Behind, now **ahead** |
| One language, no audio. Before The Vote has both | Design | Spanish pages and read-aloud | Behind, now **equal** |
| Plain look | Design | Full redesign with real pictures and bolder color | **Still behind**, being fixed |
| No video, few pictures | All four | Script and recordings first, then Isaiah's voice | **Still behind** |
| No real tenant yet | Impact | Needs people. We say so and invent nobody | **Still open** |

## What we should not copy

- **Work on samples only.** Plainletter and Instanter show made-up cases. Ours reads real records.
- **A server that stores the case.** It would mean keeping a tenant's address and complaints.
- **Very long videos.** This contest stops at two minutes.
- **Big test counts as a headline.** What a test proves matters more.

## What we do that we saw in none of them

- Try to prove the user wrong against a fresh official record before making any paper.
- Read the finished paper back against that record.
- Call independent agents on other websites, with a consent card for each first contact.
- Do the whole job with no server, no account and no AI if the visitor prefers.
