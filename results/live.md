# Live test on real addresses

Run on 2026-12-26 with `node tools/live-test.mjs`, on New York City's live data. 21 inputs, 11 finished packs.

No tenant took part. The "what I see" text was test text, and nothing was sent to anyone. In every building with a claim to mark, the test also tried a look dated before the owner's claim. 11 of 11 were held back, as they should be.

| Typed | Apt | Open violations | Claims waiting | This person can mark | Problems | First day 70 | What happened |
|---|---|---|---|---|---|---|---|
| 1772 2nd Avenue, Manhattan | one with a claim | 68 | 3 | 2 | Access to the heating system, Heat | 2027-02-03 | Pack made with 2 repairs. Read back: all match |
| 3260 Perry Avenue, Bronx | one with a claim | 31 | 4 | 1 | Mice | 2027-02-26 | Pack made with 1 repair. Read back: all match |
| 691 Linden Boulevard, Brooklyn | one with a claim | 67 | 3 | 1 | Door that does not close by itself | 2027-02-24 | Pack made with 1 repair. Read back: all match |
| 490 East 189 Street, Bronx | 28 | 127 | 34 | 17 | Blocked way out, Broken window balancers, Roaches, Mice, Repair the city ordered, Carbon monoxide detector | 2027-01-07 | Pack made with 3 repairs. Read back: all match |
| 490 East 189 Street, Bronx |   | 127 | 34 | 5 | Blocked way out, Repair the city ordered | 2027-01-07 | Pack made with 3 repairs. Read back: all match |
| 2322 Crotona Avenue, Bronx |   | 41 | 31 | 5 | Broken angle liner, Broken part, Missing sign or notice, Repair the city ordered | 2026-12-28 | Pack made with 3 repairs. Read back: all match |
| 1520 Sedgwick Avenue, Bronx | one with a claim | 127 | 1 | 1 | Broken intercom system | 2027-01-20 | Pack made with 1 repair. Read back: all match |
| 495 East 158 Street, Bronx |   | 24 | 0 | 0 |   |   | No repair claim is waiting. Made no challenge. |
| 1192 Ocean Avenue, Brooklyn |   | 136 | 0 | 0 |   |   | No repair claim is waiting. Made no challenge. |
| 37-52 80 Street, Queens | one with a claim | 11 | 6 | 4 | Broken ceramic floor tiles, Broken plaster or paint, Broken top cabinet | 2027-02-08 | Pack made with 3 repairs. Read back: all match |
| 37-52 80 Street, Queens |   | 11 | 6 | 0 |   |   | Claims wait, but only in other apartments. Made no challenge. |
| 225 Parkhill Avenue, Staten Island |   | 430 | 4 | 1 | Needs painting | 2027-02-26 | Pack made with 1 repair. Read back: all match |
| 120-55 Queens Boulevard, Queens | 3 |   |   |   |   |   | The city's housing records do not list it. Said so, and did not call it problem-free. |
| 100 Broadway |   |   |   |   |   |   | 4 places match. Asked which one, opened none. |
| 490 East 189 | 28 | 127 | 34 | 17 | Blocked way out, Broken window balancers, Roaches, Mice, Repair the city ordered, Carbon monoxide detector | 2027-01-07 | Pack made with 3 repairs. Read back: all match |
| 99999 Grand Concourse, Bronx |   |   |   |   |   |   | No New York City address matches. |
| 10 Downing Street, London |   |   |   |   |   |   | No New York City address matches. |
| Grand Concourse |   |   |   |   |   |   | Asked again: Add the building number, such as 1772 2nd Avenue. |
| (empty) |   |   |   |   |   |   | Asked again: Type a building number and street, such as 1772 2nd Avenue. |
| &lt;script>alert(1)&lt;/script> |   |   |   |   |   |   | No New York City address matches. |
| 490 East 189 Street, Bronx | ZZ99 | 127 | 34 | 5 | Blocked way out, Repair the city ordered | 2027-01-07 | Pack made with 3 repairs. Read back: all match |
