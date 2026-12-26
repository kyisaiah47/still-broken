# Does the matcher find the right record?

Run on 2026-12-26 with `tools/matcher-test.mjs`. 30 repair claims were drawn with a random seed (1127) from the city's live data. Each sits in a list of at least 5 open records with at least 3 different problems. claude-haiku-5-5 read the city's words and wrote how a tenant might say that problem, and one problem that is not on the list. claude-haiku-5-5 then ran the matcher's own instructions on the page's own data. None of these messages was seen before this run: earlier sets were used to fix our names for problems and the matcher's instructions. The writer is an AI model, not a tenant, and the site's default model can score differently.

| Test | Our matcher | Plain word search |
|---|---|---|
| Found the right record | 29 of 30 | 12 of 30 |
| Found it, and added no record of another problem | 23 of 30 | 10 of 30 |
| Said "no match" when nothing fits | 30 of 30 | 25 of 30 |

The word search picks the records that share the most words with the message. It has no translation.

## Every miss of the matcher

| Language | Message | Wanted | Got |
|---|---|---|---|
| Chinese (Simplified) | 房东，621那个房间天花板还在漏水，东边从南数第一间，屋顶到现在也没修好，一下雨就往下滴。 | 19300207 | 19300208, 19300207 |
| Spanish | Hola, la lámpara del techo del pasillo de adentro sigue rota, todavía no la han arreglado | 6379794 | 6379795, 6379794 |
| Russian | В ванной так и не покрасили, потолок и стены всё такие же. Когда уже придут? | 19169068 | 19169067, 19169068 |
| Spanish | Oye, la ventana del baño sigue mal, la parte de abajo todavía no funciona bien y no la han arreglado. | 19358162 | 19333779, 19358162 |
| English | hey the stone strip on the floor in the bathroom doorway still hasnt been put in, theres just a gap there | 19333677 | 19333679, 19333678, 19333677 |
| English | hey the bottom half of the kitchen window is still busted, nobody ever fixed it | 3858647 | no match |
| Spanish | Hola, el lavamanos del baño y el mueble que va con él siguen rotos, todavía no los han cambiado. | 19251197 | 19251200, 19251199, 19251198, 19251197, 19251196, 19251194, 19251195 |

## Every message

| Language | Message | Wanted | Matcher | Word search |
|---|---|---|---|---|
| English | hey that mold in the bathroom is still there, on the ceiling and the wall. can someone come deal with it? | 19181922 | 19181922 | 19181922 |
| English | hey the outlet in my bedroom stopped working, nothing i plug in there turns on. can someone take a look? | no match | no match | no match |
| Spanish | Hola, la puerta del gabinete de abajo en la cocina sigue rota, todavía no la han arreglado 😕 | 19261789 | 19261789 | no match |
| Spanish | Oiga, la estufa no prende, ninguna de las hornillas quiere encender desde ayer y no puedo cocinar | no match | no match | no match |
| English | hey the ceiling in the room on the east side is still leaking, water's still coming through | 19206373 | 19206373 | 19206373 |
| English | hey my stove stopped working, none of the burners will light and i can't cook anything | no match | no match | 19283521, 19283519, 19283515 |
| Chinese (Simplified) | 房东，621那个房间天花板还在漏水，东边从南数第一间，屋顶到现在也没修好，一下雨就往下滴。 | 19300207 | 19300208, 19300207 | no match |
| Chinese (Simplified) | 厨房水槽下面的柜子里有好多蟑螂，晚上一开灯到处爬，能找人来处理一下吗？ | no match | no match | no match |
| Spanish | Hola, la lámpara del techo del pasillo de adentro sigue rota, todavía no la han arreglado | 6379794 | 6379795, 6379794 | no match |
| Spanish | Oigan, no tenemos calefacción desde anoche, los radiadores están helados y hace muchísimo frío | no match | no match | no match |
| English | hey the mice are still here, seeing them all over the apartment | 19354809 | 19354809 | 19354809 |
| English | my fridge stopped getting cold and all my food is going bad | no match | no match | no match |
| Russian | В ванной так и не покрасили, потолок и стены всё такие же. Когда уже придут? | 19169068 | 19169067, 19169068 | no match |
| Russian | У нас батареи вообще холодные, дома дубак с самого утра. Можете кого-нибудь прислать? | no match | no match | no match |
| Bengali | বাথরুমের জানালাটা এখনো ঠিক হয়নি, নিচের স্প্রিংটা ভাঙাই আছে। জানালা তুললে আটকে থাকে না, পড়ে যায়। | 19345455 | 19345455 | no match |
| Bengali | কাল রাত থেকে ফ্রিজ একদম ঠান্ডা হচ্ছে না, সব খাবার নষ্ট হয়ে যাচ্ছে। কাউকে একটু পাঠাবেন? | no match | no match | no match |
| English | hey, the two walls in that room on the east side are still messed up. the plaster is still broken and it never got painted | 19248192 | 19248192, 19284880 | 19290304, 19284886, 19248192, 19284884 and 3 more |
| English | hi, our buzzer stopped working. people ring downstairs and we hear nothing, and we can't buzz anyone in | no match | no match | 19301839, 19301836, 19301834, 19301833 and 21 more |
| Haitian Creole | Bonjou, plafon an nan twazyèm chanm lan toujou kraze. Plat la ak penti a poko ranje. | 19244770 | 19244770 | no match |
| Haitian Creole | Bonjou, recho gaz nan kizin mwen an pa vle limen ditou. M pa ka fè manje. | no match | no match | no match |
| English | hey the intercom is still broken, when someone buzzes downstairs i can't hear them or let them in from the panel in my foyer | 19283430 | 19283430 | 19283430 |
| English | my stove burners won't light anymore, i've been trying since yesterday and nothing. can someone come fix it? | no match | no match | 18712950, 17791982, 17779494, 19286043 and 1 more |
| Spanish | Oye, la ventana del baño sigue mal, la parte de abajo todavía no funciona bien y no la han arreglado. | 19358162 | 19333779, 19358162 | no match |
| Spanish | Oye, la estufa no prende, le doy a las hornillas y nada, no puedo cocinar. | no match | no match | no match |
| English | hey the stone strip on the floor in the bathroom doorway still hasnt been put in, theres just a gap there | 19333677 | 19333679, 19333678, 19333677 | 19333693, 19333692, 19333679, 19333676 and 17 more |
| English | hey my buzzer stopped working, i cant hear when someone rings and cant let them in from upstairs | no match | no match | no match |
| Chinese (Simplified) | 房东，4楼那个房间西边第一个窗户上面的天花板还在漏水，屋顶根本没修好啊 | 19229832 | 19229832, 19251635 | no match |
| Chinese (Simplified) | 家里暖气一点都不热，冻死了，能找人来看看吗？ | no match | no match | no match |
| Spanish | Oiga, el techo y la pared de la cocina siguen todos dañados, con el yeso roto y la pintura fea. Todavía no han venido a arreglarlo. | 19359453 | 19359453 | no match |
| Spanish | Buenas, desde anoche no tenemos calefacción y el apartamento está helado. ¿Puede mandar a alguien, porfa? | no match | no match | no match |
| English | hey the bathtub faucet in the bathroom is still leaking, can someone come fix it? | 19340720 | 19340720 | 19340720 |
| English | hi, the radiator in my bedroom has been stone cold for two days and its freezing in here. can you send someone? | no match | no match | no match |
| Russian | Здравствуйте, у нас в квартире до сих пор нет датчика угарного газа. Поставьте, пожалуйста, а то страшновато. | 19259998 | 19259998 | no match |
| Russian | Здравствуйте, у нас батареи совсем холодные уже второй день, дома дубак. Можете кого-нибудь прислать? | no match | no match | no match |
| Bengali | ভাই, ঘরের ছাদের লাইটটা এখনো ঠিক হয়নি, আগের মতোই ভাঙা পড়ে আছে। একটু দেখবেন প্লিজ? | 19320736 | 19320736 | no match |
| Bengali | রান্নাঘরের চুলাটা জ্বলছে না, কাল থেকে রান্না করতে পারছি না। কাউকে একটু পাঠাবেন? | no match | no match | no match |
| English | hey the bottom half of the kitchen window is still busted, nobody ever fixed it | 3858647 | no match | 3858647, 3653244 |
| English | hi the gas stove wont light, none of the burners are working since yesterday | no match | no match | 2177197, 11167764, 8515989, 3929727 and 6 more |
| Haitian Creole | Bonjou, plafon an ak miray la nan dezyèm chanm nan toujou kraze, plat la ak penti a poko ranje. Se menm jan an li ye toujou. | 19286713 | 19286713 | no match |
| Haitian Creole | Bonjou, recho a pa vle limen ditou depi yè. M pa ka kwit manje, tanpri voye yon moun gade l. | no match | no match | no match |
| English | hey the bathroom ceiling is still leaking, water keeps coming through. can someone come fix it for real this time? | 19276929 | 19276929 | 19276929 |
| English | hi, my stove stopped working. none of the burners will light and i can't cook anything. can you send someone? | no match | no match | 19236492, 17029249, 16727397 |
| Spanish | Hola, los azulejos de la pared del baño siguen rotos, todavía no los han arreglado. | 19283921 | 19283921 | no match |
| Spanish | Oiga, la estufa no prende ninguna hornilla desde ayer y no puedo cocinar. ¿Puede mandar a alguien? | no match | no match | no match |
| English | hey there's still no smoke detector in the apartment, can someone come put one in? | 19226547 | 19226547 | 19226547 |
| English | hi my fridge stopped getting cold last night and all my food is going bad, can someone take a look? | no match | no match | no match |
| Chinese (Simplified) | 厨房水槽下面那个木柜子还是坏的，一直没弄好，麻烦找人来看一下吧 | 19293321 | 19293321 | no match |
| Chinese (Simplified) | 家里的门铃对讲机坏了，楼下有人按我听不到，也没法给人开楼下大门 | no match | no match | no match |
| Spanish | Hola, el lavamanos del baño y el mueble que va con él siguen rotos, todavía no los han cambiado. | 19251197 | 19251200, 19251199, 19251198, 19251197, 19251196, 19251194, 19251195 | no match |
| Spanish | Oye, la estufa no prende, ninguna hornilla agarra candela y no puedo cocinar. | no match | no match | no match |
| English | hey the cover on the light switch in that room is still broken, nobody came to fix it | 19294949 | 19294949 | 19294949 |
| English | we keep seeing mice in the kitchen at night, they're getting into our food | no match | no match | no match |
| Russian | В прихожей в шкафу потолок и стена так и стоят ободранные, штукатурка сыплется и не покрашено. Никто ничего не сделал(( | 19277321 | 19277321 | no match |
| Russian | У нас на кухне плита сломалась, две конфорки вообще не зажигаются. Можете кого-нибудь прислать? | no match | no match | no match |
| Bengali | উত্তর দিকের প্রথম ঘরটার দেয়াল আর ছাদের প্লাস্টার এখনো ভাঙাই পড়ে আছে, রংও হয়নি। একটু দেখবেন প্লিজ? | 19277018 | 19277018, 19255182, 15679458 | no match |
| Bengali | ঘরের রেডিয়েটরটা একদম গরম হচ্ছে না, দুই দিন ধরে ঠান্ডায় খুব কষ্ট হচ্ছে। কাউকে পাঠাবেন? | no match | no match | no match |
| English | hey, we still got roaches all over the apartment. they haven't gone away at all | 19235778 | 19235778 | 19235778 |
| English | hi, the radiator in my place is stone cold, no heat coming out since yesterday. can someone come look? | no match | no match | no match |
| Haitian Creole | Bonjou, fenèt nan premye chanm bò lès la toujou gen menm pwoblèm nan. Pati anwo a pa vle kenbe, li glise desann poukont li. | 19359293 | 19359293 | no match |
| Haitian Creole | Bonjou, entèkòm nan pa mache ditou. Lè moun sonnen anba a mwen pa tande anyen, e mwen pa ka louvri pòt la pou yo. | no match | no match | no match |
