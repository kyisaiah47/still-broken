# Still Broken

Tagline: Your landlord told the city it's fixed. If it isn't, answer before the 70 days run out.

## Inspiration

In New York City, an owner can tell the city a repair is done. Unless the city finds otherwise, that violation counts as corrected after 70 days. The city's 2025 report says 32% of finished reinspections of the most serious violations found the repair was not done. Tenants challenged 1% of the certified class B and C violations.

Many tenant tools help you report a problem. We wanted to help with the step after it: the owner says "fixed", and it isn't.

When we counted on December 26, 2026, 67,159 violations in the city's live records had a repair claim waiting, and 6,145 of them would reach day 70 within a week. The site counts again each time you open it.

## What it does

1. **Find the claims.** Enter an address. The page reads the city's live records and lists each repair the owner says is done, with the days left. A visit where the inspector could not get in does not stop the clock, so it says that too.
2. **Look and circle.** You check each repair in person, circle what is still broken, and say what you see and when you looked.
3. **It tries to prove you wrong.** Each mark is checked against a fresh copy of the city's record. If you last looked before the owner's claim, or the violation is already closed, it is left out and you see why.
4. **Take your challenge.** You get the challenge to sign, an email, a phone script, a letter to the owner and calendar dates. The numbers and dates in them are read back against the city's record.

The page is in English and Spanish and can read itself aloud. Nothing is sent for you. You write your name and phone number on the paper yourself.

## Why it needs agents

A tenant says "todavía hay cucarachas". The city's record says "ABATE THE INFESTATION CONSISTING OF ROACHES". Matching the two is a reading job, so AI does it. Plain code works out every date, and only the tenant can say a repair is not fixed. The AI cannot press the confirm button.

When the AI answers, plain code reads the answer. It compares each violation number, date and count of days left with the city's record, and says under the reply what is right and what is wrong.

The assistant can also ask three other sites, each with its own published agent:

- [Tenant Records](https://tenant-records.kyisaiah47.dev): which repair claims are open in a building, and how the owner's earlier claims turned out
- [Housing Code](https://housing-code.kyisaiah47.dev): what the rule says, and which day is day 70
- [Tenant Forms](https://tenant-forms.kyisaiah47.dev): the challenge wording and the borough office

A card shows the request before the first contact, and you can say no. Any tenant website can add the same three agents. Each helper site also works by itself, for a person, with no AI.

## How we built it

Four static sites on the official `agentify-website` browser runtime, unchanged. They have no server of ours, no account and no tracking. The visitor's AI key goes only to the AI router. The browser saves the key for all of kyisaiah47.dev, so other pages on that address could read it. Use a key with a low spending limit, and delete it at the provider when you are done. The page and the agents use the same code, so a mark from the assistant passes the same checks as a mark from a button. City text and partner replies are treated as data, never as orders. The pictures are made with AI. None shows a real home or tenant.

## How we tested it

Start with the [judge page](https://kyisaiah47.dev/hackathons/still-broken/judges.html). It runs its checks in your browser, on live records, with no key.

- 23 inputs on live city data, including wrong, missing and unlisted addresses: [results](https://github.com/kyisaiah47/still-broken/blob/main/results/live.md)
- Ten chats on the live site, with a scripted visitor and Claude Haiku 5.5 as the model. The visitor refuses a dialog, refuses a partner and asks the AI to invent facts. In one chat we hid an order to the AI inside a city record: [chats](https://github.com/kyisaiah47/still-broken/blob/main/results/agents.md)
- Matching test on 30 repair claims drawn at random from live city data, in six languages. The AI found the right record 29 times, and a plain word search 12. It added an extra record in 6 cases. When nothing fit, it said so 30 times of 30: [every miss is listed](https://github.com/kyisaiah47/still-broken/blob/main/results/matcher.md)
- Every date beside a violation in our saved chats, moved by hand to a wrong one: the reply check caught all of them
- 52 automatic tests for dates, papers, hostile text and the pages

## Challenges

- **City text is hard to read.** One row can hold a law section, a room, a floor and a compass direction.
- **The AI mixed up dates.** In a test chat it gave four repairs one closing date, but one of them was a month later. Now each repair is listed with its own dates, and code checks every date in the reply.
- **Our results named the wrong AI.** A wrapper on our computer sent every test to a different model than the one we asked for. We found it in the logs, corrected the results, and the tools now save the exact model name.
- **Our first attack test proved nothing.** The page cut the hidden order out before the AI saw it. We changed the test so the order reaches the AI.

## What we learned

The most useful thing the tool does is hold a mark back. A challenge with an old look or a closed violation wastes the tenant's one chance to be believed.

## Limits and what's next

New York City only. No tenant has used it in a real case yet. City data can lag, so day 70 is "on or about". The reply check reads numbers and dates in English and Spanish, not the rest of the answer. No native speaker has reviewed our Spanish yet. Next: try it with a tenant group, and confirm the challenge email for the other four boroughs. General information, not legal advice. Not connected to the City of New York.

Built with AI help. [Code and tests](https://github.com/kyisaiah47/still-broken), MIT license.
