// ===================================================================
// Teil V3: „SUNNY Chat“ im Handy – eine simulierte KI (keine echte, kein Internet, keine Kosten).
// Sie erkennt die Frage an Stichwörtern und antwortet aus dem echten Spielstand: laufende Aufgabe mit allen
// Schritten, was als Nächstes offen ist, Aufgaben und Nebenjobs (wo, wer, Belohnung, Route), Sonnenmünzen,
// Geldbündel, Geld, Kraft, Uhrzeit, Standort und die Hilfe-Themen. Antworten erscheinen Wort für Wort.
// ===================================================================
const ASK = { log: [], busy: false, n: 0 };
const akNorm = t => String(t).toLowerCase().replace(/ä|ae/g, 'a').replace(/ö|oe/g, 'o').replace(/ü|ue/g, 'u').replace(/ß/g, 'ss');
const AK_STOP = new Set(('wie was wo wer wann warum wieso weshalb welche welcher welches ich du er sie es wir ihr der die das den dem des ein eine einen einem einer und oder ist sind bin bist war kann kannst konnen man mit auf aus zu zum zur im in an am mir mich dir dich bitte noch mal denn doch ja nein nicht kein keine gibt hab habe hast hat soll sollte muss musst mache machen tun tut komme kommt geht gehen finde finden sich sein seine mein meine dein deine schon auch nur sehr gerade jetzt hier dort da dann von vom fur uber unter vor nach bei bis als wenn dass'
  + ' the a an how what where who when why which do does did can could i you he she it we they to of is are am my me your please get got find there here this that with for from on at in into about just now some any').split(' '));
// gleiche Bedeutung → ein Wort, das in den Hilfe-Themen vorkommt
const AK_SYN = { roller: 'scooter', tretroller: 'scooter', escooter: 'scooter', auto: 'car', autos: 'car', wagen: 'car', cars: 'car', fahrzeug: 'car',
  klamotten: 'kleiderschrank', kleidung: 'kleiderschrank', outfit: 'kleiderschrank', outfits: 'kleiderschrank', anziehen: 'kleiderschrank', schuhe: 'kleiderschrank', frisur: 'kleiderschrank', haare: 'kleiderschrank', wardrobe: 'kleiderschrank', clothes: 'kleiderschrank',
  kohle: 'geld', dollar: 'geld', money: 'geld', verdienen: 'geld', earn: 'geld', reich: 'geld',
  arbeit: 'jobs', auftrag: 'jobs', auftrage: 'jobs', job: 'jobs', laptop: 'jobs', computer: 'jobs', rechner: 'jobs',
  wohnung: 'zuhause', apartment: 'zuhause', home: 'zuhause', haus: 'zuhause', penthouse: 'immobilien', villa: 'immobilien', buro: 'immobilien', office: 'immobilien',
  schlafen: 'schlaf', bett: 'schlaf', sleep: 'schlaf', essen: 'kraft', hunger: 'kraft', snack: 'kraft', duschen: 'dusche', shower: 'dusche',
  karte: 'map', navigation: 'navi', route: 'navi', freunde: 'multiplayer', mehrspieler: 'multiplayer', lan: 'multiplayer', koop: 'multiplayer', coop: 'multiplayer',
  ruckelt: 'grafik', ruckeln: 'grafik', langsam: 'grafik', fps: 'grafik', lag: 'grafik', graphics: 'grafik', speichern: 'speichern', save: 'speichern', saved: 'speichern',
  portale: 'portal', portals: 'portal', launcher: 'launcher', springen: 'bewegen', laufen: 'bewegen', sprinten: 'bewegen', ducken: 'bewegen', steuerung: 'bewegen', tasten: 'bewegen', controls: 'bewegen',
  handy: 'phone', telefon: 'phone', apps: 'phone', uber: 'under', taxi: 'under', fahrdienst: 'under', fahrer: 'under', tal: 'valley', testzentrum: 'sungate', testcenter: 'sungate', testkammer: 'sungate', testkammern: 'sungate', kammer: 'sungate', kammern: 'sungate', chamber: 'sungate', chambers: 'sungate', sudtor: 'sungate', tor: 'sungate', gate: 'sungate', undercover: 'undercover', hanne: 'undercover', krabbe: 'undercover', crabby: 'undercover', schmuggler: 'undercover', smuggler: 'undercover', paket: 'undercover', parcel: 'undercover', lasershow: 'laser', discokugel: 'laser', mirror: 'laser', lio: 'laser', schuppen: 'ausgesperrt', schlussel: 'ausgesperrt', shed: 'locked', keys: 'locked', luca: 'ausgesperrt' };
const akTokens = t => akNorm(t).split(/[^a-z0-9$]+/).filter(w => w.length >= 3 && !AK_STOP.has(w)).map(w => AK_SYN[w] || w);
// Treffer zählen: Titelwort 4, Wortanfang/-teil im Titel 3, im Text 1
function akScore(qt, title, body) {
  const T = akTokens(title), B = akTokens(body), part = (a, b) => b.length >= 4 && a.length >= 4 && (a.includes(b) || b.includes(a));
  let s = 0;
  for (const w of qt) {
    if (T.includes(w)) s += 4;
    else if (T.some(x => part(x, w))) s += 3;
    else if (B.includes(w) || B.some(x => part(x, w))) s += 1;
  }
  return s;
}
const akP = s => `<p>${s}</p>`;
const akRoute = (pos, label) => pos ? { label: L('Route there', 'Route dorthin'), a: 'p', pos: pos.clone(), dest: label } : null;
const akQ = (label, q) => ({ label, a: 'q', q });
// ---------- Antworten ----------
function akNow() {
  const m = mission, st = missionSteps(m), cur = helpPlain(objHTML || '');
  let h = akP(L(`You are in <b>${esc(tx(m.title))}</b>${m.side ? ' (side job)' : ''}.`, `Du bist gerade in <b>${esc(tx(m.title))}</b>${m.side ? ' (Nebenaufgabe)' : ''}.`));
  if (cur) h += akP(`<b>${L('Right now:', 'Jetzt:')}</b> ${esc(cur)}`);
  if (m.time && mtimer > 0) h += akP(L(`You have ${fmtTime(mtimer)} left.`, `Dir bleiben noch ${fmtTime(mtimer)}.`));
  if (st.length > 1) h += akP(L('All steps of this mission:', 'Alle Schritte dieser Aufgabe:')) + `<ol>${st.map(t => `<li>${esc(t)}</li>`).join('')}</ol>`;
  h += akP(L(`Stuck? Hold <kbd>${esc(bindLabel('restart'))}</kbd> to restart at the last checkpoint.`, `Festgefahren? <kbd>${esc(bindLabel('restart'))}</kbd> halten startet am letzten Kontrollpunkt neu.`));
  return { html: h };
}
function akNextStory() { return SOLO.find(m => !state.done.includes(m.id) && missionAvailable(MISSIONS.indexOf(m))); }
function akNext() {
  let h = ''; const acts = [];
  if (mission) { h += akP(L(`First things first: you are in <b>${esc(tx(mission.title))}</b>. Ask me “help with this mission” if you are stuck.`, `Erst mal: Du bist gerade in <b>${esc(tx(mission.title))}</b>. Frag mich „Hilf mir bei der Aufgabe“, wenn du nicht weiterkommst.`)); acts.push(akQ(L('Help with this mission', 'Hilf mir bei der Aufgabe'), L('help with this mission', 'hilf mir bei der aufgabe'))); }
  const nx = akNextStory();
  if (nx && nx === mission) { /* läuft gerade – steht schon oben */ }
  else if (nx) {
    const i = MISSIONS.indexOf(nx), wh = missionWhere(nx);
    h += akP(L(`Next story mission: <b>${esc(tx(nx.title))}</b> – ${esc(tx(nx.sub))}${wh ? ` (${esc(wh)})` : ''}. Walk into the yellow marker <b>${esc(nx.label || String(i + 1))}</b>. Reward: ${fmt$(nx.reward || 0)}.`,
      `Nächste Hauptaufgabe: <b>${esc(tx(nx.title))}</b> – ${esc(tx(nx.sub))}${wh ? ` (${esc(wh)})` : ''}. Lauf in die gelbe Markierung <b>${esc(nx.label || String(i + 1))}</b>. Belohnung: ${fmt$(nx.reward || 0)}.`));
    const r = akRoute(missionPos(nx), tx(nx.title)); if (r) acts.push(r);
  } else h += akP(L('You have finished all story missions. Respect!', 'Du hast alle Hauptaufgaben geschafft. Respekt!'));
  const side = SIDE_MISSIONS.filter(m => !state.done.includes(m.id));
  if (side.length) h += akP(L(`${side.length} side job${side.length > 1 ? 's are' : ' is'} still open, for example:`, `Noch ${side.length} ${side.length > 1 ? 'Nebenaufgaben' : 'Nebenaufgabe'} offen, zum Beispiel:`))
    + `<ul>${side.slice(0, 3).map(m => `<li><b>${esc(tx(m.title))}</b> – ${esc(tx(SIDE_WHO[m.giver] || ''))}, ${esc(tx(SIDE_WHERE[m.giver] || ''))}</li>`).join('')}</ul>`;
  const nc = (state.coins || []).length;
  h += akP(L(`Collected: sun coins ${nc}/${COIN_GOAL}, cash bundles ${state.cash.length}/12.`, `Gesammelt: Sonnenmünzen ${nc}/${COIN_GOAL}, Geldbündel ${state.cash.length}/12.`));
  const coop = MISSIONS.filter(m => m.coop && !state.done.includes(m.id)).length;
  if (coop) h += akP(L(`${coop} co-op missions (pink markers) need a second player in your network.`, `${coop} Koop-Aufgaben (pinke Markierungen) brauchen einen zweiten Spieler im Netzwerk.`));
  if (nc < COIN_GOAL) acts.push(akQ(L('Where are the sun coins?', 'Wo sind die Sonnenmünzen?'), L('where are the sun coins', 'wo sind die sonnenmunzen')));
  return { html: h, acts };
}
function akMission(m) {
  const i = MISSIONS.indexOf(m), done = state.done.includes(m.id), wh = missionWhere(m), who = m.giver ? tx(SIDE_WHO[m.giver] || '') : '';
  let h = akP(`<b>${esc(tx(m.title))}</b> – ${esc(tx(m.sub || ['', '']))}${m.side ? L(' (side job)', ' (Nebenaufgabe)') : m.coop ? L(' (co-op)', ' (Koop)') : ''}`);
  const acts = [];
  if (mission === m) return akNow();
  if (done && !m.repeat) h += akP(L('You already did this one. ✓', 'Die hast du schon erledigt. ✓'));
  else if (!m.side && !m.coop && !missionAvailable(i)) {
    const nx = akNextStory();
    h += akP(L(`Not unlocked yet. Story missions come one after another${nx ? ` – next is <b>${esc(tx(nx.title))}</b>` : ''}.`, `Noch nicht freigeschaltet. Die Hauptaufgaben kommen nacheinander${nx ? ` – als Nächstes ist <b>${esc(tx(nx.title))}</b> dran` : ''}.`));
  } else {
    if (who || wh) h += akP(L(`${who ? `Talk to <b>${esc(who)}</b>` : 'Start'}${wh ? `: ${esc(wh)}` : ''}.`, `${who ? `Sprich <b>${esc(who)}</b> an` : 'Start'}${wh ? `: ${esc(wh)}` : ''}.`));
    else if (!m.side) h += akP(L(`Start at the ${m.coop ? 'pink' : 'yellow'} marker <b>${esc(m.label || String(i + 1))}</b>.`, `Start an der ${m.coop ? 'pinken' : 'gelben'} Markierung <b>${esc(m.label || String(i + 1))}</b>.`));
    if (m.reward) h += akP(L(`Reward: ${fmt$(m.reward)}.`, `Belohnung: ${fmt$(m.reward)}.`));
    if (m.coop) h += akP(L('You need a second player in your network for this one.', 'Dafür brauchst du einen zweiten Spieler im Netzwerk.'));
    const st = missionSteps(m);
    if (st.length) h += akP(L('How it goes:', 'So läuft sie ab:')) + `<ol>${st.slice(0, 8).map(t => `<li>${esc(t)}</li>`).join('')}</ol>`;
    const r = akRoute(missionPos(m), tx(m.title)); if (r) acts.push(r);
  }
  return { html: h, acts };
}
function akCoins() {
  const n = (state.coins || []).length, acts = [];
  let h = akP(L(`You have <b>${n} of ${COIN_GOAL}</b> sun coins.`, `Du hast <b>${n} von ${COIN_GOAL}</b> Sonnenmünzen.`));
  if (n < COIN_GOAL) {
    h += akP(L('They lie on rooftops. Up on Palmera Tower (east end of the beach) there are binoculars: looking through them shows you the coins.',
      'Sie liegen auf Dächern. Oben auf dem Palmera Tower (Ostende vom Strand) steht ein Fernglas: Wenn du durchschaust, zeigt es dir die Münzen.'));
    const sc = switches.find(s => Array.isArray(s.label) && /^Binoculars: look/.test(s.label[0]));
    const r = sc && akRoute(sc.pos, L('Binoculars', 'Fernglas')); if (r) acts.push(r);
  } else h += akP(L('All found – nicely done!', 'Alle gefunden – stark!'));
  return { html: h, acts };
}
function akCash() {
  const n = state.cash.length;
  return { html: akP(L(`You have found <b>${n} of 12</b> cash bundles.`, `Du hast <b>${n} von 12</b> Geldbündeln gefunden.`))
    + akP(n < 12 ? L('They are hidden around the city. The big map shows how many you have found.', 'Sie sind in der Stadt versteckt. Die große Karte zeigt, wie viele du schon gefunden hast.') : L('All of them – the city has no secrets left for you.', 'Alle – die Stadt hat keine Geheimnisse mehr vor dir.')) };
}
function akMoney() {
  return { html: akP(L(`You have <b>${fmt$(state.money || 0)}</b>.`, `Du hast <b>${fmt$(state.money || 0)}</b>.`)), acts: [akQ(L('How do I earn money?', 'Wie verdiene ich Geld?'), L('how do i earn money', 'wie verdiene ich geld'))] };
}
function akEarn() {
  const t = HELP_TOPICS().find(([k]) => k[0] === 'Money'), side = SIDE_MISSIONS.filter(m => !state.done.includes(m.id)).length, nx = akNextStory();
  let h = t ? akP(t[1]) : '';
  if (nx && nx !== mission) h += akP(L(`Quickest big money right now: the story mission <b>${esc(tx(nx.title))}</b> pays ${fmt$(nx.reward || 0)}.`, `Am schnellsten gibt es gerade viel bei der Hauptaufgabe <b>${esc(tx(nx.title))}</b>: ${fmt$(nx.reward || 0)}.`));
  if (side) h += akP(L(`${side} side jobs are still open.`, `${side} Nebenaufgaben sind noch offen.`));
  return { html: h, acts: [akQ(L('How do the jobs work?', 'Wie funktionieren die Jobs?'), L('job board', 'auftragsborse jobs'))] };
}
function akPower() {
  const p = Math.round(powerVal());
  return { html: akP(L(`Your power is at <b>${p} %</b>.`, `Deine Kraft liegt bei <b>${p} %</b>.`))
    + akP(L("Snacks from the fridge at home or Burger Bro's, the shower (penthouse, villa), swimming in the villa pool and sleeping (from 8 pm) fill it up.", "Auffüllen: Snacks aus dem Kühlschrank zu Hause oder bei Burger Bro's, Duschen (Penthouse, Villa), Schwimmen im Villa-Pool und Schlafen (ab 20 Uhr).")) };
}
function akWhere() {
  const b = player.body.pos;
  if (HOME.in) return { html: akP(L('You are at home.', 'Du bist zu Hause.')) };
  const s = streetAt(b.x, b.z, 1, 0);
  if (s) return { html: akP(L(`You are on <b>${esc(s)}</b>.`, `Du bist in der <b>${esc(s)}</b>.`)) };
  if (Math.abs(b.x) <= 147 && Math.abs(b.z) <= 147) {   // in der Stadt, aber nicht auf einer Straße: die nächsten beiden Straßen nennen
    const rx = ROADS.reduce((a, c) => Math.abs(c - b.x) < Math.abs(a - b.x) ? c : a), rz = ROADS.reduce((a, c) => Math.abs(c - b.z) < Math.abs(a - b.z) ? c : a);
    const ns = STREET_NS[ROADS.indexOf(rx)], ew = STREET_EW[ROADS.indexOf(rz)];
    if (ns && ew) return { html: akP(L(`You are not on a street right now. Nearest streets: <b>${esc(ns)}</b> and <b>${esc(ew)}</b>.`, `Du stehst gerade nicht auf einer Straße. Am nächsten sind <b>${esc(ns)}</b> und <b>${esc(ew)}</b>.`)) };
  }
  return { html: akP(L('There is no street here. Hold the map key for the big map.', 'Hier ist keine Straße. Die Kartentaste halten zeigt die große Karte.')) };
}
const AK_JOKES = [["Why do portals never get lost? They always know where the other one is.", 'Warum verlaufen sich Portale nie? Sie wissen immer, wo das andere ist.'],
  ["I asked Sungate Labs for a day off. They gave me a loop.", 'Ich hab Sungate Labs um einen freien Tag gebeten. Bekommen habe ich eine Endlosschleife.'],
  ['Sungate Labs says I may only tell good jokes. So this was the last one.', 'Sungate Labs sagt, ich darf nur gute Witze erzählen. Das war also der letzte.']];
function akAnswer(q) {
  const n = akNorm(q).trim(), qt = akTokens(q);
  if (!n) return null;
  if (/^(hi|hallo|hey|moin|servus|hello|yo|gruss|guten (morgen|tag|abend))\b/.test(n) && qt.length <= 2)
    return { html: akP(L("Hi! I'm SUNNY. Ask me about your missions, places, money or the controls – I know your game.", 'Hi! Ich bin SUNNY. Frag mich zu deinen Aufgaben, Orten, Geld oder der Steuerung – ich kenne deinen Spielstand.')), acts: akStarters() };
  if (/\b(danke|thx|thanks|thank you|merci|super|cool|top)\b/.test(n) && qt.length <= 3) return { html: akP(tx(rr([['You are welcome! Shout if you need anything else.', 'Gern geschehen! Sag Bescheid, wenn du noch was brauchst.'], ['Any time. Sincerely. Not sarcastically.', 'Jederzeit. Ehrlich. Nicht sarkastisch.']]))) };
  if (/wer bist du|was bist du|who are you|what are you|bist du (eine |echt|wirklich)|are you (an |real)|echte ki|real ai/.test(n))
    return { html: akP(L("I'm SUNNY Chat, the assistant from your Sungate launcher – a <b>simulated</b> AI: I recognise your question by its keywords and answer from your save game and the game's help. No internet, no real AI behind it, no costs.", 'Ich bin SUNNY Chat, die Assistentin aus deinem Sungate-Launcher – eine <b>simulierte</b> KI: Ich erkenne deine Frage an Stichwörtern und antworte aus deinem Spielstand und der Spielhilfe. Kein Internet, keine echte KI dahinter, keine Kosten.')) };
  if (/witz|joke|lustig|funny/.test(n)) return { html: akP(esc(tx(rr(AK_JOKES)))) };
  if (/wie spat|uhrzeit|what time|time is it/.test(n)) return { html: akP(L(`It is ${esc($('clock').textContent)}.`, `Es ist ${esc($('clock').textContent)} Uhr.`)) };
  if (/wo bin ich|where am i/.test(n)) return akWhere();
  if (mission && (/hilf|help|wie geht|weiter|stuck|festgefahren|komme nicht|schaff|was (muss|soll) ich (jetzt|tun|machen)|what now|next step|aktuell|current|diese aufgabe|this mission/.test(n) || !qt.length)) return akNow();
  if (/als nachstes|what next|what should i|was (soll|kann) ich|was ist (noch )?offen|was fehlt|whats? left|to-?do|langweilig|bored|nichts zu tun|ubersicht|overview|fortschritt|progress/.test(n)) return akNext();
  if (/munz|coin/.test(n)) return akCoins();
  if (/geldbundel|bundle|cash/.test(n)) return akCash();
  if (/wie ?viel geld|how much money|kontostand|balance|mein geld|my money/.test(n)) return akMoney();
  if (/verdien|earn|make money|geld (bekomm|mach|krieg)|reich werden|get rich/.test(n)) return akEarn();
  if (/\b(kraft|power|energie|energy|mude|tired|hunger|hungrig)\b/.test(n)) return akPower();
  // Aufgaben und Hilfe-Themen nach Stichwörtern
  let bm = null, bs = 0;
  for (const m of MISSIONS) {
    if (m.hidden) continue;
    const s = akScore(qt, `${m.title[0]} ${m.title[1]} ${tx(SIDE_WHO[m.giver] || '')}`, `${tx(m.sub || ['', ''])} ${tx(SIDE_WHERE[m.giver] || '')} ${missionSteps(m).join(' ')}`);
    if (s > bs) { bs = s; bm = m; }
  }
  const T = HELP_TOPICS().map(([t, b]) => [t, b, akScore(qt, `${t[0]} ${t[1]}`, helpPlain(b))]).sort((a, b) => b[2] - a[2]);
  const bt = T[0];
  if (bm && bs >= 4 && bs >= (bt ? bt[2] : 0)) return akMission(bm);
  if (bt && bt[2] >= 3) {
    const acts = []; if (T[1] && T[1][2] >= 3) acts.push(akQ(tx(T[1][0]), tx(T[1][0])));
    if (bm && bs >= 3) acts.push(akQ(tx(bm.title), tx(bm.title)));
    return { html: akP(`<b>${esc(tx(bt[0]))}</b>`) + akP(bt[1]), acts };
  }
  if (bm && bs >= 3) return akMission(bm);
  if (mission) return akNow();
  return { html: akP(L("I'm not sure about that one – I only know this game, and I'd rather not guess. Try asking about a mission, a place, money, power or the controls.", 'Da bin ich mir nicht sicher – ich kenne nur dieses Spiel und rate lieber nicht. Frag mich zu einer Aufgabe, einem Ort, Geld, Kraft oder der Steuerung.')), acts: akStarters() };
}
function akStarters() {
  const a = [];
  if (mission) a.push(akQ(L('Help with this mission', 'Hilf mir bei der Aufgabe'), L('help with this mission', 'hilf mir bei der aufgabe')));
  a.push(akQ(L('What should I do next?', 'Was soll ich als Nächstes machen?'), L('what should i do next', 'was soll ich als nachstes machen')));
  a.push(akQ(L('How do I earn money?', 'Wie verdiene ich Geld?'), L('how do i earn money', 'wie verdiene ich geld')));
  a.push(akQ(L('Where are the sun coins?', 'Wo sind die Sonnenmünzen?'), L('where are the sun coins', 'wo sind die sonnenmunzen')));
  a.push(akQ(L('How do portals work?', 'Wie funktionieren Portale?'), L('how do portals work', 'wie funktionieren portale')));
  return a.slice(0, 4);
}
// ---------- Ansicht ----------
function askView(el) {
  if (!ASK.log.length) ASK.log.push({ who: 'a', html: akP(L("Hi! I'm <b>SUNNY</b>, the assistant from your launcher. What do you want to know?", 'Hi! Ich bin <b>SUNNY</b>, die Assistentin aus deinem Launcher. Was möchtest du wissen?')), acts: akStarters() });
  el.innerHTML = `<div class="akHead"><i class="akAv"></i><div><b>SUNNY Chat</b><span>${esc(L('Simulated AI · offline · free', 'Simulierte KI · offline · kostenlos'))}</span></div></div><div class="akLog"></div>`
    + `<form class="akIn" autocomplete="off"><input id="akQ" type="text" maxlength="160" placeholder="${esc(L('Ask SUNNY …', 'Frag SUNNY …'))}"><button type="submit" aria-label="${esc(L('Send', 'Senden'))}">➤</button></form>`;
  const log = el.querySelector('.akLog');
  for (const m of ASK.log) log.appendChild(akBubble(m));
  log.scrollTop = log.scrollHeight;
  const inp = el.querySelector('#akQ'), f = el.querySelector('.akIn');
  inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') inp.blur(); };
  inp.onkeyup = e => e.stopPropagation();
  f.onsubmit = e => { e.preventDefault(); const q = inp.value.trim(); if (!q || ASK.busy) return; inp.value = ''; askSend(q); };
  setTimeout(() => { if (PHONE.view === 'ask') inp.focus(); }, 60);
}
function akBubble(m) {
  const d = document.createElement('div'); d.className = m.who === 'u' ? 'akU' : 'akA';
  if (m.who === 'u') d.textContent = m.text; else d.innerHTML = m.html;
  if (m.acts && m.acts.length) {
    const c = document.createElement('div'); c.className = 'akChips';
    m.acts.forEach((a, k) => { if (!a) return; const b = document.createElement('button'); b.className = 'chip'; b.textContent = a.label; b.dataset.ask = m.id + ':' + k; c.appendChild(b); });
    d.appendChild(c);
  }
  return d;
}
function askSend(q) {
  const el = $('phApp'), log = el.querySelector('.akLog'); if (!log) return;
  const um = { who: 'u', text: q, id: ++ASK.n }; ASK.log.push(um); log.appendChild(akBubble(um));
  const typing = document.createElement('div'); typing.className = 'akA akTy'; typing.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(typing); log.scrollTop = log.scrollHeight;
  ASK.busy = true; sfx.ui('click');
  let ans; try { ans = akAnswer(q); } catch (e) { console.warn('SUNNY Chat', e); ans = null; }
  if (!ans) ans = { html: akP(L('Oops, I lost my train of thought. Ask me again?', 'Huch, da hab ich den Faden verloren. Fragst du nochmal?')) };
  const am = { who: 'a', html: ans.html, acts: (ans.acts || []).filter(Boolean), id: ++ASK.n };
  setTimeout(() => {
    typing.remove(); ASK.log.push(am); while (ASK.log.length > 40) ASK.log.shift();
    if (!log.isConnected) { ASK.busy = false; return; }
    const b = akBubble(am), chips = b.querySelector('.akChips'); if (chips) chips.style.display = 'none';
    log.appendChild(b);
    // Wort für Wort einblenden: Textknoten leeren und nacheinander wieder füllen
    const nodes = [], w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
    for (let t; (t = w.nextNode());) if (!chips || !chips.contains(t)) { nodes.push([t, t.textContent.split(/(\s+)/)]); t.textContent = ''; }
    let ni = 0, wi = 0;
    const step = () => {
      if (!b.isConnected) { ASK.busy = false; return; }
      for (let k = 0; k < 3 && ni < nodes.length; k++) { const [t, parts] = nodes[ni]; t.textContent += (parts[wi] || '') + (parts[wi + 1] || ''); wi += 2; if (wi >= parts.length) { ni++; wi = 0; } }
      log.scrollTop = log.scrollHeight;
      if (ni < nodes.length) setTimeout(step, 28); else { if (chips) chips.style.display = ''; log.scrollTop = log.scrollHeight; ASK.busy = false; }
    };
    step();
  }, 450 + Math.random() * 450);
}
function askClick(v) {
  const [id, k] = v.split(':').map(Number), m = ASK.log.find(x => x.id === id), a = m && m.acts && m.acts[k]; if (!a) return;
  if (a.a === 'q') { if (!ASK.busy) askSend(a.label); return; }
  if (a.a === 'p') { PHONE.dest = { pos: a.pos.clone(), label: a.dest }; phoneOpen('navi'); }
}
