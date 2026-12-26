# Does the matcher find the right record?

Run on 2026-12-26 with `tools/matcher-test.mjs`. 30 repair claims were drawn with a random seed (70) from the city's live data. Each sits in a list of at least 5 open records with at least 3 different problems. claude-sonnet-5-6 read the city's words and wrote how a tenant might say that problem, and one problem that is not on the list. gpt-5.6-luna then ran the matcher's own instructions on the page's own data. The writer is an AI model, not a tenant, and the site's default model can score differently.

| Test | Our matcher | Plain word search |
|---|---|---|
| Found the right record | 30 of 30 | 13 of 30 |
| Found it, and added no record of another problem | 29 of 30 | 9 of 30 |
| Said "no match" when nothing fits | 30 of 30 | 24 of 30 |

The word search picks the records that share the most words with the message. It has no translation.

## Every miss of the matcher

| Language | Message | Wanted | Got |
|---|---|---|---|
| English | the bathroom tiles are still broken, both on the wall and down on the floor. almost cut my foot again | 8915032 | 8969168, 8969167, 8915032 |

## Every message

| Language | Message | Wanted | Matcher | Word search |
|---|---|---|---|---|
| English | so the floor in that one room (not the kitchen) still has busted vinyl tiles. cracked pieces everywhere, nobody came | 19356799 | 19356799 | 19356804, 19356799 |
| English | also my fridge just died. everything inside is going warm and the super isnt picking up | no match | no match | 19356783 |
| Spanish | Oye, las cucarachas siguen igual en el apartamento. Anoche prendí la luz y salieron un montón 😩 | 19340585 | 19340585 | no match |
| Spanish | Y ahora el fregadero está tapado, el agua se queda ahí estancada y no baja | no match | no match | no match |
| English | its STILL dripping from the ceiling in one of our rooms. we got a bucket under it again, the leak never got fixed | 19264680 | 19264680 | 19264680 |
| English | two of the burners on my stove wont light at all, been cooking on the other two all week | no match | no match | no match |
| Chinese (Simplified) | 家里过道的天花板还是破的，墙皮一块一块往下掉，一直没人来弄 | 19229204 | 19229204 | no match |
| Chinese (Simplified) | 马桶堵了，一冲水就往上涨，都快漫出来了 | no match | no match | no match |
| Spanish | el detector de humo de la casa sigue sin funcionar, le aprieto el botón y nada | 19344702 | 18440644, 19344702 | 18440644, 18440643, 19344702, 19344701 |
| Spanish | desde el lunes no sale agua caliente, me estoy bañando con agua helada | no match | no match | no match |
| English | we STILL dont have a carbon monoxide alarm in the apartment. they never put one in and it freaks me out | 19287320 | 19287320 | 19287320 |
| English | ugh now theres mice. saw one run behind the stove last night and theres droppings in the drawer | no match | no match | no match |
| Russian | Слушай, дверь в ту комнату так и не починили. Она перекошена, в проём не входит, закрыть нормально не получается | 19341638 | 19341638, 19270374 | no match |
| Russian | А ещё лифт в доме не работает уже четвёртый день, таскаю всё пешком по лестнице | no match | no match | no match |
| Bengali | বাসায় এখনো ইঁদুর ঘুরে বেড়াচ্ছে, রাতে রান্নাঘরে খচখচ শব্দ পাই। কিছুই করেনি ওরা | 19347101 | 19347101 | no match |
| Bengali | টয়লেট জ্যাম হয়ে আছে, ফ্লাশ করলে পানি উপরে উঠে আসে | no match | no match | no match |
| English | the bathroom tiles are still broken, both on the wall and down on the floor. almost cut my foot again | 8915032 | 8969168, 8969167, 8915032 | 8969168, 8969167, 8915032 |
| English | we got roaches now, theyre all over the kitchen counter at night. so gross | no match | no match | 14539020, 8912535, 8920783, 8920010 |
| Haitian Creole | Fenèt ki nan chanm nan toujou pa kanpe. Lè mwen leve pati anwo a, li glise desann poukont li | 19251005 | 19251005 | no match |
| Haitian Creole | Ravèt anvayi kay la, mwen wè yo menm lajounen kounye a | no match | no match | no match |
| English | every time it rains water still comes thru the ceiling in the room at the north end of our apt. roof never got fixed i guess | 19260180 | 19260184, 19260180 | 19260184, 19260180 |
| English | no hot water for 3 days now, the tap just stays cold no matter how long i run it | no match | no match | 19438877, 19438842 |
| Spanish | El aparatito del humo está puesto pero no sirve, no suena ni cuando quemo algo. Sigue así | 19255098 | 19255098, 19048592 | no match |
| Spanish | La estufa no prende, ni una sola hornilla, no puedo cocinar nada | no match | no match | no match |
| English | the bathroom walls are still all broken up, like 3 of the walls have plaster crumbling and bare spots. no one came to patch them | 19224564 | 19224564 | 19257296, 19224564, 19335816 |
| English | pretty sure we have bed bugs. woke up covered in bites and found little black dots on the mattress | no match | no match | no match |
| Chinese (Simplified) | 我们自己家进门那个门锁还是坏的，锁不上，出门都不放心 | 19254627 | 19254627 | no match |
| Chinese (Simplified) | 燃气灶打不着火了，这两天只能叫外卖 | no match | no match | no match |
| Spanish | el techo del baño sigue todo feo, con pedazos caídos y la pintura levantada. no han venido a arreglarlo | 19329631 | 19329631 | no match |
| Spanish | se rompió el vidrio de una ventana y entra un frío tremendo | no match | no match | no match |
| English | that bathroom ceiling is still messed up, chunks of plaster coming down and they never patched or painted it | 19232661 | 19232661 | 19232661 |
| English | the buzzer is dead, people ring downstairs and i hear nothing and cant let them in | no match | no match | no match |
| Russian | Потолок в комнате (не в ванной) так и остался побитый, штукатурка отваливается кусками. Никто не приходил | 19273547 | 19273547 | no match |
| Russian | И ещё в окне треснуло стекло, оттуда жутко дует | no match | no match | no match |
| Bengali | ধোঁয়ার অ্যালার্মটা এখনো কাজ করে না, টেস্ট বাটন চাপলেও কোনো আওয়াজ হয় না | 19305126 | 19305126 | no match |
| Bengali | বাসায় তেলাপোকার উৎপাত শুরু হয়েছে, আলমারি খুললেই দৌড়ায় | no match | no match | no match |
| English | the light on the kitchen ceiling is still hanging loose, wobbles when the neighbors walk. scared its gonna drop on someone | 19221498 | 19221498 | 19221498 |
| English | we havent had hot water since tuesday, boiling kettles just to wash up | no match | no match | 19221506, 19221502 |
| Haitian Creole | Penti sou pòt twalèt la toujou ap dekale, yo pa janm vin pentire l | 19160282 | 19160282 | no match |
| Haitian Creole | Gen sourit nan kay la, yo manje yon sak diri mwen te genyen | no match | no match | no match |
| English | bathroom paint is still peeling off the walls and the ceiling. they never repainted it like they said | 19302597 | 19302597 | 19302597 |
| English | heat hasnt come on in days, its freezing in here, we're sleeping in coats | no match | no match | no match |
| Spanish | Siguen las cucarachas en la casa, ya no sé qué hacer, hasta en los platos limpios aparecen | 19285434 | 19285434 | no match |
| Spanish | Y la llave del fregadero no para de gotear, toda la noche tic tic tic | no match | no match | no match |
| English | roaches are still in our apartment, not just out by the trash room. found two in the cereal cabinet this morning | 19320386 | 19212092, 19320386 | 19212092, 19212093, 19320386, 19320382 and 1 more |
| English | also the toilet wont stop running, you can hear the water going all night | no match | no match | 19212090, 19320385 |
| Chinese (Simplified) | 卫生间天花板那块还是烂的，皮都掉下来了，洗澡时老担心砸到头 | 19201934 | 19201934 | no match |
| Chinese (Simplified) | 家里有蟑螂了，晚上进厨房一开灯到处跑 | no match | no match | no match |
| Spanish | mira, el techo del baño sigue roto, se le está cayendo el yeso y nadie lo ha arreglado | 19304937 | 19304937 | no match |
| Spanish | hay ratones, anoche vi uno pasar por la sala y dejaron caquitas en la cocina | no match | no match | no match |
| English | the wall tiles in one of the bathrooms are still cracked and broken. the actual tiles, not just the caulk | 19328629 | 19328629 | 19328629, 19328628, 19499434 |
| English | the glass in one of our windows is cracked clean across, cold air coming right in | no match | no match | no match |
| Russian | Унитаз в ванной всё так же не смывает нормально, приходится из ведра заливать | 19083343 | 19083343 | no match |
| Russian | Плита не зажигается, ни одна конфорка, готовить не на чем | no match | no match | no match |
| Bengali | রান্নাঘরের সিঙ্কের কল থেকে এখনো পানি পড়ছে, বন্ধ করলেও থামে না | 19338815 | 19365705, 19338815 | no match |
| Bengali | শোবার ঘরের প্লাগ পয়েন্টে কারেন্ট আসে না, ফোনও চার্জ দিতে পারছি না | no match | no match | no match |
| English | they never painted. every wall and ceiling in the whole apartment still needs it, all of it looks awful | 19307580 | 19307580, 19307574 | 19307580, 19307574 |
| English | saw a mouse in the kitchen again, theyre chewing through the bread bags now | no match | no match | 19307570, 19307569, 19307568, 18970138 and 1 more |
| Haitian Creole | Bag wonn metal ki bò tiyo chofaj la, anwo nan plafon twalèt la, toujou lach. Li pa kenbe ditou | 19236818 | 19236818 | 19241862, 19241851, 19236816, 19236809 and 1 more |
| Haitian Creole | Asansè a pa mache ankò, mwen oblije monte tout eskalye yo ak komisyon yo | no match | no match | no match |
