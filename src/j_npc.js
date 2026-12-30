// ===================================================================
// Teil J: Leute in der Stadt – Fußgänger, Gespräche, Reaktionen
// Passanten laufen um Häuserblocks, schauen dich an, reden mit dir (E),
// reagieren auf Portale, Rempler, Stunts und auf Winken/Jubeln.
// ===================================================================
const npcs = [];
// Liegestühle am Strand (Blick aufs Meer) und Picknickbänke im Park: [x, z, Blickrichtung]
const BEACH_CHAIRS = [[77.8, 156.8, Math.PI - 0.3], [84.8, 160.8, Math.PI + 0.3], [119.8, 156.8, Math.PI]];
const PICNIC_SEATS = [[-64.6, 59.5, -Math.PI / 2], [-61.4, 59.5, Math.PI / 2]];   // Park, westlich vom Weg (der Burger Bro's steht im Osten)
// Kinder: rennen auf dem Spielplatz und am Strand im Kreis (Fangen spielen), eins buddelt im Sand; Mama/Papa sitzt auf der Bank
const KID_SPOTS = [
  // Verstecken: drei Kinder, die nur während der Aufgabe "Verstecken" zu sehen sind
  ['Female_Child_02', 'Lotta', { x: -48.3, z: 73.6, yaw: -1.6, anim: 'crouch', home: -1.6, hid: true, hideK: 1 }],   // hinter dem Burger Bro's
  ['Male_Child_02', 'Paul', { x: -73.9, z: 71.4, yaw: 2.3, anim: 'crouch', home: 2.3, hid: true, hideK: 2 }],         // im Schilf am Teich
  ['Female_Child_01', 'Ella', { x: -77.3, z: 40.6, yaw: 0.8, anim: 'crouch', home: 0.8, hid: true, hideK: 3 }],       // Südwestecke des Parks
  ['Female_Child_01', 'Mia', { circle: { x: -45, z: 44.3, r: 2.4, w: 1.0, a: 0 } }],
  ['Male_Child_01', 'Ben', { circle: { x: -45, z: 44.3, r: 2.4, w: 1.0, a: 2.6 } }],
  ['Male_Child_02', 'Noah', { x: -47.6, z: 47.4, yaw: 0.6, anim: 'crouch', home: 0.6 }],
  ['Female_Child_02', 'Amira', { circle: { x: 116.5, z: 161.2, r: 2.2, w: -1.0, a: 1 } }],
  ['Male_Child_01', 'Leo', { circle: { x: 116.5, z: 161.2, r: 2.2, w: -1.0, a: 4.1 } }],
  ['Female_Child_01', 'Emma', { x: 121.6, z: 163.3, yaw: -2.2, anim: 'crouch', home: -2.2 }]   // an der Sandburg
];
const NPC_SPOTS = {
  rings: [...NPC_RINGS, ...NPC_EXTRA],   // Rundwege um Häuserblöcke, Abstand zur Blockmitte 20.4 m
  // feste Leute: [x, z, Blickrichtung, Animation, Modell?, Name?, Auftrag?]
  still: [[-8, 15.6, 0, 'sit'], [16.4, 8, -Math.PI / 2, 'sit'], [-9.3, 2.3, -2.222, 'talk'], [-8.25, 3.1, 0.919, 'listen'], [14.6, -4, 0.4, 'phone'], [-4.5, -9, 2.6, 'look'],
    [21.2, 57, -Math.PI / 2, 'wait'], [-35.6, -48, -Math.PI / 2, 'phone'], [-6.2, 34.9, -1.246, 'talk'], [-5.0, 34.5, 1.896, 'listen'],
    // Auftraggeber für Nebenaufgaben
    // (über die Stadt verteilt: Hafen, Park, Strand, vor dem Hotel)
    [10, 161.5, 0, 'phone', 'Male_Adult_08', 'Kenji', 'foto'],                       // Hafenpromenade
    [-52.5, 38.2, -2.27, 'wait', 'Male_Adult_14', 'DJ Ray', 'tapes'],                // Park, am Spielplatz
    [113, 149, Math.PI, 'idle', 'Male_Adult_11', 'Mo', 'run'],                       // Oststrand (Strandlauf)
    [13, -44.8, Math.PI, 'look', 'Female_Adult_13', ['Mrs. Weber', 'Frau Weber'], 'drone'],   // vor dem Hotel Palmera
    [-62.6, 64.2, -2.3, 'look', 'Gardener_Male_01', ['Mr. Huber', 'Herr Huber'], 'gnomes'],   // Park, Gärtner am Ententeich
    [124, 149.5, Math.PI, 'wait', 'Sports_Female_02', 'Jo', 'ice', { white: '#d81e1a' }],   // Rettungsschwimmerin: rotes Shirt statt Straßenkleidung                   // Strand, Rettungsschwimmerin
    // Leute am Strand auf Liegestühlen und beim Picknick im Park
    ...BEACH_CHAIRS.map(([x, z, yaw]) => [x, z, yaw, 'sit']), ...PICNIC_SEATS.map(([x, z, yaw]) => [x, z, yaw, 'sit']),
    [-37.8, 44.9, Math.PI / 2, 'sit', 'Female_Adult_06', 'Sabine', 'ball'],   // Mama auf der Bank am Spielplatz
    [-69, 74.0, 0, 'sit', 'Female_Adult_14', ['Granny Gerda', 'Oma Gerda'], 'ducks'],   // Bank am Ententeich
    [-60.5, 39.6, Math.PI, 'idle', 'Female_Adult_09', 'Kim', 'parkrun'],
    [136.2, 148.3, Math.PI, 'idle', 'Female_Adult_03', 'Nele', 'litter'],                 // Strand, Ost: Strandputz                  // Park, Südrand: Läuferin
    [-39.8, 51.8, 0.62, 'idle', 'Male_Child_01', 'Emil', 'hide', { kid: true }],         // Park, am Spielplatz: will Verstecken spielen
    // mehr Leben im Park: Plaudernde am Weg, Selfie, Blick auf den Teich
    [-72.5, 58.6, -1.3, 'talk'], [-71.3, 58.3, 1.9, 'listen'], [-50.5, 53.4, 2.4, 'phone'], [-60.2, 72.2, 1.1, 'look'], [-44.2, 57.9, 0.2, 'talk'], [-43.4, 58.9, 3.3, 'listen']]
};
const NPC_NAMES = { f: ['Jana', 'Mia', 'Sofia', 'Lea', 'Nina', 'Carla', 'Emma', 'Paula', 'Lina', 'Hanna'], m: ['Tom', 'Ben', 'Luca', 'Max', 'Jonas', 'Elias', 'Finn', 'Noah', 'Paul', 'Ali'] };
const rr = a => a[Math.floor(Math.random() * a.length)];
const byChar = (f, m) => heroGender(state.char) === 'm' ? m : f;
// Sprüche: [Englisch, Deutsch]; Funktionen, wenn es von der Spielfigur abhängt
const LINES = {
  hi: [['Hey!', 'Hey!'], ['Hello!', 'Hallo!'], ['Hi!', 'Hi!'], ['Hey there!', 'Na?'], ['Morning!', 'Moin!'], ['Howdy!', 'Servus!'], ['Hey, you!', 'Hey, du!']],
  intro: name => [`I'm ${name}.`, `Ich bin ${name}.`],
  small: [
    ['The sun never really sets here. I stopped wondering about it.', 'Die Sonne geht hier nie richtig unter. Ich hab aufgehört, mich zu wundern.'],
    ['Watch out for the seagulls at the harbor. They steal the fries right out of your hand.', 'Pass am Hafen auf die Möwen auf. Die klauen dir die Pommes aus der Hand.'],
    ['I listen to RIFT FM all day long. Press M and it plays in your ears too.', 'Ich hör den ganzen Tag RIFT FM. Bei dir im Ohr läuft das mit M.'],
    ['The Hotel Palmera has a penthouse on top. You can only get up there with tricks.', 'Das Hotel Palmera hat oben ein Penthouse. Da kommt man nur mit Tricks rauf.'],
    ['They have been working on that construction site for years. It will never be finished.', 'Auf der Baustelle arbeiten sie seit Jahren. Fertig wird da nie was.'],
    ['My buddy says there are pink gift boxes lying around somewhere in town. Weird, right?', 'Mein Kumpel sagt, irgendwo in der Stadt liegen pinke Geschenkkartons rum. Komisch, oder?'],
    ['Did you know the bright panels on the buildings are there just for these portals?', 'Wusstest du, dass die hellen Platten an den Häusern extra für diese Portale sind?'],
    ['They say the Bank of Palmera has lasers in its vault. Like in the movies.', 'Die Bank of Palmera soll Laser im Tresor haben. Wie im Film.'],
    ["I'm waiting for someone here. For an hour now. Typical.", 'Ich warte hier auf jemanden. Seit einer Stunde. Typisch.'],
    ["Lovely evening today. Actually, it's always a lovely evening here.", 'Schöner Abend heute. Hier ist eigentlich immer schöner Abend.'],
    ['By the pond in the park it gets really quiet in the evening.', 'Im Park am Teich ist es abends richtig schön ruhig.'],
    ['Have you ever taken a photo from the hotel roof? The view is insane.', 'Hast du schon mal ein Foto vom Hoteldach gemacht? Die Aussicht ist irre.']
  ],
  launcher: [['Is that thing dangerous? Looks like a hair dryer with ambitions.', 'Ist das Ding da gefährlich? Sieht aus wie ein Föhn mit Ambitionen.'], ['Cool gadget. Does it really make holes in the wall?', 'Cooles Gerät. Macht das wirklich Löcher in die Wand?'], ['Is that one of those portal launchers? My grandma would be scared.', 'Ist das so ein Portal-Launcher? Meine Oma hätte Angst.'],
    ['What on earth is that thing?', 'Was ist das denn für ein Ding?'], ['Is that a hair dryer? Can I borrow it?', 'Ist das ein Föhn? Kann ich mal?'], ['Does that thing make coffee too?', 'Macht das Ding auch Kaffee?'],
    ['Are you even allowed to carry that around here?', 'Darf man so was hier überhaupt mit sich rumtragen?'], ['Looks expensive. Is that from Sungate?', 'Sieht teuer aus. Ist das von Sungate?'],
    ["My brother-in-law has one of those. No, wait … he doesn't.", 'Mein Schwager hat auch so eins. Nee, Moment … doch nicht.'], ['You again with your glowing gadget!', 'Schon wieder du mit deinem Leuchtding!'],
    ['Could you put that thing away? It makes me nervous.', 'Kannst du das Teil mal wegstecken? Das macht mich nervös.'], ['Does it always glow like that? Even at night?', 'Leuchtet das immer so? Auch nachts?'],
    ['Is that art, or can it go in the bin?', 'Ist das Kunst oder kann das weg?'], ['Does that thing have Wi-Fi?', 'Hat das Ding WLAN?']],
  holstered: [['Oh, where is your glowing thing?', 'Nanu, wo ist denn dein Leuchtding?'], ['Much better without that gadget.', 'Ohne das Gerät siehst du viel entspannter aus.']],
  look: {
    feuer: ["Is something on fire? Oh, it's just your outfit.", 'Brennt es irgendwo? Ach so, nur dein Outfit.'], bau: ['Done for the day at the construction site?', 'Na, Feierabend auf der Baustelle?'], pilot: ['Captain! Where is the next flight going?', "Käpt'n! Wohin geht der nächste Flug?"],
    business: ['So fancy today? Big meeting?', 'So schick heute? Großes Meeting?'], sport: ['Jogging in this weather? Respect.', 'Joggen bei dem Wetter? Respekt.'],
    medizin: () => ['Oh, are you a doctor? My back hurts.', byChar('Oh, sind Sie Ärztin? Mir tut der Rücken weh.', 'Oh, sind Sie Arzt? Mir tut der Rücken weh.')],
    rettung: ['Oh, is somebody hurt? No? Phew.', 'Oh, ist jemand verletzt? Nein? Puh.'],
    party: ["So where's the party tonight?", 'Wo ist denn heute die Party?'], festival: ['Off to a festival? Take me with you!', 'Gehst du auf ein Festival? Nimm mich mit!'], retro: ['Nice jacket! Very retro.', 'Schicke Jacke! Total retro.'],
    service: () => byChar(['Is the kitchen still open?', 'Hat die Küche noch auf?'], ['Do you deliver pizza too?', 'Liefern Sie auch Pizza?'])
  },
  fame: {
    bank: () => ["You're the one from the vault! Don't worry, I won't tell anyone.", `Du bist doch ${byChar('die', 'der')} mit dem Tresor! Keine Sorge, ich sag nix.`],
    harbor: () => ['I saw you fly from the scaffold all the way onto the pier. Insane!', 'Ich hab gesehen, wie du vom Gerüst bis auf den Pier geflogen bist. Wahnsinn!'],
    site: () => ["Say, was that you at the construction site? They're still looking for the payroll.", 'Sag mal, warst du das auf der Baustelle? Die suchen immer noch die Lohnkasse.'],
    hotel: () => ["How did you get onto the hotel roof the other day? There aren't even any stairs.", 'Wie bist du neulich aufs Hoteldach gekommen? Da ist doch gar keine Treppe.']
  },
  portal: [['Whoa! What was that?!', 'Whoa! Was war das?!'], ["There's a hole in the wall!", 'Da ist ein Loch in der Wand!'], ['Wow, a portal!', 'Krass, ein Portal!'], ['Nobody at home is going to believe this.', 'Das glaubt mir zuhause keiner.'], ['Did you see that?!', 'Hast du das gesehen?!'], ['Wait a minute … how does that work?', 'Moment mal … wie geht das denn?']],
  appear: [['Where did YOU come from?!', 'Wo kommst DU denn her?!'], ['Whoa! You scared me!', 'Huch! Hast du mich erschreckt!'], ['You were just over there a second ago!', 'Eben warst du doch noch da drüben!'], ['I think I need a vacation.', 'Ich glaub, ich brauch Urlaub.']],
  fling: [['Amazing! Do that again!', 'Wahnsinn! Mach das nochmal!'], ['What a flight!', 'Was für ein Flug!'], ['Ten out of ten!', 'Zehn von zehn Punkten!'], ['Did you film that? Please tell me somebody filmed that!', 'Hast du das gefilmt? Bitte sag, dass das wer gefilmt hat!']],
  bump: [['Hey, watch it!', 'Hey, pass doch auf!'], ["Ouch! Look where you're going!", 'Aua! Guck mal, wo du hinläufst!'], ['Excuse me?!', 'Na hör mal!'], ['Are you kidding me?', "Geht's noch?"], ['Careful!', 'Vorsicht!']],
  block: [['Can I get past?', 'Darf ich mal vorbei?'], ['Excuse me …', 'Entschuldigung …'], ['Oops, sorry.', 'Huch, Verzeihung.']],
  // nette Flirtsprüche für die Spielerinnen (Komplimente mit Augenzwinkern, nichts Aufdringliches)
  flirt: [['Hey, nice outfit! Coffee sometime?', "Hey, schickes Outfit! Mal 'nen Kaffee?"], ['Wow. You just made my day.', 'Wow. Du hast mir gerade den Tag gerettet.'],
    ["Are you new in Palmera Bay? I'd remember you.", 'Bist du neu in Palmera Bay? An dich würd ich mich erinnern.'], ["Can I get your number? … No? Worth a try!", "Krieg ich deine Nummer? … Nein? Einen Versuch war's wert!"],
    ['Is it warm here, or is that the portal?', 'Ist das hier so warm, oder liegt das am Portal?'], ['You have a great smile, you know that?', 'Du hast ein tolles Lächeln, weißt du das?'],
    ['If you ever need a tour guide … I know every bench here.', "Falls du mal 'nen Stadtführer brauchst … ich kenn hier jede Bank."], ['Sorry, I forgot what I was going to say. You look great.', 'Sorry, hab vergessen, was ich sagen wollte. Du siehst toll aus.'],
    ["I'd ask you out, but you'd probably portal away.", 'Ich würd dich ja einladen, aber du verschwindest bestimmt durch ein Portal.'], ['Do you believe in love at first sight, or should I walk past again?', 'Glaubst du an Liebe auf den ersten Blick, oder soll ich nochmal vorbeilaufen?']],
  kid: [['Can you make a portal to the ice cream shop?', 'Kannst du ein Portal zur Eisdiele machen?'], ["You're it! … Oh, you're not playing?", 'Du bist dran! … Ach, du spielst gar nicht mit?'],
    ['My mom says portals are only for grown-ups.', 'Mama sagt, Portale sind nur was für Erwachsene.'], ['Did you see the dog? He can do tricks!', 'Hast du den Hund gesehen? Der kann Kunststücke!'],
    ["I'm building the biggest sandcastle in Palmera Bay!", 'Ich bau die größte Sandburg von ganz Palmera Bay!'], ['When I grow up I want a launcher too!', 'Wenn ich groß bin, will ich auch so einen Launcher!'],
    ['Catch me if you can!', 'Fang mich doch!'], ["Is that a real portal gun? Cool!", 'Ist das ein echter Portal-Launcher? Krass!']],
  flirtShoes: [['Those heels! And you can actually walk in them. Respect!', 'Diese Absätze! Und du kannst sogar darin laufen. Respekt!'], ['Nice boots! Very stylish.', 'Coole Stiefel! Echt stylisch.']],
  wave: [['Hello!', 'Hallo!'], ['Hi!', 'Hi!'], ['Hey you!', 'Na du!'], ['Hey!', 'Hey!'], ['Hiya!', 'Moin moin!'], ['Hi there!', 'Hallöchen!']],
  cheer: [['Woohoo!', 'Juhu!'], ['Yesss!', 'Jaaa!'], ['Woo!', 'Woo!'], ['Yeah!', 'Yeah!'], ['Awesome!', 'Super!']]
};
const resLine = v => typeof v === 'function' ? v() : v;
// Zeile(n) in die aktuelle Sprache: Text, [en, de] oder Liste aus solchen Teilen
const lineParts = line => typeof line === 'string' ? [line] : (Array.isArray(line) && typeof line[0] === 'string') ? [tx(line)] : line.map(x => typeof x === 'string' ? x : tx(resLine(x)));
const npcName = n => tx(n.name);
const gcd = (a, b) => b ? gcd(b, a % b) : a;
function pickNpcModel(i) {
  // Qualität „niedrig“: nur jede dritte Figur (weniger Texturen im Grafikspeicher)
  const all = [...PEOPLE.NPC.f, ...PEOPLE.NPC.m].filter((_, j) => settings.quality !== 'niedrig' || j % 3 === 0);
  // Schrittweite teilerfremd zur Anzahl, sonst kommen immer dieselben vier Figuren (7 bei 28 Modellen)
  let st = 11; while (gcd(st, all.length) !== 1) st++;
  return all[(i * st + 3) % all.length];
}
// Weg um einen Block: Punkt und Richtung bei Strecke s
function ringAt(cx, cz, s) {
  const R = 20.4, L = 8 * R; s = ((s % L) + L) % L;
  const side = Math.floor(s / (2 * R)), t = s - side * 2 * R - R;
  const P = [[cx + t, cz - R, 0], [cx + R, cz + t, Math.PI / 2], [cx - t, cz + R, Math.PI], [cx - R, cz - t, -Math.PI / 2]][side];
  return P;
}
// Blöcke mit freiem Gehweg rundum (dort laufen Passanten)
function TOUR_BLOCKS() { const m = new Map(); for (const [x, z] of NPC_SPOTS.rings) m.set(x + ',' + z, [x, z]); return [...m.values()]; }
const _tourSet = new Set();
const RING_R = 20.4, CORNER_S = { '-1,-1': 0, '1,-1': 2 * RING_R, '1,1': 4 * RING_R, '-1,1': 6 * RING_R };
const CORNER_OF = [[-1, -1], [1, -1], [1, 1], [-1, 1]];   // Ecke bei s = k · 2R
// Weg über die Straße von Ecke (sx, sz) des Blocks (cx, cz) zum Nachbarn in x- oder z-Richtung
function crossingPlan(cx, cz, sx, sz, alongX) {
  if (!_tourSet.size) for (const [x, z] of TOUR_BLOCKS()) _tourSet.add(x + ',' + z);
  const nx = alongX ? cx + sx * 56 : cx, nz = alongX ? cz : cz + sz * 56;
  if (!_tourSet.has(nx + ',' + nz)) return null;
  const R = RING_R, pts = alongX
    ? [[cx + sx * R, cz + sz * R], [cx + sx * 22.6, cz + sz * 21.7], [cx + sx * 33.4, cz + sz * 21.7], [cx + sx * (56 - R), cz + sz * R]]
    : [[cx + sx * R, cz + sz * R], [cx + sx * 21.7, cz + sz * 22.6], [cx + sx * 21.7, cz + sz * 33.4], [cx + sx * R, cz + sz * (56 - R)]];
  const i = ROADS.indexOf(alongX ? cx + sx * 28 : cx + sx * 28), j = ROADS.indexOf(alongX ? cz + sz * 28 : cz + sz * 28);
  const mid = [(pts[1][0] + pts[2][0]) / 2, (pts[1][1] + pts[2][1]) / 2];
  return { pts, k: 0, i, j, ax: alongX ? 'z' : 'x', mid, to: [nx, nz], corner: alongX ? [-sx, sz] : [sx, -sz], waitT: 0 };
}
// Darf man jetzt rüber? Ampel: Autos auf der Straße haben noch mindestens 7 s Rot. Sonst: kein Auto in der Nähe.
function pedMayCross(cr) {
  const T = sharedTime(), ctl = NODE_CTRL[NODE(cr.i, cr.j)];
  if (ctl === 'sig') return lightState(cr.ax, T, cr.i, cr.j) === 'r' && lightState(cr.ax, T + 7, cr.i, cr.j) === 'r';
  for (const c of traffic) { const d2 = (c.x - cr.mid[0]) ** 2 + (c.z - cr.mid[1]) ** 2; if (d2 < 16 * 16 && (c.v > 0.5 || d2 < 7 * 7)) return false; }
  return true;
}
let npcSeed = 1;
// helle, ungesättigte Kleidung (z. B. weißes Sportshirt) in eine Farbe umfärben – nur für diese eine Figur (eigene Materialien)
function recolorWhite(root, col) {
  const c = new Color(col); let big = null;
  root.traverse(m => { if (m.isMesh && m.material && m.material.map && (!big || m.geometry.attributes.position.count > big.geometry.attributes.position.count)) big = m; });   // nur der Körper (Kopf, Augen, Haare bleiben)
  [big].filter(Boolean).forEach(m => {
    m.material = m.material.clone();
    m.material.onBeforeCompile = sh => {
      sh.uniforms.uWhite = { value: c };
      sh.fragmentShader = 'uniform vec3 uWhite;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 cc = diffuseColor.rgb; float mx = max(cc.r, max(cc.g, cc.b)), mn = min(cc.r, min(cc.g, cc.b)), l = dot(cc, vec3(0.299, 0.587, 0.114));
          float w = smoothstep(0.16, 0.3, l) * (1.0 - smoothstep(0.07, 0.13, mx - mn));
          diffuseColor.rgb = mix(cc, uWhite * (0.45 + 0.9 * l), w); }`);
    };
    m.material.customProgramCacheKey = () => 'white' + col;
  });
}
function spawnNPC(model, opts) {
  const g = new THREE.Group(), holder = new THREE.Group(); g.add(holder); scene.add(g);
  const gender = /Female|Chef/.test(model) ? 'f' : 'm';
  const n = Object.assign({ g, model, ready: false, P: null, yaw: 0, state: '', pause: 0, x: 0, z: 0, gender, seed: npcSeed++, lookW: 0, cool: 0, react: null, talkT: 0, blockT: 0, stepT: 0 }, opts);
  if (!n.name) n.name = NPC_NAMES[gender][(n.seed * 3) % NPC_NAMES[gender].length];
  n.baseAnim = n.anim || 'stroll';
  holder.visible = false;
  // fehlt die Modelldatei, nimmt die Figur ein vorhandenes Modell gleichen Geschlechts (sonst bliebe sie unsichtbar)
  const fb = gender === 'f' ? 'Female_Adult_05' : 'Male_Adult_05';
  PEOPLE.instance(model, holder).catch(e => { console.warn('NPC', model, e); n.model = fb; return PEOPLE.instance(fb, holder); }).then(P => PEOPLE.precompile(P.root).then(() => P)).then(P => {
    n.P = P; n.ready = true; holder.visible = true;
    if (n.white) recolorWhite(holder, n.white);
    const a = P.actions[n.baseAnim] || P.actions.walk;
    a.play(); a.time = Math.random() * a.getClip().duration; n.state = n.baseAnim;
    if (n.baseAnim === 'sit') holder.position.y = -0.02;
  }).catch(e => console.warn('NPC', model, e));
  if (n.giver) {   // Auftraggeber: gelbes Ausrufezeichen über dem Kopf
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: textTex('!', { w: 128, h: 128, size: 112, color: '#ffcf3a', glow: '#a06a00' }), depthWrite: false }));
    s.scale.set(0.55, 0.55, 1); s.position.y = 2.35; g.add(s); n.mark = s;
  }
  npcs.push(n); return n;
}
function initNPCs() {
  let k = 0;
  for (const [cx, cz, count] of NPC_SPOTS.rings) for (let i = 0; i < count; i++) {
    const dir = i % 2 ? -1 : 1;
    spawnNPC(pickNpcModel(k++), { ring: [cx, cz], s: (i / count) * 163 + k * 13, dir, speed: 1.05 + ((k * 37) % 10) / 40 });
  }
  for (const [x, z, yaw, anim, model, name, giver, extra] of NPC_SPOTS.still) spawnNPC(model || pickNpcModel(k++), Object.assign({ x, z, yaw, anim, name, giver, home: yaw }, extra));
  for (const [model, name, o] of KID_SPOTS) spawnNPC(model, Object.assign({ kid: true, name, speed: 0 }, o));
  // Stadtbummler: laufen um ihren Block und gehen an den Ecken über den Zebrastreifen zum Nachbarblock (bei Fußgängergrün)
  const blocks = TOUR_BLOCKS();
  for (let i = 0; i < 24; i++) {
    const [cx, cz] = blocks[(i * 5 + 2) % blocks.length];
    spawnNPC(pickNpcModel(k++), { ring: [cx, cz], tour: true, s: ((i * 47) % 163) + 3, dir: i % 3 ? 1 : -1, speed: 1.1 + ((i * 29) % 10) / 36 });
  }
  // kleine Gruppen am Bordstein, die sich unterhalten
  let gi = 0;
  for (const [cx, cz] of blocks) {
    if (gi++ % 2) continue;
    const side = (gi * 3) % 4, [ox, oz, ry] = [[0, -22.05, 0], [22.05, 0, -Math.PI / 2], [0, 22.05, Math.PI], [-22.05, 0, Math.PI / 2]][side];
    const tx = ox ? 0 : 1, tz = ox ? 1 : 0, sp = 0.55;
    const x = cx + ox, z = cz + oz;
    spawnNPC(pickNpcModel(k++), { x: x - tx * sp, z: z - tz * sp, yaw: Math.atan2(tx, tz), anim: 'talk', home: Math.atan2(tx, tz) });
    spawnNPC(pickNpcModel(k++), { x: x + tx * sp, z: z + tz * sp, yaw: Math.atan2(-tx, -tz), anim: 'listen', home: Math.atan2(-tx, -tz) });
  }
  if (typeof buildSideProps === 'function') buildSideProps();
}
function npcSwitch(n, st, ts = 1, once = false) {
  const A = n.P.actions; if (!A[st]) st = n.baseAnim in A ? n.baseAnim : 'idle';
  if (n.state !== st) {
    const nx = A[st]; nx.reset(); nx.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat); nx.clampWhenFinished = once; nx.play();
    A[n.state]?.crossFadeTo(nx, 0.3, false); n.state = st;
  }
  A[st].timeScale = ts;
}
// kurze Reaktion: Animation, Blickziel, Sprechblase + Stimme
function npcReact(n, { anim, line, look, t = 3, face = false, voice = true, vol }) {
  n.react = { anim, look: look ? look.clone() : null, t, face };
  if (line) npcSay(n, line, voice, vol);
}
// Sprechblasen
const bubbles = []; let npcSayT = -1e9;
function npcSay(n, text, voice = true, vol) {
  // spricht gerade jemand anderes (Passant, SUNNY, Radio-DJ), bleibt diese Person still: sonst steht ihre Blase zur Stimme der anderen
  // und es klingt, als spräche ein Mann mit Frauenstimme (wichtige Sätze mit 'force' unterbrechen dagegen)
  if (voice && voice !== 'force' && speaking()) return;
  let b = n.bubble;
  if (!b) { b = document.createElement('div'); b.className = 'bubble'; b.style.display = 'none'; $('hud').appendChild(b); n.bubble = b; bubbles.push(n); }
  const parts = lineParts(text), full = parts.join(' ');
  b.innerHTML = `<b>${esc(npcName(n))}</b>${esc(full)}`; b.classList.add('on'); b._w = 0; n.talkT = 2.2 + full.length * 0.055;
  // Stimme: direkte Gespräche immer, Zurufe höchstens alle paar Sekunden (sonst wird's ein Chor)
  const now = performance.now();
  if (voice === 'force' || (voice && now - npcSayT > 3500)) {
    const CC = cullCam(), d = Math.hypot(n.x - CC.position.x, n.z - CC.position.z);
    if (d < 16 && say(parts, { gender: n.gender, seed: n.seed, pos: new Vector3(n.x, 1.6, n.z) }, vol ?? clamp(1.25 - d / 14, 0.25, 1), voice === 'force' || !speaking())) npcSayT = now;
  }
}
const _hp = new Vector3(), _hd = new Vector3(), _hq = new Quaternion(), _upY = new Vector3(0, 1, 0), _rtA = new Vector3(), _pt = new Vector3();
// Kopf (und Hals) zu einem Punkt drehen, Gewicht w
function headLook(n, target, w) {
  const B = n.P.bones, H = B.Bip01_Head, N = B.Bip01_Neck; if (!H || !N || w < 0.02) return;
  H.getWorldPosition(_hp); _hd.copy(target).sub(_hp);
  const fx = -Math.sin(n.yaw), fz = -Math.cos(n.yaw);
  let yaw = Math.atan2(_hd.x, _hd.z) - Math.atan2(fx, fz); yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
  if (Math.abs(yaw) > 2) return;
  yaw = clamp(yaw, -1.15, 1.15) * w;
  const pitch = clamp(Math.atan2(_hd.y, Math.hypot(_hd.x, _hd.z)), -0.55, 0.45) * w;
  rotateBoneWorld(N, _hq.setFromAxisAngle(_upY, yaw * 0.4));
  rotateBoneWorld(H, _hq.setFromAxisAngle(_upY, yaw * 0.6));
  _rtA.set(Math.cos(n.yaw + yaw), 0, -Math.sin(n.yaw + yaw));
  rotateBoneWorld(H, _hq.setFromAxisAngle(_rtA, pitch));
}
function npcFaceTo(n, x, z, dt, k = 4) {
  const want = Math.atan2(-(x - n.x), -(z - n.z));
  let d = want - n.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); n.yaw += d * Math.min(1, dt * k);
}
let npcChatT = 25, murmur = null, nagT = 10, nagCount = 0, flirtT = 20;
const flirtLine = () => { const sh = currentOutfit().shoes; return sh === 'heels' && Math.random() < 0.35 ? LINES.flirtShoes[0] : sh === 'hboots' && Math.random() < 0.35 ? LINES.flirtShoes[1] : rr(LINES.flirt); };
const _npcFrus = new THREE.Frustum(), _npcSph = new THREE.Sphere(), _npcC = new Vector3(), _npcM = new Matrix4();
function updateNPCs(dt) {
  const CC = cullCam(), cam = CC.position, pb = player.body.pos, phs = Math.hypot(player.body.vel.x, player.body.vel.z);
  if (CC === camera) camera.updateMatrixWorld(); _npcFrus.setFromProjectionMatrix(_npcM.multiplyMatrices(CC.projectionMatrix, CC.matrixWorldInverse));
  _pt.set(pb.x, pb.y + player.eye, pb.z);
  let nearTalk = null, nearD = 99, nagN = null, nagD = 99;
  for (const n of npcs) {
    if (n.cool > 0) n.cool -= dt;
    const R = n.react; if (R) { R.t -= dt; if (R.t <= 0) n.react = null; }
    // Stadtbummler an der Straße: zum Bordstein, warten, rüber, auf dem Nachbarblock weiter
    if (n.cross) {
      const cr = n.cross, A = cr.pts[cr.k], B = cr.pts[cr.k + 1];
      let go = true;
      if (cr.k === 1 && !cr.go) { cr.waitT += dt; if (pedMayCross(cr)) cr.go = true; else { go = false; if (cr.waitT > 40) cr.go = true; } }
      n.pause = go ? 0 : 0.5;
      n.onRoad = cr.k === 1 && go;
      if (go) {
        const dx = B[0] - n.x, dz = B[1] - n.z, d = Math.hypot(dx, dz), v = n.speed * (cr.k === 1 ? 1.25 : 1) * dt;
        if (d <= v) { n.x = B[0]; n.z = B[1]; cr.k++; if (cr.k >= cr.pts.length - 1) { n.ring = cr.to; n.s = CORNER_S[cr.corner.join(',')] + n.dir * 0.05; n.cross = null; n.onRoad = false; } }
        else { n.x += dx / d * v; n.z += dz / d * v; npcFaceTo(n, B[0], B[1], dt, 6); }
      } else npcFaceTo(n, B[0], B[1], dt, 3);
    } else if (n.ring) {
      const [x0, z0] = ringAt(n.ring[0], n.ring[1], n.s);
      const fx = -Math.sin(n.yaw), fz = -Math.cos(n.yaw), dx = pb.x - x0, dz = pb.z - z0, ahead = dx * fx + dz * fz, lat = Math.abs(dx * fz - dz * fx);
      const blocked = ahead > 0 && ahead < 1.6 && lat < 0.7 && Math.abs(pb.y - 1.05) < 1.5;
      if (blocked) { n.blockT += dt; if (n.blockT > 0.6 && n.cool <= 0) { npcSay(n, rr(LINES.block)); n.cool = 8; } if (n.blockT > 3) { n.dir *= -1; n.blockT = 0; } }
      else n.blockT = Math.max(0, n.blockT - dt);
      n.pause = blocked || (R && !R.walk) ? 0.5 : Math.max(0, n.pause - dt);
      const sOld = n.s;
      if (!n.pause) n.s += n.dir * n.speed * dt;
      if (n.tour && !n.pause && Math.floor(sOld / (2 * RING_R)) !== Math.floor(n.s / (2 * RING_R)) && Math.random() < 0.45) {   // an einer Ecke: über die Straße?
        const ci = ((Math.round(n.s / (2 * RING_R)) % 4) + 4) % 4, [sx, sz] = CORNER_OF[ci];
        const opts = [crossingPlan(n.ring[0], n.ring[1], sx, sz, true), crossingPlan(n.ring[0], n.ring[1], sx, sz, false)].filter(Boolean);
        if (opts.length) { n.cross = opts[Math.floor(Math.random() * opts.length)]; n.s = Math.round(n.s / (2 * RING_R)) * 2 * RING_R; }
      }
      const [x, z, a] = ringAt(n.ring[0], n.ring[1], n.s);
      n.x = x; n.z = z;
      if (R && R.face) npcFaceTo(n, pb.x, pb.z, dt);
      else { const want = n.dir > 0 ? -a - Math.PI / 2 : -a + Math.PI / 2; let d = want - n.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); n.yaw += d * Math.min(1, dt * 6); }
    } else if (n.circle) {   // Kinder beim Fangen: im Kreis rennen, ab und zu kurz stehen bleiben und jubeln
      const C = n.circle;
      if (n.pause > 0) n.pause -= dt; else if (!R) { C.a += C.w * dt; if (Math.random() < dt * 0.06) n.pause = 1.2 + Math.random() * 1.8; }
      n.x = C.x + Math.cos(C.a) * C.r; n.z = C.z + Math.sin(C.a) * C.r;
      if (R && R.face) npcFaceTo(n, pb.x, pb.z, dt, 4);
      else { const sg = Math.sign(C.w), want = Math.atan2(Math.sin(C.a) * sg, -Math.cos(C.a) * sg); let d = want - n.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); n.yaw += d * Math.min(1, dt * 8); }
    } else if (R && R.face && n.baseAnim !== 'sit') npcFaceTo(n, pb.x, pb.z, dt, 3);
    else if (n.home !== undefined && n.baseAnim !== 'sit') { let d = n.home - n.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); n.yaw += d * Math.min(1, dt * 1.5); }
    if (n.gy === undefined) { n.gy = 0.15; if (VAL.h && inValley({ x: n.x, z: n.z })) { const r = raycast(new Vector3(n.x, valleyY(n.x, n.z) + 1.4, n.z), new Vector3(0, -1, 0), 4); n.gy = r ? r.point.y : valleyY(n.x, n.z); if (!r) for (const [dx, dz] of [[0.17, 0], [-0.17, 0], [0, 0.17], [0, -0.17]]) n.gy = Math.max(n.gy, valleyY(n.x + dx, n.z + dz) ?? n.gy); } }   // im Hang keinen Fuß im Boden
    n.g.position.set(n.x, n.gy, n.z); n.g.rotation.y = n.yaw;
    const dist = Math.hypot(n.x - cam.x, n.z - cam.z);
    // nur zeichnen und animieren, wer in Reichweite UND im Blickfeld ist (nah dran immer: Schatten, Rempler)
    n.g.visible = !n.hid && (dist < (Q.npc || 120) || (!!n.giver && dist < 140)) && (dist < 10 || _npcFrus.intersectsSphere(_npcSph.set(_npcC.set(n.x, 1.0, n.z), 1.8)));
    if (n.mark) { n.mark.visible = sideJobOpen(n.giver); n.mark.position.y = 2.35 + Math.sin(performance.now() / 300) * 0.07; }
    if (n.bubble) {
      if (n.talkT > 0) n.talkT -= dt; else n.bubble.classList.remove('on');
    }
    if (!n.ready || !n.g.visible) continue;
    // Spieler nicht durch Leute laufen lassen – und Rempler bemerken
    const px = pb.x - n.x, pz = pb.z - n.z, pd = Math.hypot(px, pz);
    if (pd < 0.55 && pd > 1e-4 && pb.y < 2.2 && mode === 'play') {
      pb.x = n.x + px / pd * 0.55; pb.z = n.z + pz / pd * 0.55;
      if (phs > 3.2 && n.cool <= 0) { npcReact(n, { anim: 'look', line: rr(LINES.bump), look: _pt, t: 2.5, face: true }); n.cool = 5; if (n.ring) n.s -= n.dir * 0.4; }
    }
    // Animation wählen
    const walking = n.ring || n.cross;
    let st = walking ? (n.pause ? (n.cross ? 'idle' : 'look') : 'stroll') : n.baseAnim, ts = walking && !n.pause ? n.speed * (n.onRoad ? 1.25 : 1) / 1.15 : 1, once = false;
    if (n.circle) { st = n.pause > 0 ? (n.seed % 2 ? 'cheer' : 'idle') : 'run'; ts = n.pause > 0 ? 1 : clamp(Math.abs(n.circle.w) * n.circle.r / 2.4, 0.7, 1.4); }
    if (R && R.anim && n.baseAnim !== 'sit') { st = R.anim; ts = 1; once = R.anim === 'wave' || R.anim === 'cheer'; }
    else if (n.talking && n.baseAnim !== 'sit') st = 'talk';
    npcSwitch(n, st, ts, once);
    if (dist < 70) { n.P.mixer.update(dt); n.skip = 0; }
    else { n.skip = (n.skip || 0) + dt; if (n.skip > 0.2) { n.P.mixer.update(n.skip); n.skip = 0; } }   // weit weg: seltener animieren
    // Blick: zum Spieler, wenn nah (oder zu dem, worauf sie reagieren)
    const look = R && R.look ? R.look : (pd < 7 && player.dead <= 0 ? _pt : null);
    n.lookW += ((look ? 1 : 0) - n.lookW) * Math.min(1, dt * 4);
    if (dist < 30 && n.lookW > 0.02) { n.P.root.updateMatrixWorld(true); headLook(n, look || _pt, n.lookW); }
    const sh = dist < 40; if (n.sh !== sh) { n.sh = sh; n.P.root.traverse(o => { if (o.isMesh) o.castShadow = sh; }); }
    // Schritte der Passanten
    if ((n.ring || n.cross) && !n.pause && dist < 11) { n.stepT -= dt * n.speed; if (n.stepT <= 0) { n.stepT = 0.62; sfx.step('stone', 0.16, _hd.set(n.x, 0.2, n.z)); } }
    // Wer ist zum Ansprechen nah genug und im Blick?
    if (pd < 4.5 && pd < nagD && !n.giver && n.cool <= 0 && n.baseAnim !== 'sit' && Math.abs(pb.y - 1.05) < 1.2) {
      const fx = -Math.sin(n.yaw), fz = -Math.cos(n.yaw); if ((px * fx + pz * fz) / (pd || 1) > -0.2) { nagD = pd; nagN = n; }
    }
    if (pd < 2.4 && player.dead <= 0 && Math.abs(pb.y - 1.05) < 1.2) {
      const f = fwdVec(player.yaw, 0), dot = (-px * f.x - pz * f.z) / (pd || 1);
      if (dot > 0.45 && pd < nearD) { nearD = pd; nearTalk = n; }
    }
    if (n.bubble && n.talkT > 0) placeBubble(n, dist);
  }
  npcTalkTarget = nearTalk;
  // Gemurmel bei Leuten, die sich unterhalten
  const talkers = npcs.filter(n => n.baseAnim === 'talk' && n.ready);
  const tn = talkers.map(n => [n, Math.hypot(n.x - cam.x, n.z - cam.z)]).sort((a, b) => a[1] - b[1])[0];
  if (tn && audio.ctx && audio.buf.murmur) {
    if (!murmur) murmur = playSnd('murmur', { loop: true, vol: 0, pos: new Vector3(tn[0].x, 1.6, tn[0].z), ref: 2.5, roll: 1.6, vary: 0, rev: 0.1 });
    if (murmur) { setPos3(murmur.panner, _hd.set(tn[0].x, 1.6, tn[0].z)); murmur.out.gain.value = tn[1] < 14 ? 0.55 : 0; }
  }
  // Launcher in der Hand: Leute in der Nähe fragen ständig, was das ist (stecke ihn weg, dann ist Ruhe)
  nagT -= dt;
  if (nagT <= 0) {
    nagT = 1;
    if (nagN && mode === 'play' && !mission && !launcherAway() && player.dead <= 0 && performance.now() - player.shotT > 7000) {
      nagT = 14 + Math.random() * 12;
      npcReact(nagN, { anim: 'talk', line: rr(LINES.launcher), look: _pt, t: 3, face: true }); nagN.cool = 20;
      if (++nagCount === 2 && !state.holsterHint) { state.holsterHint = true; saveProgress(); setTimeout(() => toast(L(`Tip: ${bindLabel('holster')} puts the launcher away – then people stop asking.`, `Tipp: Mit ${bindLabel('holster')} steckst du den Launcher weg – dann hört die Fragerei auf.`)), 2500); }
    }
  }
  // Ab und zu spricht dich jemand von selbst an
  npcChatT -= dt;
  if (npcChatT <= 0) {
    npcChatT = 30 + Math.random() * 40;
    const n = npcs.find(n => n.ready && !n.giver && n.cool <= 0 && Math.hypot(n.x - pb.x, n.z - pb.z) < 4.5);
    if (n && mode === 'play' && !mission) { npcReact(n, { anim: 'talk', line: smallTalk(n), look: _pt, t: 3, face: true }); n.cool = 20; }
  }
  // Spielerin unterwegs: ab und zu flirtet jemand im Vorbeigehen (meist Männer, manchmal auch Frauen)
  flirtT -= dt;
  if (flirtT <= 0) {
    flirtT = 5;
    if (mode === 'play' && !mission && player.dead <= 0 && currentOutfit().body === 'f') {
      const near = npcs.filter(n => n.ready && !n.giver && n.cool <= 0 && n.baseAnim !== 'sit' && !n.react && !n.kid && (n.gender === 'm' || n.seed % 4 === 0) && Math.hypot(n.x - pb.x, n.z - pb.z) < 5.5);
      if (near.length && Math.random() < 0.55) {
        const n = rr(near); flirtT = 40 + Math.random() * 40;
        npcReact(n, { anim: Math.random() < 0.35 ? 'wave' : 'talk', line: flirtLine(), look: _pt, t: 3.8, face: true }); n.cool = 25;
      }
    }
  }
}
// Sprechblase knapp über dem Kopf; am Bildrand wird sie ins Bild geschoben (Gesprächspartner direkt vor dir: oben im Bild)
function placeBubble(n, dist) {
  const H = n.P.bones.Bip01_Head; if (!H) return;
  H.getWorldPosition(_hp); _hp.y += 0.2; _hp.project(camera);
  const b = n.bubble, vis = _hp.z < 1 && Math.abs(_hp.x) < 1.5 && _hp.y > -1.2 && dist < 28;
  b.style.display = vis ? 'block' : 'none';
  if (!vis) return;
  const sc = clamp(1.25 - dist / 30, 0.75, 1.1);
  if (!b._w) { b._w = b.offsetWidth; b._h = b.offsetHeight; }
  const w = b._w * sc, h = b._h * sc, m = 10;
  const x = clamp((_hp.x + 1) / 2 * innerWidth, w / 2 + m, innerWidth - w / 2 - m), y = clamp((1 - _hp.y) / 2 * innerHeight, h + m + 6, innerHeight - 150);
  b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.transform = `translate(-50%,-100%) scale(${sc})`;
}
let npcTalkTarget = null;
function smallTalk(n) {
  const o = currentOutfit(), r = Math.random();
  const fame = Object.keys(LINES.fame).filter(id => state.done.includes(id));
  if (r < 0.22 && LINES.look[o.look]) return resLine(LINES.look[o.look]);
  if (r < 0.42 && fame.length) return LINES.fame[rr(fame)]();
  if (n.kid) return rr(LINES.kid);
  if (o.body === 'f' && n.gender === 'm' && r > 0.75) return flirtLine();
  if (r < 0.55) return rr(player.holster ? (Math.random() < 0.4 ? LINES.holstered : LINES.small) : LINES.launcher);
  return rr(LINES.small);
}
// E gedrückt, kein anderes Ziel: mit der Person reden
function talkToNPC() {
  const n = npcTalkTarget; if (!n) return false;
  sfx.ui('select');
  if (n.giver === 'bro') {
    // Nuggets gegen Geld (9 $); ohne Geld gibt es nur einen Spruch
    if (powerOn() && powerVal() < 95 && state.money >= 9) { npcReact(n, { anim: 'talk', line: tx(BRO_MEAL_LINES[1]), look: _pt, t: 4, face: true, voice: 'force' }); setTimeout(() => { state.money -= 9; saveProgress(); netProgress(); refillPower(L('Puck Nuggets: $9.', 'Puck-Nuggets: 9 $.')); }, 900); return true; }
    npcReact(n, { anim: 'talk', line: tx(BRO_STAFF_LINES[(n.broK = ((n.broK ?? -1) + 1)) % BRO_STAFF_LINES.length]), look: _pt, t: 4, face: true, voice: 'force' }); return true;
  }
  if (n.giver && sideTalk(n)) return true;
  const first = !n.met; n.met = true;
  const line = first ? [rr(LINES.hi), LINES.intro(npcName(n)), smallTalk(n)] : smallTalk(n);
  npcReact(n, { anim: first && Math.random() < 0.5 ? 'wave' : 'talk', line, look: _pt, t: 3.5, face: true, voice: 'force' });
  n.talking = false; n.cool = 4;
  return true;
}
// Portal geöffnet: Leute in der Nähe schauen hin, manche staunen laut, Handyleute machen Fotos
function npcSeePortal(point) {
  let spoke = false;
  for (const n of npcs) {
    if (!n.ready) continue;
    const d = Math.hypot(n.x - point.x, n.z - point.z); if (d > 14) continue;
    const line = !spoke && n.cool <= 0 && Math.random() < 0.6 ? rr(LINES.portal) : null;
    if (line) { spoke = true; n.cool = 10; }
    npcReact(n, { anim: n.baseAnim === 'phone' ? 'phone' : 'look', line, look: point, t: 2.8 });
    if (n.baseAnim === 'phone' && d < 12) setTimeout(() => { sfx.camera(new Vector3(n.x, 1.5, n.z)); flashAt(n); }, 600 + Math.random() * 600);
  }
}
// Spieler kommt aus einem Portal: erschrecken oder jubeln
function npcSeeTeleport(pos, speed) {
  let spoke = false, crowd = 0;
  for (const n of npcs) {
    if (!n.ready) continue;
    const d = Math.hypot(n.x - pos.x, n.z - pos.z); if (d > 16) continue;
    const big = speed > 16;
    const line = !spoke && n.cool <= 0 && Math.random() < 0.7 ? rr(big ? LINES.fling : LINES.appear) : null;
    if (line) { spoke = true; n.cool = 10; }
    npcReact(n, { anim: big ? 'cheer' : 'look', line, look: pos, t: big ? 3 : 2 });
    if (big) crowd++;
  }
  if (crowd >= 4) sfx.cheer(pos.clone(), Math.min(0.8, crowd * 0.12));
}
// Emotes des Spielers: Winken und Jubeln stecken an
function npcSeeEmote(kind) {
  const pb = player.body.pos; let spoke = false;
  for (const n of npcs) {
    if (!n.ready) continue;
    const d = Math.hypot(n.x - pb.x, n.z - pb.z); if (d > (kind === 'cheer' ? 14 : 10)) continue;
    const line = !spoke && n.cool <= 0 ? rr(kind === 'cheer' ? LINES.cheer : LINES.wave) : null;
    if (line) { spoke = true; n.cool = 5; }
    setTimeout(() => npcReact(n, { anim: kind, line, look: _pt.clone(), t: 2.6, face: true }), 150 + Math.random() * 450);
  }
  { const c = npcs.filter(n => n.ready && Math.hypot(n.x - pb.x, n.z - pb.z) < 14).length; if (kind === 'cheer' && c >= 5) setTimeout(() => sfx.cheer(pb.clone(), Math.min(0.6, c * 0.07)), 500); }   // Jubel-Menge nur, wenn auch genug Leute da sind
}
// Blitz vom Handy
let flashSprite = null;
function flashAt(n) {
  if (!flashSprite) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,240,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    flashSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    flashSprite.scale.set(1.4, 1.4, 1); scene.add(flashSprite);
  }
  const f = -Math.sin(n.yaw), z = -Math.cos(n.yaw);
  flashSprite.position.set(n.x + f * 0.35, 1.45, n.z + z * 0.35); flashSprite.visible = true;
  setTimeout(() => { flashSprite.visible = false; }, 80);
}
