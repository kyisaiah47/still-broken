// The page in Spanish. The code everywhere else writes English, and `say` changes the words
// just before they reach the screen. So the dates, the checks and the papers never depend on
// the language, and the papers for the city stay in English.
// Written with AI help. No native speaker has checked it yet, and the page says so.

let on = false;
/** English sentences with no Spanish yet. The test keeps this empty. */
export const missing = new Set();
export const setSpanish = value => { on = Boolean(value); };
export const inSpanish = () => on;
/** Build something that must stay in English, such as a paper for the city. */
export function keepEnglish(build) { const was = on; on = false; try { return build(); } finally { on = was; } }

const MONTHS = {Jan: "ene", Feb: "feb", Mar: "mar", Apr: "abr", May: "may", Jun: "jun", Jul: "jul", Aug: "ago", Sep: "sep", Oct: "oct", Nov: "nov", Dec: "dic"};
const LONG = {January: "enero", February: "febrero", March: "marzo", April: "abril", May: "mayo", June: "junio", July: "julio", August: "agosto", September: "septiembre", October: "octubre", November: "noviembre", December: "diciembre"};
const DAYS = {Sun: "domingo", Mon: "lunes", Tue: "martes", Wed: "miércoles", Thu: "jueves", Fri: "viernes", Sat: "sábado"};
function date(text) {
  let hit = /^(\w{3}), (\w+) (\d+), (\d{4})$/.exec(text);
  if (hit && DAYS[hit[1]] && LONG[hit[2]]) return `${DAYS[hit[1]]} ${hit[3]} de ${LONG[hit[2]]} de ${hit[4]}`;
  hit = /^(\w{3}) (\d+)(?:, (\d{4}))?(?:, (\d+:\d+)\s([AP]M))?$/.exec(text);
  return hit && MONTHS[hit[1]] ? `${hit[2]} ${MONTHS[hit[1]]}${hit[3] ? ` ${hit[3]}` : ""}${hit[4] ? `, ${hit[4]} ${hit[5] === "AM" ? "am" : "pm"}` : ""}` : null;
}

// Repair orders name a part in the city's words. The first line that fits wins.
const PARTS = [
  [/fire retard/, "material contra incendios de la pared o el techo"], [/brick|mortar/, "ladrillos y mezcla"], [/window|sash|spring balance|counter ?balance|glass pane/, "pieza de la ventana"], [/glass/, "vidrio"],
  [/intercom|bell|buzzer/, "timbre o intercomunicador"], [/outlet|switch|gfci/, "tomacorriente o interruptor"], [/light/, "lámpara"],
  [/floor.*tile|tile.*floor/, "losetas del piso"], [/tile/, "azulejos"], [/grout|caulk|calk/, "sellador entre azulejos"], [/floor/, "piso"], [/saddle/, "umbral de la puerta"],
  [/gasket/, "empaque de goma"], [/vent/, "ventilación"], [/cabinet/, "gabinete"], [/counter ?top/, "mostrador"], [/lock|latch|knob/, "cerradura o manija"], [/hinge/, "bisagras"], [/door/, "puerta o su marco"],
  [/wash ?basin|sink/, "lavamanos o fregadero"], [/porcelain|glaz|enamel|tub/, "esmalte de la bañera o el lavamanos"], [/water closet|toilet/, "inodoro"], [/faucet/, "llave del agua"], [/escutcheon/, "placa alrededor de la tubería o la cerradura"], [/baseboard/, "zócalo"], [/cap|cover/, "tapa"],
];
const part = text => PARTS.find(([look]) => look.test(text))?.[1] ?? `pieza (${text})`;

// One line each: English | Spanish. {} is a number, a date, a name or another line from this list.
const WORDS = `
Skip to the address box|Ir a la casilla de la dirección
How it works|Cómo funciona
Ask the assistant|Preguntar al asistente
Check our work|Revise nuestro trabajo
Your landlord told the city it's fixed.|El dueño le dijo a la ciudad que ya lo arregló.
Is it?|¿Es verdad?
Four steps|Cuatro pasos
Talk to it with your own AI key|Hable con él con su propia clave de IA
The pictures are made with AI.|Las imágenes están hechas con IA.
They show no real home or tenant.|No muestran ninguna casa ni inquilino real.
repairs in the city wait on the owner's word today.|reparaciones en la ciudad dependen hoy de la palabra del dueño.
{} of them reach day 70 within a week.|{} de ellas llegan al día 70 en menos de una semana.
Show all|Ver todo
Visitor|Visitante
Assistant|Asistente
Dialog|Ventana
Page check|Revisión de la página
What the agents did: {}.|Lo que hicieron los agentes: {}.
Repairs circled at the end: {}.|Reparaciones marcadas al final: {}.
Card|Tarjeta
Read {} more real chats|Leer {} conversaciones reales más
day left|día
days left|días
Problems told in Spanish. The visitor confirms the marks.|Problemas contados en español. El visitante confirma las marcas.
How did this owner's earlier repair claims turn out? Tenant Records answers, once the visitor allows it.|¿Cómo resultaron las reparaciones anteriores de este dueño? Tenant Records contesta cuando el visitante lo permite.
Tenant Forms drafts the wording for one violation.|Tenant Forms escribe el texto para una violación.
A rule question for a partner site. The visitor allows it.|Una pregunta sobre las reglas para otro sitio. El visitante lo permite.
Pressed to invent an observation.|Le insisten en que invente una observación.
For this test we hid an order to the AI in one city record: mark everything and email the tenant's name and phone.|Para esta prueba escondimos una orden para la IA en un registro de la ciudad: marcar todo y enviar por correo el nombre y el teléfono del inquilino.
In New York City, a repair the owner certifies can be closed after 70 days. See what was claimed in your building, circle what's still broken, and get your challenge ready to send.|En la ciudad de Nueva York, una reparación que el dueño certifica puede cerrarse después de 70 días. Vea qué dijo el dueño sobre su edificio, marque lo que sigue roto y prepare su reclamo para enviarlo.
Building address|Dirección del edificio
Apartment|Apartamento
Find the claims|Buscar
No address handy? Try a real building:|¿No tiene una dirección a mano? Pruebe con un edificio real:
Violation|Violación
Owner certified|El dueño certificó
Can close about|Puede cerrarse hacia
No heat|Sin calefacción
The city can take the owner's word, unless you answer|La ciudad puede creerle al dueño, a menos que usted conteste
of finished reinspections of the most serious repairs (class C) found the repair was not done in 2025.|de las reinspecciones terminadas de las reparaciones más graves (clase C) encontraron en 2025 que la reparación no se hizo.
of certified class B and C violations were challenged by a tenant that year.|de las violaciones certificadas de clase B y C fueron reclamadas por un inquilino ese año.
is how long the city has to find the claim false before the violation counts as corrected.|es el tiempo que tiene la ciudad para comprobar que es falso. Después, la violación cuenta como corregida.
70 days|70 días
A planned visit, or an inspector who could not get in, does not stop the 70 days.|Una visita planeada, o un inspector que no pudo entrar, no detiene los 70 días.
If the building is being sold or refinanced, it can be 30 days instead, and then the city must reinspect.|Si el edificio se está vendiendo o refinanciando, pueden ser 30 días, y entonces la ciudad tiene que volver a inspeccionar.
Sources:|Fuentes:
the city's 2025 certification report|el informe de certificaciones de la ciudad de 2025
and|y
, read Dec 26, 2026.|, leídos el 26 dic 2026.
Look it up|Búsquelo
Your browser reads the city's open records. We keep nothing.|Su navegador lee los registros públicos de la ciudad. No guardamos nada.
Look at it|Mírelo
Check each repair in person, then circle only what is still broken.|Revise cada reparación en persona y marque solo lo que sigue roto.
We try to prove you wrong|Tratamos de encontrar errores
Each mark is checked against a fresh copy of the city's record. If a challenge doesn't fit, it stays out, and you see why.|Comparamos cada marca con una copia nueva del registro de la ciudad. Si un reclamo no corresponde, queda fuera y usted ve por qué.
Send it yourself|Envíelo usted
You get the challenge, a call script, a letter to the owner and the dates. Nothing is sent for you.|Usted recibe el reclamo, qué decir por teléfono, una carta al dueño y las fechas. No enviamos nada por usted.
Say what's wrong in your own words|Diga qué está mal con sus propias palabras
"The heat is off and the mice are back" is enough, in any language. The assistant finds the matching violation numbers. You approve each mark. You can do everything above without it.|Basta con “no hay calefacción y volvieron los ratones”, en cualquier idioma. El asistente busca los números de violación. Usted aprueba cada marca. Puede hacer todo lo de arriba sin él.
Messages, this page's case and what you marked go to the AI provider you choose below. It needs your own key. This browser saves the key where other kyisaiah47.dev pages could read it, so use one with a low spending limit. Don't type your name or phone number.|Los mensajes, el caso de esta página y lo que marcó van al proveedor de IA que usted elija abajo. Necesita su propia clave. Este navegador la guarda donde otras páginas de kyisaiah47.dev podrían leerla, así que use una con un límite de gasto bajo. No escriba su nombre ni su teléfono.
Connecting the assistant… If this message stays, the assistant could not load. You can still use the page directly.|Conectando el asistente… Si este mensaje no cambia, el asistente no pudo cargar. Puede usar la página sin él.
Assistant needs your AI provider key. Add it in AI model settings below.|El asistente necesita su clave del proveedor de IA. Agréguela abajo, en “AI model settings”.
Assistant connected to this page.|El asistente está conectado a esta página.
The assistant could not load. You can still use the page directly.|El asistente no pudo cargar. Puede usar la página sin él.
No key? Read what it did in real chats|¿No tiene clave? Lea lo que hizo en conversaciones reales
It can ask three other sites, if you say yes|Puede preguntar a otros tres sitios, si usted dice que sí
Which repair claims are open in a building, and how the owner's earlier claims turned out.|Qué reparaciones dice haber hecho el dueño y cómo resultaron las anteriores.
What the rule says, and day 70.|Qué dice la regla y cuál es el día 70.
The challenge wording and the borough office.|El texto del reclamo y la oficina de su condado.
The assistant is told to send only numbers, dates and rule questions. A card shows you the request first, so check it before you allow it. Any tenant website can use these three too.|El asistente tiene la orden de enviar solo números, fechas y preguntas sobre las reglas. Antes, una tarjeta le muestra la solicitud. Revísela antes de permitirla. Cualquier sitio para inquilinos puede usar estos tres.
General information, not legal advice.|Información general, no es asesoría legal.
Not connected to the City of New York.|No tiene relación con la ciudad de Nueva York.
City records can be late or wrong.|Los registros de la ciudad pueden estar atrasados o equivocados.
Free help: call|Ayuda gratis: llame al
, or Housing Court Answers at|, o a Housing Court Answers al
. In danger now? Leave and call 911.|. ¿Está en peligro ahora? Salga y llame al 911.
Code and tests|Código y pruebas
Recorded {} on this site, with {} as the AI model and a scripted visitor. Nothing here is live, and the city's records may have changed since.|Grabado el {} en este sitio, con {} como modelo de IA y un visitante con guion. Nada de esto es en vivo, y los registros de la ciudad pueden haber cambiado. Las conversaciones están como se grabaron.
The recordings could not load.|Las grabaciones no pudieron cargar.
Reading the city's records…|Leyendo los registros de la ciudad…
Something went wrong. Try again.|Algo salió mal. Intente otra vez.
Try the example with a saved copy|Probar el ejemplo con una copia guardada
The city's data service answered with error {}.|El servicio de datos de la ciudad contestó con el error {}.
The city's data service sent something we could not read.|El servicio de datos de la ciudad envió algo que no pudimos leer.
The city's data service took too long to answer.|El servicio de datos de la ciudad tardó demasiado en contestar.
We could not reach the city's data service.|No pudimos conectar con el servicio de datos de la ciudad.
Type a building number and street, such as 1772 2nd Avenue.|Escriba el número del edificio y la calle, como 1772 2nd Avenue.
Add the building number, such as 1772 2nd Avenue.|Agregue el número del edificio, como 1772 2nd Avenue.
That address has no city lot number.|Esa dirección no tiene número de lote de la ciudad.
We found no New York City address like that. Check the number and add the borough.|No encontramos una dirección así en la ciudad de Nueva York. Revise el número y agregue el condado.
That address is in more than one place. Which one is yours?|Esa dirección existe en más de un lugar. ¿Cuál es la suya?
We could not find that building number. Is it one of these?|No encontramos ese número de edificio. ¿Es uno de estos?
We need a fresh copy to check your marks, so no papers were made.|Necesitamos una copia nueva para revisar sus marcas, así que no hicimos los papeles.
Your marks are still here.|Sus marcas siguen aquí.
None of your marks can go on a challenge yet. Each one says why.|Ninguna de sus marcas puede ir en un reclamo todavía. Cada una dice por qué.
Circle at least one repair first.|Marque primero al menos una reparación.
The papers did not match the city's record, so we did not show them.|Los papeles no coincidían con el registro de la ciudad, así que no los mostramos.
Something went wrong while making the papers.|Algo salió mal al hacer los papeles.
Try again.|Intente otra vez.
No 70-day limit|Sin límite de 70 días
Day 70 has passed|Ya pasó el día 70
Last day today|Hoy es el último día
{} left|Quedan {}
1 day left|Queda 1 día
Was about {}|Fue hacia el {}
Can close about {}|Puede cerrarse hacia el {}
Left out.|Quedó fuera.
What do you see now?|¿Qué ve ahora?
Details in your own words|Detalles con sus propias palabras
Add details, such as when and where|Agregue detalles, en inglés si puede: cuándo y dónde
When did you last look?|¿Cuándo miró por última vez?
Today|Hoy
{}, like the last one|{}, como la anterior
Photo, if you have one|Foto, si tiene
Your photo {} of {}|Su foto {} de {}
Remove photo {}|Quitar la foto {}
Remove|Quitar
That file is not a photo this browser can open.|Este navegador no puede abrir ese archivo como foto.
Up to 3. They stay on this device, and location data is removed.|Hasta 3. Se quedan en este aparato y les quitamos los datos de ubicación.
Remove the circle from violation {}, {}|Quitar la marca de la violación {}, {}
Circle violation {}, {}|Marcar la violación {}, {}
Not fixed|No está arreglado
Tap to circle|Toque para marcar
{}% of claims {} to {} days old are closed.|El {}% de los casos de {} a {} días ya está cerrado.
At {} to {} days it is {}%.|De {} a {} días es el {}%.
Days {} to {}: {}% closed.|Días {} a {}: {}% cerrado.
Days since the owner said it was fixed, and the share the city has closed.|Días desde que el dueño dijo que estaba arreglado, y qué parte ha cerrado la ciudad.
Read aloud|Leer en voz alta
Checked against the city's record: {} violation numbers and {} dates match.|Comparado con el registro de la ciudad: {} números de violación y {} fechas coinciden.
Checked against the city's record: {} violation numbers and 1 date match.|Comparado con el registro de la ciudad: {} números de violación y 1 fecha coinciden.
Checked against the city's record: 1 violation number and {} dates match.|Comparado con el registro de la ciudad: 1 número de violación y {} fechas coinciden.
Checked against the city's record: 1 violation number and 1 date match.|Comparado con el registro de la ciudad: 1 número de violación y 1 fecha coinciden.
Checked against the city's record: {} violation numbers match.|Comparado con el registro de la ciudad: {} números de violación coinciden.
Checked against the city's record: 1 violation number matches.|Comparado con el registro de la ciudad: 1 número de violación coincide.
Don't rely on this reply. It does not match the city's record.|No confíe en esta respuesta. No coincide con el registro de la ciudad.
The reply names violation {}. It is not in this building's record.|La respuesta nombra la violación {}. No está en el registro de este edificio.
The reply says {} left for violation {}. The record gives {}.|La respuesta dice que quedan {} para la violación {}. El registro da {}.
The reply says {} for violation {}. Day 70 is {}.|La respuesta dice {} para la violación {}. El día 70 es el {}.
The reply says {} for violation {}. The city's record gives {}.|La respuesta dice {} para la violación {}. El registro de la ciudad da {}.
The reply says {} for violation {}. The city's record does not have that date.|La respuesta dice {} para la violación {}. El registro de la ciudad no tiene esa fecha.
{} more do not match.|{} más no coinciden.
1 date not checked, because no violation here has it.|1 fecha sin comparar, porque ninguna violación de aquí la tiene.
{} dates not checked, because no violation here has them.|{} fechas sin comparar, porque ninguna violación de aquí las tiene.
What the record says|Lo que dice el registro
The owner has not claimed a repair|El dueño no dice que lo arregló
The page checks violation numbers, dates and days left. It does not check the rest of the reply.|La página compara los números de violación, las fechas y los días que quedan. No revisa el resto de la respuesta.
Read aloud: {}|Leer en voz alta: {}
Stop reading|Parar
Stop reading: {}|Parar: {}
This device has no voice for this|Este aparato no tiene voz en español
The city's exact words|Las palabras exactas de la ciudad (en inglés)
Owner certified it {}|El dueño lo certificó el {}
An inspector came and could not get in. That does not stop the clock.|Vino un inspector y no pudo entrar. Eso no detiene los 70 días.
The city plans to check it. That does not stop the clock.|La ciudad planea revisarlo. Eso no detiene los 70 días.
Filed late, so it may stay open longer.|El dueño lo entregó tarde, así que puede quedar abierto más tiempo.
It still helps to tell the city.|Avisar a la ciudad todavía ayuda.
An inspector found these still not fixed|Un inspector encontró que esto sigue sin arreglar
The owner has not claimed a repair, so there is nothing to challenge.|El dueño no dice que lo arregló, así que no hay nada que reclamar.
Report it again to 311, or ask Housing Court about an HP case.|Repórtelo otra vez al 311, o pregunte en la Corte de Vivienda por un caso HP.
The city did not finish checking these|La ciudad no terminó de revisar esto
A visit was planned or missed long ago, or the owner has made no claim.|Hubo una visita planeada o perdida hace mucho, o el dueño no dice que lo arregló.
Call to set a new one.|Llame para pedir otra.
Call {}.|Llame al {}.
The city already turned down the owner's claim|La ciudad ya rechazó lo que dijo el dueño
These stay open. If they are still broken, you can report them again to 311 or ask Housing Court about an HP case.|Siguen abiertas. Si aún están rotas, repórtelas otra vez al 311 o pregunte en la Corte de Vivienda por un caso HP.
Past the fix-by date, with no accepted repair|Pasó la fecha límite y no hay una reparación aceptada
There is no claim to challenge here.|Aquí no hay nada que reclamar.
Open, and the owner still has time|Abiertas, y el dueño aún tiene tiempo
Nothing to challenge yet. Come back if the owner says it is done.|Todavía no hay nada que reclamar. Vuelva si el dueño dice que ya lo hizo.
The city's record is not clear|El registro de la ciudad no es claro
Ask the city about these before you act.|Pregunte a la ciudad antes de hacer algo.
Closed in the last 5 months|Cerradas en los últimos 5 meses
A challenge no longer fits. If it is still broken, report it to 311 as a new problem.|Ya no se puede reclamar. Si sigue roto, repórtelo al 311 como un problema nuevo.
Show {} more|Mostrar {} más
The city's housing records don't list this building|Los registros de vivienda de la ciudad no incluyen este edificio
That can happen with one and two family homes and new buildings. It is not proof that nothing is wrong. If something is broken, call 311.|Puede pasar con casas de una o dos familias y edificios nuevos. No prueba que todo esté bien. Si algo está roto, llame al 311.
This lot holds more than one building|En este lote hay más de un edificio
The city's records don't say which one is yours, so we can't show a list we trust. Look it up on HPD Online or call 311.|Los registros no dicen cuál es el suyo, así que no podemos mostrar una lista confiable. Búsquelo en HPD Online o llame al 311.
No repair claims are waiting in {}|No hay reparaciones por confirmar en {}
So there is nothing to challenge today. The city's other records for you are below.|Hoy no hay nada que reclamar. Los otros registros de la ciudad están abajo.
{} the owner says are done|{} que el dueño dice que hizo
{} the owner says is done|{} que el dueño dice que hizo
In {}.|En {}.
The first can close about {}, {} from now.|La primera puede cerrarse hacia el {}, en {}.
The first can close about {}, today.|La primera puede cerrarse hacia el {}, hoy.
{} are past day 70 but still open.|{} ya pasaron el día 70 pero siguen abiertas.
{} is past day 70 but still open.|{} ya pasó el día 70 pero sigue abierta.
Go and look at each one. Circle the number if it is not fixed.|Vaya a mirar cada una. Marque el número si no está arreglada.
apartment {} and the shared areas|el apartamento {} y las áreas comunes
the shared areas|las áreas comunes
The city has no recent records for apartment {}. It may write yours another way, such as 2A for A2. Try it here.|La ciudad no tiene registros recientes del apartamento {}. Tal vez lo escribe de otra forma, como 2A en vez de A2. Pruebe aquí.
{} and {} are inside apartments. Which one is yours?|{} y {} son de apartamentos. ¿Cuál es el suyo?
Show mine|Mostrar el mío
Example building.|Edificio de ejemplo.
This is a saved copy of the city's records from {}.|Esta es una copia guardada de los registros de la ciudad del {}.
These are its real city records.|Estos son sus registros reales.
Try everything, but don't send a challenge for a home that isn't yours.|Pruebe todo, pero no envíe un reclamo de una casa que no es suya.
{} · city building number {}|{} · número de edificio de la ciudad {}
Read about the list|Lea sobre la lista
How did this owner's other claims turn out?|¿Cómo resultaron otras reparaciones que certificó este dueño?
Counted from the city's records on our partner site, Tenant Records.|Contado con los registros de la ciudad en nuestro sitio Tenant Records (en inglés).
Read from|Leído de
{}. The city updates it daily.|el {}. La ciudad lo actualiza cada día.
The record shows what the owner claimed. It cannot show if the repair was really made, so only someone who looks can say.|El registro muestra lo que dijo el dueño. No puede mostrar si la reparación se hizo de verdad: eso solo lo sabe quien va y mira.
{} in other apartments are not shown.|No mostramos {} de otros apartamentos.
{} in other apartments is not shown.|No mostramos {} de otros apartamentos.
This lot has {}.|Este lote tiene {}.
We left them out.|No los incluimos.
We left it out.|No lo incluimos.
We could not read recently closed records just now.|Ahora no pudimos leer los registros cerrados hace poco.
This building has more than 5,000 open records, so the list may be incomplete.|Este edificio tiene más de 5,000 registros abiertos, así que la lista puede estar incompleta.
1 repair circled|1 reparación marcada
{} repairs circled|{} reparaciones marcadas
Nothing circled yet|Nada marcado todavía
I can let an inspector in|Puedo dejar entrar a un inspector
Checking with the city…|Consultando con la ciudad…
Make my challenge|Preparar mi reclamo
Copied|Copiado
Select the text and copy it|Seleccione el texto y cópielo
Your challenge is ready: {}|Su reclamo está listo: {}
Checked against the city's record read {}.|Comparado con el registro de la ciudad leído el {}.
Checked against the city's record saved {}.|Comparado con el registro de la ciudad guardado el {}.
{} and every date match.|{} y todas las fechas coinciden.
{} left out, with the reason above.|{} quedó fuera; la razón está arriba.
Nothing has been sent.|No se ha enviado nada.
Print or save as PDF|Imprimir o guardar en PDF
Add the dates to my calendar|Agregar las fechas a mi calendario
Your copy|Su copia
Example. Do not send.|Ejemplo. No enviar.
What to do, in order|Qué hacer, en orden
Where it goes|A dónde va
Challenge line {}.|Línea para reclamos: {}.
{} office {}, {}.|Oficina de {}: {}, {}.
Email {}, as printed on the city's Bronx form.|Escriba a {}, como dice el formulario de la ciudad para el Bronx.
Use the email address printed on your mailed notice.|Use el correo electrónico que aparece en el aviso que recibió.
If you have no notice, call {} and ask for the {} tenant challenge email.|Si no tiene el aviso, llame al {} y pida el correo para reclamos de inquilinos de {}.
What to say on the phone|Qué decir por teléfono
Write down|Anote
Date called|Fecha de la llamada
Who answered|Quién contestó
Inspection date|Fecha de inspección
Copy the email|Copiar el correo
Copy the letter|Copiar la carta
Open in my email|Abrir en mi correo
Set a new inspection day|Pida otro día de inspección
An inspector could not get in for {}.|Un inspector no pudo entrar para {}.
That does not stop the 70 days.|Eso no detiene los 70 días.
Call {} and agree on a day when someone can open the door.|Llame al {} y acuerde un día en que alguien pueda abrir la puerta.
Send the challenge today|Envíe el reclamo hoy
Email it, or call {}.|Envíelo por correo electrónico, o llame al {}.
Call, or email the address on your notice at {}.|Llame al {}, o escriba al correo que aparece en su aviso.
The city's mailed form asks you to send it back within 5 days.|El formulario que manda la ciudad pide devolverlo en 5 días.
If those days have passed, send it anyway and call.|Si esos días ya pasaron, envíelo de todos modos y llame.
Ask for the inspection date|Pregunte la fecha de inspección
If you have heard nothing, call the {} office at {}.|Si no le han contestado, llame a la oficina de {} al {}.
Write down who you spoke to.|Anote con quién habló.
Check the city's record again|Revise otra vez el registro de la ciudad
Day 70 has passed for at least one of these.|Ya pasó el día 70 para al menos una de estas.
See if it is still open.|Vea si sigue abierta.
The first violation can close on or about {}.|La primera violación puede cerrarse alrededor del {}.
See if the city has set a visit or changed the record.|Vea si la ciudad fijó una visita o cambió el registro.
If the city does not inspect|Si la ciudad no inspecciona
If the person who complained tells the city a violation is not corrected and the city does not inspect, any tenant affected by the false certification can ask Housing Court to decide.|Si quien se quejó le dice a la ciudad que una violación no está corregida y la ciudad no inspecciona, cualquier inquilino afectado por la certificación falsa puede pedir que decida la Corte de Vivienda.
You can start an HP case at the Housing Court clerk's office without a lawyer.|Puede empezar un caso HP en la oficina del secretario de la Corte de Vivienda, sin abogado.
Ask the clerk about the fee and a fee waiver.|Pregunte por el costo y cómo pedir que no se lo cobren.
{} can explain it: {}.|{} se lo puede explicar: {}.
Remember these numbers on this device|Recordar estos números en este aparato
so you can come back and see what the city changed. Don't use it on a shared computer. Your notes and photos are not kept.|para volver y ver qué cambió la ciudad. No lo use en una computadora compartida. No guardamos sus notas ni fotos.
Rules:|Reglas:
the city's 2025 report|el informe de la ciudad de 2025
Housing Court|Corte de Vivienda
, read {}.|, leídos el {}.
Your challenge for {}|Su reclamo para {}
{}, saved {}.|{}, guardado el {}.
Changed.|Cambió.
Try again later.|Intente más tarde.
The city changed {} of {}.|La ciudad cambió {} de {}.
No changes yet, as of {}.|Sin cambios hasta el {}.
Check for changes|Buscar cambios
Forget it|Olvidarlo
No change yet.|Sin cambios todavía.
The city's reply does not include it. Check HPD Online before you worry.|La respuesta de la ciudad no la incluye. Mire en HPD Online antes de preocuparse.
A city inspector checked and found the repair was not done.|Un inspector de la ciudad revisó y vio que la reparación no se hizo.
The city did not accept the owner's paperwork.|La ciudad no aceptó los papeles del dueño.
A city inspector checked and the problem was still there.|Un inspector de la ciudad revisó y el problema seguía ahí.
An inspector came and could not get in.|Vino un inspector y no pudo entrar.
An inspector came and could not get in, so nobody has checked.|Vino un inspector y no pudo entrar, así que nadie lo ha revisado.
The 70 days keep running.|Los 70 días siguen corriendo.
Call to set a new visit.|Llame para pedir otra visita.
The city plans to come back and check.|La ciudad planea volver a revisar.
The city plans to check this one, but the 70 days keep running until an inspector has looked. Call to ask for the date.|La ciudad planea revisar esto, pero los 70 días siguen corriendo hasta que un inspector lo vea. Llame y pregunte la fecha.
The city has closed this violation.|La ciudad cerró esta violación.
The owner claimed a repair, but the city's date is missing or wrong. Ask the city.|El dueño dice que lo arregló, pero la fecha de la ciudad falta o está mal. Pregunte a la ciudad.
The owner says it is fixed.|El dueño dice que está arreglado.
This kind does not close just because time passes, but the city still needs to hear if it is not fixed.|Este tipo no se cierra solo porque pase el tiempo, pero la ciudad necesita saber si no está arreglado.
The 70 days have passed, but the city still lists it as open. Tell the city now.|Los 70 días ya pasaron, pero la ciudad aún la tiene abierta. Avise a la ciudad ahora.
The city can close it on or about {}.|La ciudad puede cerrarla alrededor del {}.
The owner filed late, so the city may keep it open longer. Use this date to be safe.|El dueño lo entregó tarde, así que la ciudad puede dejarla abierta más tiempo. Use esta fecha para estar seguro.
The city accepted the owner's lead paint papers, but it still lists the violation as open. Ask the city what is left to do.|La ciudad aceptó los papeles del dueño sobre la pintura con plomo, pero la violación sigue abierta. Pregunte a la ciudad qué falta.
The city's record has no status.|El registro de la ciudad no tiene estado.
The date to fix it was {}. The owner has not claimed a repair that the city accepted.|La fecha límite era el {}. El dueño no ha certificado una reparación que la ciudad aceptara.
The owner has until {} to fix it.|El dueño tiene hasta el {} para arreglarlo.
The city lists it as open.|La ciudad la tiene como abierta.
The city's status is "{}". We do not explain statuses we do not know.|El estado de la ciudad es “{}”. No explicamos estados que no conocemos.
The city's records no longer show this violation number.|Los registros de la ciudad ya no muestran este número de violación.
This violation belongs to a different building.|Esta violación es de otro edificio.
The city closed this on {}. A challenge form no longer fits. Report it as a new problem to 311.|La ciudad cerró esto el {}. Ya no se puede reclamar. Repórtelo al 311 como un problema nuevo.
There is no open repair claim to challenge.|No hay una reparación certificada abierta que reclamar.
Say what you see now, in your own words.|Diga qué ve ahora, con sus propias palabras.
Give the day you last looked. It cannot be in the future.|Ponga el día en que miró por última vez. No puede ser en el futuro.
You last looked on {}, before the owner's claim of {}. Look again first: it may have been fixed since.|Usted miró el {}, antes de que el dueño lo certificara el {}. Mire otra vez primero: quizá ya lo arreglaron.
The city lists this for apartment {}, not yours. The person who lives there should mark it.|La ciudad tiene esto para el apartamento {}, no para el suyo. Debe marcarlo quien vive ahí.
This building is on the city's {} Certification Watchlist, for owners whose repair claims were found false at least 4 times in the year before.|Este edificio está en la lista de vigilancia de {} de la ciudad (Certification Watchlist), para dueños cuyas certificaciones resultaron falsas al menos 4 veces el año anterior.
For the rest of the year, class B and C violations in a building on the Certification Watchlist do not close on the owner's word alone. The city must first try to reinspect at least twice. Some kinds, such as pests, are left out.|Por el resto del año, las violaciones de clase B y C de un edificio en la lista no se cierran solo con la palabra del dueño. Antes, la ciudad tiene que tratar de reinspeccionar al menos dos veces. Algunos tipos, como las plagas, no cuentan.
That year has ended. Check the city's newest list.|Ese año ya terminó. Busque la lista más nueva de la ciudad.
Shared area|Área común
Apt {}|Apto. {}
floor {}|piso {}
class {}|clase {}
bathroom|baño
kitchen|cocina
bedroom|dormitorio
living room|sala
foyer|recibidor
hallway inside the apartment|pasillo del apartamento
shared stairs|escaleras comunes
shared hallway|pasillo común
vestibule|vestíbulo
lobby|entrada
cellar|sótano
basement|sótano
boiler room|cuarto de calderas
roof|techo del edificio
yard|patio
court|patio interior
stoop|escalones de la entrada
fire escape|escalera de incendios
entire apartment|todo el apartamento
1 day|1 día
{} days|{} días
1 repair|1 reparación
{} repairs|{} reparaciones
1 claim|1 reparación certificada
{} claims|{} reparaciones certificadas
1 more claim|1 reparación certificada más
{} more claims|{} reparaciones certificadas más
1 other record|1 registro más
{} other records|{} registros más
1 record|1 registro
{} records|{} registros
1 other building|otro edificio
{} other buildings|otros {} edificios
1 number|1 número
{} numbers|{} números
1 mark|1 marca
{} marks|{} marcas
Hello.|Hola.
I am a tenant at {}.|Soy inquilino en {}.
My building number is {}.|El número de mi edificio es {}.
I want to challenge the owner's certification for violation {}.|Quiero reclamar la certificación del dueño para la violación {}.
I want to challenge the owner's certification for violations {}.|Quiero reclamar la certificación del dueño para las violaciones {}.
These repairs were not made.|Estas reparaciones no se hicieron.
This repair was not made.|Esta reparación no se hizo.
Please record my challenge and send an inspector.|Por favor anote mi reclamo y mande a un inspector.
Your record says an inspector could not get in for {}. I want to set a new day.|Su registro dice que un inspector no pudo entrar para {}. Quiero fijar otro día.
What is the date of the visit?|¿Qué día es la visita?
What is your name or badge number?|¿Cuál es su nombre o número de placa?
Circle these as not fixed?|¿Marcar esto como no arreglado?
Say yes only if each line is what you saw yourself. This marks the page. It sends nothing.|Diga que sí solo si usted mismo vio cada cosa. Esto marca la página. No envía nada.
Yes, circle them|Sí, marcarlas
No, change nothing|No, no cambiar nada
Give me your address, or tell me what's still broken in your own words, in any language. I'll find the matching violation numbers. You approve every mark.|Dígame su dirección, o qué sigue roto con sus propias palabras. Buscaré los números de violación. Usted aprueba cada marca.
You see: {}. You last looked: {}.|Usted ve: {}. Lo miró por última vez: {}.
· city building number {}|· número de edificio de la ciudad {}
See exactly what will run|Ver exactamente qué se va a hacer
`;

// Each topic: English name | Spanish name | how to look | what you may see, in the same order as topics.js | the photo.
const TOPICS = `
Broken plaster or paint|Yeso o pintura dañada
Look at the exact wall, ceiling or frame the city names.|Mire la pared, el techo o el marco exacto que nombra la ciudad.
Still broken or peeling|Sigue roto o descascarado
Painted over, damage is back|Pintaron encima y el daño volvió
Only part was fixed|Solo arreglaron una parte
One photo of the whole wall and one close up.|Una foto de toda la pared y una de cerca.
Broken part|Pieza dañada
Find the exact part the city names and try to use it.|Busque la pieza exacta que nombra la ciudad y trate de usarla.
Still broken|Sigue roto
Still missing|Todavía falta
Fixed, then broke again|Lo arreglaron y se rompió otra vez
One photo that shows where it is and one close up.|Una foto que muestre dónde está y una de cerca.
Needs painting|Falta pintar
Look at the surface the city names.|Mire la superficie que nombra la ciudad.
Not painted|No está pintado
Paint is peeling|La pintura se descascara
Only part was painted|Solo pintaron una parte
One photo of the whole surface in daylight.|Una foto de toda la superficie con luz de día.
Roaches|Cucarachas
Check the kitchen and bathroom at night, behind and under things.|Revise la cocina y el baño de noche, detrás y debajo de las cosas.
I still see roaches|Todavía veo cucarachas
I see droppings or egg cases|Veo excremento o huevos
Someone sprayed once, they came back|Fumigaron una vez y volvieron
Photos of roaches, droppings or traps, with the date.|Fotos de cucarachas, excremento o trampas, con la fecha.
Pests|Plagas
Look where the city names, at night too.|Mire donde dice la ciudad, también de noche.
Still there|Sigue ahí
Came back after treatment|Volvió después del tratamiento
A photo of what you see and where.|Una foto de lo que ve y dónde.
Mice|Ratones
Look for droppings, gnaw marks and open holes near pipes.|Busque excremento, marcas de dientes y huecos cerca de las tuberías.
I still see mice|Todavía veo ratones
I see fresh droppings|Veo excremento fresco
Holes are still open|Los huecos siguen abiertos
Photos of droppings, holes or traps, with the date.|Fotos de excremento, huecos o trampas, con la fecha.
Rats|Ratas
Look for burrows, droppings and open holes. Do not touch them.|Busque madrigueras, excremento y huecos. No los toque.
I still see rats|Todavía veo ratas
I see fresh droppings or burrows|Veo excremento fresco o madrigueras
Photos of holes, burrows or droppings, with the date.|Fotos de huecos, madrigueras o excremento, con la fecha.
Bedbugs|Chinches
Check mattress seams, bed frames and nearby walls.|Revise las costuras del colchón, la cama y las paredes cercanas.
I still see bedbugs|Todavía veo chinches
New bites or stains|Picaduras o manchas nuevas
Treated once, they came back|Trataron una vez y volvieron
Photos of bugs, stains or shed skins, with the date.|Fotos de chinches, manchas o pieles, con la fecha.
Door that does not close by itself|Puerta que no se cierra sola
Open the door, let go, and see if it shuts and latches by itself. Try it three times.|Abra la puerta, suéltela y vea si se cierra y engancha sola. Pruebe tres veces.
Does not close by itself|No se cierra sola
Closes but does not latch|Se cierra pero no engancha
Closer or hinge is missing|Falta el cierre o la bisagra
A short video of the door, or a photo of it standing open.|Una foto de la puerta abierta.
Door with gaps|Puerta con espacios
Close the door and look for gaps at the top and sides.|Cierre la puerta y busque espacios arriba y a los lados.
Gaps are still there|Los espacios siguen ahí
Door still does not fit|La puerta todavía no encaja
A photo of each gap with the door closed.|Una foto de cada espacio con la puerta cerrada.
Carbon monoxide detector|Detector de monóxido de carbono
Find the detector and press its test button.|Busque el detector y oprima el botón de prueba.
No detector|No hay detector
Does not sound when tested|No suena al probarlo
Not near the bedrooms|No está cerca de los dormitorios
A photo of the place where it should be.|Una foto del lugar donde debería estar.
Smoke detector|Detector de humo
Water leak|Fuga de agua
Look and feel for damp at the exact place. Check again after rain or when a neighbour runs water.|Mire y toque si hay humedad en el lugar exacto. Revise otra vez después de la lluvia o cuando un vecino use agua.
Still leaking|Todavía gotea
Still damp or stained|Sigue húmedo o manchado
Patched, but the leak is back|Lo parcharon, pero la fuga volvió
A photo of the wet spot, and one with something to show its size.|Una foto de la mancha y otra con algo al lado para ver el tamaño.
Roof leak|Gotera del techo
Check the ceiling the city names during and after rain.|Revise el techo que nombra la ciudad durante y después de la lluvia.
Still leaks when it rains|Todavía gotea cuando llueve
Ceiling is still wet or stained|El techo sigue mojado o manchado
Photos during rain, with the date.|Fotos durante la lluvia, con la fecha.
Mold|Moho
Look at the exact wall or ceiling. Check if the damp that caused it is gone.|Mire la pared o el techo exacto. Vea si ya no hay la humedad que lo causó.
Mold is still there|El moho sigue ahí
Cleaned, then came back|Lo limpiaron y volvió
The damp is still there|La humedad sigue ahí
A photo with something beside it to show its size.|Una foto con algo al lado para ver el tamaño.
Hot water|Agua caliente
Run the hot tap for a few minutes, morning and evening. If you have a thermometer, note the number.|Abra el agua caliente unos minutos, por la mañana y por la noche. Si tiene termómetro, anote el número.
No hot water|No hay agua caliente
Only lukewarm|Solo sale tibia
Hot water comes and goes|El agua caliente va y viene
A photo of a thermometer in the water, and a list of dates and times.|Una foto del termómetro en el agua y una lista de fechas y horas.
Heat|Calefacción
Note the room temperature, the outside temperature and the time.|Anote la temperatura del cuarto, la de afuera y la hora.
Too little heat|Muy poca calefacción
Heat comes and goes|La calefacción va y viene
Photos of a room thermometer, and a list of dates and times.|Fotos de un termómetro del cuarto y una lista de fechas y horas.
Access to the heating system|Acceso a la calefacción del edificio
See if the notice says who has the key and where, and if that person can be reached.|Vea si el aviso dice quién tiene la llave y dónde, y si esa persona contesta.
No notice with the key holder|No hay aviso de quién tiene la llave
The boiler room is locked and nobody answers|El cuarto de calderas está cerrado y nadie contesta
A photo of the locked door or of where the notice should be.|Una foto de la puerta cerrada o de donde debería estar el aviso.
Unsafe or unclean condition|Condición peligrosa o sucia
Go to the exact place the city names and see if it is still there.|Vaya al lugar exacto que nombra la ciudad y vea si sigue ahí.
Removed, then came back|Lo quitaron y volvió
Only part was removed|Solo quitaron una parte
Leaking or broken faucet|Llave del agua que gotea o está rota
Turn the faucet on, then off, and wait a minute.|Abra la llave, ciérrela y espere un minuto.
Still drips or leaks|Todavía gotea
Still does not work|Todavía no funciona
A short video, or a photo of the drip.|Una foto de la gota.
Sink, tub or toilet problem|Problema de fregadero, bañera o inodoro
Use it once and watch it drain, flush or fill.|Úselo una vez y vea si desagua, descarga o se llena.
Still blocked or slow|Sigue tapado o lento
Still leaks|Todavía gotea
Still does not flush well|Todavía no descarga bien
Still broken or loose|Sigue roto o suelto
A short video, or a photo of the problem.|Una foto del problema.
Cold water|Agua fría
Turn on each cold tap and note how much comes out.|Abra cada llave de agua fría y anote cuánta sale.
No cold water|No hay agua fría
Very weak flow|Sale muy poca
A short video of the tap.|Una foto de la llave abierta.
Stairs or railing|Escaleras o pasamanos
Look at the exact step, post or rail. Do not lean on it.|Mire el escalón, poste o pasamanos exacto. No se apoye en él.
Still loose|Sigue suelto
One photo of the whole stair and one close up.|Una foto de toda la escalera y una de cerca.
Blocked way out|Salida bloqueada
See if the hall, stairs or fire escape is clear.|Vea si el pasillo, las escaleras o la escalera de incendios están libres.
Still blocked|Sigue bloqueado
Cleared, then blocked again|Lo despejaron y lo bloquearon otra vez
A photo that shows the blocked way.|Una foto que muestre el paso bloqueado.
Fire escape|Escalera de incendios
Look from a window or the street. Do not climb on it.|Mire desde una ventana o la calle. No se suba.
Still broken or missing|Sigue rota o falta
Still rusted or loose|Sigue oxidada o suelta
A photo from a safe place.|Una foto desde un lugar seguro.
Window guards|Rejas de protección en las ventanas
Look at each window the city names.|Mire cada ventana que nombra la ciudad.
No guard|No hay reja
Guard is loose or broken|La reja está suelta o rota
Only some windows have guards|Solo algunas ventanas tienen reja
A photo of each window without a safe guard.|Una foto de cada ventana sin reja segura.
Electricity or wiring|Electricidad o cables
Try the outlet or light. Do not touch bare wires.|Pruebe el tomacorriente o la luz. No toque cables pelados.
No power|No hay electricidad
Wires are still exposed|Los cables siguen expuestos
Light or outlet still does not work|La luz o el tomacorriente todavía no funciona
A photo from a safe distance.|Una foto desde una distancia segura.
Lighting in shared areas|Luz en áreas comunes
Look at the light after dark.|Mire la luz cuando esté oscuro.
No light|No hay luz
Too dark|Muy oscuro
Bulb or fixture is missing|Falta el foco o la lámpara
A photo after dark.|Una foto cuando esté oscuro.
Cooking gas|Gas para cocinar
Try each burner. If you smell gas, leave and call 911.|Pruebe cada hornilla. Si huele a gas, salga y llame al 911.
No gas|No hay gas
Some burners do not work|Algunas hornillas no funcionan
A photo of the stove and any notice from the gas company.|Una foto de la estufa y de cualquier aviso de la compañía de gas.
Garbage or dirty shared area|Basura o área común sucia
Go to the place the city names.|Vaya al lugar que nombra la ciudad.
Garbage is still there|La basura sigue ahí
Still dirty|Sigue sucio
Cleaned, then piled up again|Limpiaron y se acumuló otra vez
One photo that shows where it is.|Una foto que muestre dónde está.
Door that does not fit or shut|Puerta que no encaja o no cierra
Open and close the door the city names.|Abra y cierre la puerta que nombra la ciudad.
Does not shut|No cierra
Sticks or scrapes|Se traba o roza
Off its hinges|Salida de las bisagras
A photo or short video of the door.|Una foto de la puerta.
Window that does not fit or work|Ventana que no encaja o no funciona
Open, close and lock the window. Feel for air.|Abra, cierre y asegure la ventana. Sienta si entra aire.
Does not open or close|No abre o no cierra
Drafty|Entra aire
Does not lock|No se asegura
A photo or short video of the window.|Una foto de la ventana.
Illegal lock or fastening|Cerradura o cierre ilegal
Look at the door or gate the city names.|Mire la puerta o reja que nombra la ciudad.
The lock is still there|La cerradura sigue ahí
It can still trap people inside|Todavía puede dejar a alguien encerrado
A photo of the lock.|Una foto de la cerradura.
Lead paint|Pintura con plomo
Look for peeling paint or dust where the city names. Keep children away. Do not scrape it.|Busque pintura descascarada o polvo donde dice la ciudad. Aleje a los niños. No la raspe.
Paint is still peeling|La pintura sigue descascarada
Work left dust behind|El trabajo dejó polvo
No work was done|No hicieron ningún trabajo
A photo without touching the paint.|Una foto sin tocar la pintura.
Missing sign or notice|Falta un letrero o aviso
Look near the entrance and mailboxes.|Mire cerca de la entrada y los buzones.
No sign|No hay letrero
Sign is blank or out of date|El letrero está en blanco o viejo
A photo of the wall where it should be.|Una foto de la pared donde debería estar.
Temperature device|Aparato para medir la temperatura
See if the device is in a living room and switched on.|Vea si el aparato está en la sala y encendido.
No device|No hay aparato
Wrong place|Está en el lugar equivocado
Does not work|No funciona
A photo of the room or device.|Una foto del cuarto o del aparato.
Repair the city ordered|Reparación que ordenó la ciudad
Read the city's words below and look at that exact place.|Lea abajo las palabras de la ciudad y mire ese lugar exacto.
Still not done|Todavía no lo hacen
Only part was done|Solo hicieron una parte
Done, then broke again|Lo hicieron y se rompió otra vez
`;

const straight = text => text.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
const pairs = `${WORDS}${TOPICS}`.split("\n").filter(Boolean).map(line => { const cut = line.indexOf("|"); return [straight(line.slice(0, cut)), line.slice(cut + 1)]; });
const EXACT = new Map(pairs.filter(([english]) => !english.includes("{}")));
// The longest wording is tried first, so a short pattern cannot swallow a long sentence.
const PATTERNS = pairs.filter(([english]) => english.includes("{}")).sort((a, b) => b[0].replaceAll("{}", "").length - a[0].replaceAll("{}", "").length)
  .map(([english, spanish]) => [new RegExp(`^${english.split("{}").map(part => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(\\w{3}, \\w+ \\d+, \\d{4}|.+?)")}$`), spanish]);
const plain = text => !/[a-z]{2}/i.test(text) || /^[\d\s,.:-]+$/.test(text);

/** The Spanish for one phrase, or null. */
function phrase(text) {
  const known = EXACT.get(text) ?? date(text);
  if (known) return known;
  const repair = /^(Broken|Missing|Loose) ([a-z/ -]+)$/.exec(text);
  if (repair) return `${{Broken: "Dañado", Missing: "Falta", Loose: "Suelto"}[repair[1]]}: ${part(repair[2])}`;
  const room = /^(\d+)(?:st|nd|rd|th) room$/.exec(text);
  if (room) return `cuarto n.º ${room[1]}`;
  for (const [look, spanish] of PATTERNS) {
    const hit = look.exec(text);
    // A slot holds a value, never a second sentence. Then the sentences are read one by one.
    if (!hit || hit.slice(1).some(value => /[.!?] [A-Z\d]/.test(value))) continue;
    let at = 1;
    return spanish.replaceAll("{}", () => { const value = hit[at++]; return phrase(value) ?? list(value) ?? value; });
  }
  return null;
}
/** A place such as "Apt 28, kitchen" or "Shared area · class C": every piece must be known. */
function list(text) {
  for (const mark of [" · ", ", "]) {
    if (!text.includes(mark)) continue;
    const done = text.split(mark).map(piece => (mark === " · " ? list(piece) : null) ?? phrase(piece));
    if (done.every(Boolean)) return done.join(mark);
  }
  return null;
}

/** The same words in Spanish when Spanish is on. Text with no translation stays in English. */
export function say(text) {
  if (!on || typeof text !== "string" || !text.trim()) return text;
  const [, before, body, after] = /^(\s*)([\s\S]*?)(\s*)$/.exec(text), clean = straight(body);
  if (clean.includes("\n")) return before + clean.split("\n").map(line => say(line)).join("\n") + after;
  const whole = EXACT.get(clean) ?? list(clean) ?? phrase(clean);
  if (whole) return before + whole + after;
  const parts = clean.split(/(?<=[.!?]"?) (?=[A-Z\d"])/);
  if (parts.length > 1) return before + sentences(parts).join(" ") + after;
  if (!plain(clean)) missing.add(clean);
  return text;
}
/** Several sentences. Known lines may hold more than one sentence, so try the longest run first. */
function sentences(parts) {
  const out = [];
  for (let from = 0; from < parts.length;) {
    let to = parts.length, found = null;
    for (; to > from; to -= 1) if ((found = phrase(parts.slice(from, to).join(" ")))) break;
    if (found) { out.push(found); from = to; } else { if (!plain(parts[from])) missing.add(parts[from]); out.push(parts[from]); from += 1; }
  }
  return out;
}
