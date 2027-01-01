// ---------- Version und Neuerungen (Hinweis beim Start nach einem Update) ----------
const VERSION = '2027-01-01.3';
const CHANGES = [
  { v: '2027-01-01.3', en: [
      "After pressing Play a loading screen stays up until the shaders are compiled and most people are loaded (at most 12 s), so the start stutters less",
      "Continuing a saved game starts straight at home, without the short stop on the plaza"
    ], de: [
      "Nach „Spielen“ bleibt ein Ladebildschirm stehen, bis die Shader kompiliert und die meisten Figuren geladen sind (höchstens 12 s), damit der Start weniger ruckelt",
      "Beim Weiterspielen startest du direkt zu Hause, ohne den kurzen Halt auf der Plaza"
    ] },
  { v: '2027-01-01.2', en: ["Burger Bro's delivery scooters with a warming box ride along in traffic"],
    de: ["Lieferroller von Burger Bro's mit Warmhaltebox fahren im Verkehr mit"] },
  { v: '2027-01-01.1', en: [
      "The wheels of cars in traffic now turn in the direction they drive (they used to spin backwards)",
      "Burger Bro's delivers with small two-door city cars with decals and a roof sign instead of vans"
    ], de: [
      "Die Räder der Autos im Verkehr drehen jetzt in Fahrtrichtung (vorher liefen sie rückwärts)",
      "Burger Bro's liefert mit kleinen zweitürigen Stadtflitzern mit Beklebung und Dachschild statt mit Transportern"
    ] },
  { v: '2026-12-31.2', en: [
      "Switching characters only works at the wardrobe at home (office, penthouse, villa). From the menu you can still change outfits",
      "Undercover and test chamber 12 now send you home to switch, and chamber 12 remembers the first scan in the meantime",
      "Going to sleep in bed or on the roof lounger briefly shows your character lying there asleep"
    ], de: [
      "Die Figur wechseln geht nur noch am Kleiderschrank zu Hause (Büro, Penthouse, Villa). Im Menü kannst du weiter die Kleidung ändern",
      "Undercover und Testkammer 12 schicken dich zum Wechseln nach Hause, Kammer 12 merkt sich den ersten Scan so lange",
      "Wenn du dich ins Bett oder auf die Liege auf dem Dach legst, siehst du deine Figur kurz schlafend daliegen"
    ] },
  { v: '2026-12-31.1', en: [
      "Sungate test center: three new chambers. 10 “Vertical” (laser through a floor portal up to the ceiling) opens after Laser Show, 11 “Two cages” after Locked Out, 12 “Two faces” (two ID scanners, two different characters) after Undercover",
      "If the next chamber is still locked, the glass door and the Notes app tell you which side job opens it"
    ], de: [
      "Sungate-Testzentrum: drei neue Kammern. 10 „Senkrecht“ (Laser durchs Bodenportal hoch zur Decke) öffnet nach der Lasershow, 11 „Zwei Käfige“ nach Ausgesperrt, 12 „Zwei Gesichter“ (zwei Ausweisscanner, zwei verschiedene Figuren) nach Undercover",
      "Ist die nächste Kammer noch gesperrt, sagen Glastür und Notizen-App, welche Nebenaufgabe sie öffnet"
    ] },
  { v: '2026-12-30.4', en: [
      "Harbor: five yachts are now moored stern-to at the quay, and the Palmera Express tour boat docks at Pier B every few minutes and sounds its horn",
      "New side job “Undercover” with Hanne at the harbor office: Crabby on Pier B remembers your face, so you have to come back as another character",
      "Lio (Laser Show) and Luca (Locked Out) were invisible because their model files were missing. Both are visible again",
      "Rooftop Courier and Rooftop Rally disappear from the map once you finish them and are back the next morning"
    ], de: [
      "Hafen: An der Kaimauer liegen jetzt fünf Yachten mit dem Heck zum Kai, und das Ausflugsboot Palmera Express legt alle paar Minuten mit Signalhorn an Pier B an",
      "Neue Nebenaufgabe „Undercover“ bei Hanne am Hafenbüro: Krabbe auf Pier B merkt sich dein Gesicht, also musst du mit einer anderen Figur wiederkommen",
      "Lio (Lasershow) und Luca (Ausgesperrt) waren unsichtbar, weil ihre Modelldateien fehlten. Beide sind wieder zu sehen",
      "Dachkurier und Dach-Rallye verschwinden nach dem Abschluss von der Karte und sind am nächsten Morgen wieder da"
    ] },
  { v: '2026-12-30.3', en: ["On the scooter the hands now grip the handlebar properly: backs of the hands up, fingers around the grips"],
    de: ["Auf dem Roller greifen die Hände jetzt richtig um den Lenker: Handrücken oben, Finger um die Griffe"] },
  { v: '2026-12-30.2', en: [
      "Switching between first-person and over-the-shoulder view resets the binocular zoom",
      "Laser Show and Locked Out are easier to follow: the panels glow until a portal sits on them, clearer hints, help topics, and SUNNY Chat explains them step by step"
    ], de: [
      "Beim Wechsel zwischen Ich- und Schulteransicht wird der Fernglas-Zoom zurückgesetzt",
      "Lasershow und Ausgesperrt sind leichter zu verstehen: Die Platten leuchten, bis ein Portal drauf ist, klarere Hinweise, eigene Hilfe-Themen, und SUNNY Chat erklärt sie Schritt für Schritt"
    ] },
  { v: '2026-12-30.1', en: [
      "Portal Hoops is much easier: the aim assist works from up to 18 m and with a rough look at the basket, close shots now drop in from above, a throw through a portal is steered to the basket too (3 points), rounds last 90 seconds",
      "The yachts in the bay are proper sailboats now: hull with a pointed bow, teak deck, cabin, mast and boom, curved mainsail and jib, rigging and railing",
      "Luca's shed in the park: the door stands open outside the job and the switch inside always works (you could get stuck), the keys only lie there during the job, and the dogs no longer run through the walls"
    ], de: [
      "Portal-Korb ist deutlich leichter: Die Wurfhilfe greift bis 18 m und schon bei grobem Hinschauen, kurze Würfe fallen jetzt von oben in den Korb, auch ein Wurf durchs Portal wird zum Korb gelenkt (3 Punkte), eine Runde dauert 90 Sekunden",
      "Die Yachten in der Bucht sind jetzt richtige Segelboote: Rumpf mit spitzem Bug, Teakdeck, Kajüte, Mast und Baum, gewölbtes Großsegel und Fock, Wanten und Reling",
      "Lucas Schuppen im Park: Außerhalb der Aufgabe steht die Tür offen und der Schalter innen funktioniert immer (man konnte festsitzen), die Schlüssel liegen nur während der Aufgabe da, und die Hunde laufen nicht mehr durch die Wände"
    ] },
  { v: '2026-12-29.10', en: [
      "Beta characters stand naturally: straight legs instead of bent knees, pelvis upright (no more hollow back with belly and bottom sticking out), arms hanging loosely",
      "Pumps with trousers or leggings: no more holes and dark patches at the ankle"
    ], de: [
      "Beta-Figuren stehen natürlich: gerade Beine statt gebeugter Knie, aufgerichtetes Becken (kein Hohlkreuz mehr mit Bauch und Po raus), locker hängende Arme",
      "Pumps zu Hose oder Leggings: keine Löcher und dunklen Flecken mehr am Knöchel"
    ] },
  { v: '2026-12-29.9', en: [
      "Beta characters: prettier faces (larger eyes, fuller lips, finer nose and chin for the women), natural eye colours instead of reddish brown, finer eyebrows in the hair colour",
      "Beta characters stand more relaxed: arms slightly away from the body with a gentle bend in the elbows"
    ], de: [
      "Beta-Figuren: hübschere Gesichter (bei den Damen größere Augen, vollere Lippen, feinere Nase und Kinn), natürliche Augenfarben statt rötlichem Braun, feinere Augenbrauen in Haarfarbe",
      "Beta-Figuren stehen lockerer: Arme etwas vom Körper weg, Ellbogen leicht gebeugt"
    ] },
  { v: '2026-12-29.8', en: [
      "Beta characters: the women have more natural proportions (legs and neck a little shorter), the high-heeled boots and wedges are lower, and the skin above the pumps no longer shows a seam at the ankle"
    ], de: [
      "Beta-Figuren: Die Damen haben natürlichere Proportionen (Beine und Hals etwas kürzer), die Absatzstiefel und Keilabsätze sind niedriger, und über den Pumps zeigt die Haut am Knöchel keine Naht mehr"
    ] },
  { v: '2026-12-29.7', en: [
      "Two new side jobs for the portal launcher in the park: Laser Show (Lio needs his beam bent up to the mirror ball) and Locked Out (Luca's keys are inside his shed, the door only opens from the inside)"
    ], de: [
      "Zwei neue Nebenaufgaben für den Portal-Werfer im Park: Lasershow (Lio braucht seinen Strahl hoch zur Discokugel) und Ausgesperrt (Lucas Schlüssel liegen im Schuppen, die Tür geht nur von innen auf)"
    ] },
  { v: '2026-12-29.6', en: [
      "Sungate test center: three new chambers – 07 Double (two cubes, two buttons, one cube up on a shelf), 08 Sprint (7 seconds across a lemonade pit) and 09 Relay (fetch the cube that powers the laser, then redirect the beam)"
    ], de: [
      "Sungate-Testzentrum: drei neue Kammern – 07 Doppelt (zwei Würfel, zwei Knöpfe, ein Würfel oben auf dem Regal), 08 Sprint (7 Sekunden über eine Limonadengrube) und 09 Staffel (den Würfel holen, der den Laser einschaltet, dann den Strahl umlenken)"
    ] },
  { v: '2026-12-29.5', en: [
      "Sungate test center: the gate in the site fence really opens now (a fence panel was in the way)",
      "The way there: orange marker T on the map, Navi, directions with distance in the Notes app, and a help topic that SUNNY Chat also knows"
    ], de: [
      "Sungate-Testzentrum: Das Tor im Bauzaun geht jetzt wirklich auf (ein Zaunfeld stand im Weg)",
      "Der Weg dorthin: orange Markierung T auf der Karte, Navi, Wegbeschreibung mit Entfernung in den Notizen und ein Hilfe-Thema, das auch SUNNY Chat kennt"
    ] },
  { v: '2026-12-29.4', en: [
      "The original characters are the default again; the new MakeHuman characters can be switched on under Settings (beta)",
      "Beta characters: more realistic body sliders (own shapes for more and for less), clothes follow smoothly, no skin showing through, waistbands sit cleanly under tops, stronger shoe colours",
      "Phone: the flashlight really lights the way at night (launcher goes on your back); “Pocket” removed",
      "UNDER: “Home” takes you to where you live – penthouse, later the villa",
      "The launcher on your back no longer sinks into thick jackets",
      "Passers-by: many more different people; no speech bubble over someone else's voice any more"
    ], de: [
      "Die bisherigen Figuren sind wieder Standard; die neuen MakeHuman-Figuren lassen sich in den Einstellungen einschalten (Beta)",
      "Beta-Figuren: realistischere Körperregler (eigene Formen für mehr und für weniger), Kleidung folgt glatt, keine Haut mehr durch den Stoff, Hosenbund sitzt sauber unter Oberteilen, kräftigere Schuhfarben",
      "Handy: die Taschenlampe leuchtet nachts wirklich (Launcher kommt auf den Rücken); „Wegstecken“ entfernt",
      "UNDER: „Zuhause“ bringt dich dahin, wo du wohnst – Penthouse, später die Villa",
      "Der Launcher auf dem Rücken steckt nicht mehr in dicken Jacken",
      "Passanten: viel mehr verschiedene Leute; keine Sprechblase mehr zur Stimme einer anderen Person"
    ] },
  { v: '2026-12-29.3', en: [
      "Phone notes: open tasks at the top, finished ones at the bottom; co-op missions move below the open tasks while nobody plays with you"
    ], de: [
      "Handy-Notizen: offene Aufgaben oben, erledigte unten; Koop-Aufgaben rutschen unter die offenen, solange niemand mitspielt"
    ] },
  { v: '2026-12-29.2', en: [
      "Glasses, caps and hats sit on the head again for all characters (they could end up floating behind the character)",
      "Knee and thigh boots: no more gaps at the top edge of the boot when walking"
    ], de: [
      "Brillen, Caps und Mützen sitzen wieder bei allen Figuren auf dem Kopf (sie konnten hinter der Figur schweben)",
      "Knie- und Overknee-Stiefel: keine Lücken mehr am Stiefelrand beim Gehen"
    ] },
  { v: '2026-12-29.1', en: [
      "Beta characters: new Body tab in the wardrobe – bust, hips and bottom for the women, muscles for the men; the clothes adapt",
      "Hair colour and glasses for the new characters",
      "Lina looks more like the original Lina again: honey-blonde hair, grey-green eyes, light brows, slimmer face",
      "Clothes sit better: leggings and jeans tuck cleanly into boots, waistbands no longer poke through tops; in first-person view clothes keep their colours"
    ], de: [
      "Beta-Figuren: neuer Reiter „Körper“ im Kleiderschrank – Oberweite, Hüfte und Po bei den Frauen, Muskeln bei den Männern; die Kleidung passt sich an",
      "Haarfarbe und Brillen für die neuen Figuren",
      "Lina sieht wieder mehr wie die alte Lina aus: honigblondes Haar, graugrüne Augen, helle Brauen, schmaleres Gesicht",
      "Kleidung sitzt besser: Leggings und Jeans stecken sauber in Stiefeln, Hosenbünde drücken nicht mehr durch Oberteile; in der Ich-Ansicht behalten die Teile ihre Farben"
    ] },
  { v: '2026-12-28.28', en: [
      "Beta characters: the women have their slim, sporty figure back (a little more bust); the pumps no longer look stuck on, the skin above them matches the leg",
      "First-person view: the eye height follows the character's size and heels – no more looking into your own chest",
      "Sofa: you now sit on the cushion and lean against new back cushions, the foot stands on the floor (seat a little lower)",
      "Burger Bro's Beach moved back from Bayfront Avenue onto a paved terrace – tables, parasols and the sign no longer stand on the road"
    ], de: [
      "Beta-Figuren: Die Frauen haben wieder ihre schlanke, sportliche Figur (etwas mehr Busen); die Pumps wirken nicht mehr angesetzt, die Haut darüber passt zum Bein",
      "Ich-Ansicht: Die Augenhöhe richtet sich nach Größe und Absätzen der Figur – kein Blick mehr in den eigenen Oberkörper",
      "Sofa: Man sitzt jetzt auf dem Polster und lehnt an neuen Rückenkissen, der Fuß steht auf dem Boden (Sitz etwas niedriger)",
      "Burger Bro's Beach ist von der Bayfront Avenue zurückgesetzt und steht auf einer gepflasterten Terrasse – Tische, Schirme und Mast stehen nicht mehr auf der Straße"
    ] },
  { v: '2026-12-28.27', en: [
      "Sungate test center: three new chambers – 04 Countdown (a switch opens the door for 8 seconds), 05 Redirection (guide a laser through your portals onto the receiver) and 06 Catapult (a catapult plate throws you at the wall, your portals decide where you land). Each one pays out and puts a trophy on your shelf",
      "Beta characters: the women got a more feminine figure (taken back in 28.28)"
    ], de: [
      "Sungate-Testzentrum: drei neue Kammern – 04 Countdown (ein Schalter öffnet die Tür für 8 Sekunden), 05 Umlenkung (einen Laser durch deine Portale auf den Empfänger lenken) und 06 Katapult (eine Katapultplatte wirft dich gegen die Wand, deine Portale entscheiden, wo du landest). Jede bringt Geld und einen Pokal fürs Regal",
      "Beta-Figuren: Die Frauen bekamen eine weiblichere Figur (in 28.28 zurückgenommen)"
    ] },
  { v: '2026-12-28.26', en: [
      "Beta characters, women: 9 new hairstyles – long waves, long layers, very long, curly mane, shoulder-length waves, bob with fringe, a long braid, a French braid and a braided bun; every woman can switch her hairstyle in the wardrobe",
      "Hair now moves: it trails back when running, swings forward when stopping, flies out when turning and moves a little in the wind (the hairstyle moves as a whole, without real strand physics)",
      "New pieces: bandeau top, high-neck crop top, knotted shirt, camisole, corset top; leggings and bootcut jeans; zebra dress and strapless ruffle dress; wedge over-knee boots, over-knee boots and white ankle boots. New outfits: festival (bandeau, shorts, white wedge boots), corset with leggings and over-knees, boho with bootcut jeans, zebra dress with knee boots"
    ], de: [
      "Beta-Figuren, Frauen: 9 neue Frisuren – lange Wellen, lang gestuft, sehr lang, Lockenmähne, schulterlang wellig, Bob mit Pony, ein langer Zopf, ein Flechtzopf und ein Flechtdutt; jede Frau kann ihre Frisur im Kleiderschrank wechseln",
      "Haare bewegen sich jetzt: Beim Rennen wehen sie nach hinten, beim Anhalten schwingen sie nach vorn, beim Drehen fliegen sie nach außen, dazu etwas Wind (die Frisur bewegt sich als Ganzes, ohne echte Strähnen-Physik)",
      "Neue Teile: Bandeau-Top, Stehkragen-Crop-Top, Knotenbluse, Spaghetti-Top, Korsage; Leggings und Schlagjeans; Zebrakleid und schulterfreies Rüschenkleid; Keilabsatz-Overknees, Overknee-Stiefel und weiße Stiefeletten. Neue Outfits: Festival (Bandeau, Shorts, weiße Keilabsatz-Stiefel), Korsage mit Leggings und Overknees, Boho mit Schlagjeans, Zebrakleid mit Kniestiefeln"
    ] },
  { v: '2026-12-28.25', en: [
      "Coast: west of the city and east of Sunset Point the land no longer ends in a straight edge – the coastline now has headlands and bays with a sandy beach that runs down into the water; the outskirts reach further out (less built up towards the horizon)"
    ], de: [
      "Küste: Westlich der Stadt und östlich von Sunset Point endet das Land nicht mehr an einer geraden Kante – die Küste hat jetzt Landzungen und Buchten mit Sandstrand, der ins Wasser ausläuft; das Umland reicht weiter hinaus (zum Horizont hin lockerer bebaut)"
    ] },
  { v: '2026-12-28.24', en: [
      "Burger Bro's branches: sides and back are no longer bare brick boxes – the red band and the yellow roof edge run all round, the sides get windows and the logo, at the back there is a staff door with canopy and lamp, a vent, and on the roof an AC unit and the kitchen exhaust",
      "Harbour: the free-standing piece of quay wall on the promenade (the return panel from pier B is on its sea side) now has a plinth, coping and a \"Palmera Harbor · Pier B\" sign"
    ], de: [
      "Burger-Bro's-Filialen: Seiten und Rückseite sind keine nackten Klinkerkästen mehr – rotes Band und gelbe Dachkante laufen ringsum, an den Seiten sitzen Fenster und das Logo, hinten eine Personaltür mit Vordach und Lampe, eine Lüftung, auf dem Dach Klimagerät und Küchenabluft",
      "Hafen: Das frei stehende Kaimauer-Stück auf der Promenade (auf der Seeseite die Rückweg-Platte vom Pier B) hat jetzt Sockel, Abdeckung und ein Schild „Hafen Palmera · Pier B“"
    ] },
  { v: '2026-12-28.23', en: [
      "Outskirts: behind the city walls Palmera Bay continues in the same street grid – streets with crossings, courtyards with trees, low-rise houses with rooftop structures, car parks and small parks; the far towers now stand on plots along the streets instead of alone on an empty brown plain",
      "City walls in the west and east: brick with light pilasters, cornice, plinth and coping instead of a bare 7 m concrete wall",
      "Palmera Valley: at the north wall the hills now run down to street level – from the city you no longer look under the terrain (it used to end up to 12 m above the street, the trees looked upside down); at the east and west edge of the valley a grass slope leads down to the outskirts instead of a cut edge",
      "Bank, RIFT FM broadcast centre and portal track: windows, pilasters, plinth and cornice on the street sides instead of blank walls; concrete looks calmer on walls; portal panels on glass facades sit in a dark metal frame"
    ], de: [
      "Umland: Hinter den Stadtmauern geht Palmera Bay im gleichen Straßenraster weiter – Straßen mit Zebrastreifen, Höfe mit Bäumen, niedrige Häuser mit Dachaufbauten, Parkplätze und kleine Parks; die Hochhäuser in der Ferne stehen jetzt auf Grundstücken an den Straßen statt einzeln auf einer leeren braunen Fläche",
      "Stadtmauern im Westen und Osten: Klinker mit hellen Lisenen, Gesims, Sockel und Abdeckung statt einer glatten 7-m-Betonwand",
      "Palmera Valley: An der Nordmauer laufen die Hügel jetzt bis auf Straßenhöhe aus – aus der Stadt sieht man nicht mehr unter das Gelände (es endete dort bis zu 12 m über der Straße, die Bäume wirkten kopfüber); an der Ost- und Westkante des Tals führt ein Grashang ins Umland statt einer Schnittkante",
      "Bank, RIFT-FM-Sendezentrale und Portal-Übungsplatz: zur Straße hin Fenster, Lisenen, Sockel und Gesims statt glatter Wände; Beton wirkt an Wänden ruhiger; Portalplatten an Glasfassaden sitzen in einem dunklen Metallrahmen"
    ] },
  { v: '2026-12-28.22', en: [
      "Beta characters: mix and match – choose top (or a dress), bottoms and shoes separately in the wardrobe. Women: 5 tops, 4 dresses, 5 bottoms (jeans, shorts, two mini skirts, long skirt), 6 shoes (heeled ankle boots, high heeled boots, knee boots, stiletto booties, pumps, ballet flats); men: 4 tops, 4 trousers, 2 shoes. The body and inner layers are hidden under each piece, heels lift the character; “Outfit” keeps ready-made combinations",
      "Portal panels on house walls now sit in a reveal in the house colour (the panel is set back like a window) with a slim metal edge and a sill – no more grey plate stuck on the facade; air conditioners and satellite dishes no longer hang on the panels"
    ], de: [
      "Beta-Figuren: frei kombinieren – Oberteil (oder Kleid), Unterteil und Schuhe einzeln im Kleiderschrank wählen. Frauen: 5 Oberteile, 4 Kleider, 5 Unterteile (Jeans, Shorts, zwei Miniröcke, langer Rock), 6 Schuhe (Absatz-Stiefeletten, hohe Absatzstiefel, Kniestiefel, Stiletto-Stiefeletten, Pumps, Ballerinas); Männer: 4 Oberteile, 4 Hosen, 2 Schuhe. Unter jedem Teil werden Körper und innere Lagen ausgeblendet, Absätze heben die Figur an; „Outfit“ bietet fertige Kombinationen",
      "Portalplatten an Hauswänden sitzen jetzt in einer Laibung in der Hausfarbe (die Platte liegt zurück wie ein Fenster), mit schmaler Metallkante und Fensterbank – keine graue aufgesetzte Platte mehr; Klimageräte und Satellitenschüsseln hängen nicht mehr auf den Platten"
    ] },
  { v: '2026-12-28.21', en: [
      "Wardrobe “Random” for the beta characters: rolls outfit, hairstyle and usually colours too",
      "Multiplayer: teammates now also see you sitting on the sofa (legs crossed or leaning back)"
    ], de: [
      "Kleiderschrank „Zufall“ bei den Beta-Figuren: würfelt Outfit, Frisur und meist auch Farben aus",
      "Mehrspieler: Mitspieler sehen jetzt auch, wenn du auf dem Sofa sitzt (Beine übereinander bzw. zurückgelehnt)"
    ] },
  { v: '2026-12-28.20', en: [
      "Beta characters: choose the hairstyle in the wardrobe (tab Hair) – women: long, ponytail, braid, side-swept bob, short bob or curls; men: short, medium, side fringe or very short. The hair colour stays with the character",
      "Outfit and hairstyle are now separate files, so every outfit works with every hairstyle"
    ], de: [
      "Beta-Figuren: Frisur im Kleiderschrank wählen (Reiter Haare) – Frauen: lang, Pferdeschwanz, Zopf, Bob seitlich, kurzer Bob oder Locken; Männer: kurz, mittellang, Seitenscheitel oder sehr kurz. Die Haarfarbe bleibt die der Figur",
      "Outfit und Frisur sind jetzt getrennte Dateien – jedes Outfit passt zu jeder Frisur"
    ] },
  { v: '2026-12-28.19', en: [
      "Beta characters: colours in the wardrobe – top or dress, bottoms and shoes each get their own colour (folds and fabric pattern stay visible), e.g. a red dress with red pumps",
      "Men's outfit “Cargo trousers & shirt” now with a longer shirt and boots (no more gap at the waist)"
    ], de: [
      "Beta-Figuren: Farben im Kleiderschrank – Oberteil oder Kleid, Unterteil und Schuhe bekommen je eine eigene Farbe (Falten und Stoffmuster bleiben sichtbar), z. B. rotes Kleid mit roten Pumps",
      "Männer-Outfit „Cargohose & Shirt“ jetzt mit längerem Shirt und Boots (keine Lücke mehr am Bauch)"
    ] },
  { v: '2026-12-28.18', en: [
      "New characters (MakeHuman, beta) for all eleven characters: Settings → “New characters (MakeHuman, beta)”. Each has its own skin tone, hairstyle and hair colour",
      "Wardrobe for the beta characters: complete outfits. Women: jeans, top & heeled ankle boots · dress & high heeled boots · mini skirt & knee boots · shorts & tank top · little black dress & pumps · suit & stiletto booties – with long hair, ponytail, braid or bob depending on the character. Men: T-shirt & jeans · tank top & biker boots · cargo trousers & shirt · polo & trousers",
      "Clothing layers sit cleaner: trousers no longer poke through the shirt hem"
    ], de: [
      "Neue Figuren (MakeHuman, Beta) für alle elf Figuren: Einstellungen → „Neue Figuren (MakeHuman, Beta)“. Jede hat ihren eigenen Hautton, ihre Frisur und Haarfarbe",
      "Kleiderschrank für die Beta-Figuren: komplette Outfits. Frauen: Jeans, Top & Absatz-Boots · Kleid & hohe Absatzstiefel · Minirock & Kniestiefel · Shorts & Trägertop · Kleines Schwarzes & Pumps · Kostüm & Stiletto-Stiefeletten – je nach Figur mit langen Haaren, Pferdeschwanz, Zopf oder Bob. Männer: T-Shirt & Jeans · Tanktop & Bikerboots · Cargohose & Shirt · Polo & Stoffhose",
      "Kleidungslagen sitzen sauberer: Hosen stechen nicht mehr durch den Hemdsaum"
    ] },
  { v: '2026-12-28.17', en: [
      "Sit on the sofa at home (apartment, penthouse, villa): look at the sofa and press E. The view switches to the outside camera; women cross their legs, men lean back with their legs apart and an arm on the backrest. E, jump or walking gets you up"
    ], de: [
      "Zu Hause aufs Sofa setzen (Wohnung, Penthouse, Villa): Sofa anschauen und E drücken. Die Kamera geht in die Außenansicht; Frauen schlagen die Beine übereinander, Männer lehnen sich breitbeinig zurück, einen Arm auf der Lehne. E, Springen oder Losgehen lässt dich wieder aufstehen"
    ] },
  { v: '2026-12-28.16', en: [
      "New phone app “SUNNY Chat”: ask questions about the game in your own words – what to do next, help with the current mission, where a side job or the sun coins are, how to earn money, how portals, cars or scooters work. SUNNY answers from your save game and the game's help, word by word, with buttons for follow-up questions and “Route there”. A simulated AI: offline and free"
    ], de: [
      "Neue Handy-App „SUNNY Chat“: Fragen zum Spiel in eigenen Worten stellen – was als Nächstes dran ist, Hilfe bei der laufenden Aufgabe, wo ein Nebenjob oder die Sonnenmünzen sind, wie man Geld verdient, wie Portale, Autos oder Roller funktionieren. SUNNY antwortet aus deinem Spielstand und der Spielhilfe, Wort für Wort, mit Knöpfen für Folgefragen und „Route dorthin“. Eine simulierte KI: offline und kostenlos"
    ] },
  { v: '2026-12-28.15', en: [
      "Office: the chairs were all facing away from the desks – now every chair faces its desk or the meeting table",
      "Beta: new characters made with MakeHuman. Settings → “New characters (MakeHuman, beta)”: Lina and Finn are then played as the new figures (aiming, launcher grip, first person, walking). All other characters stay as before for now",
      "Lina and Finn (the test figures at the boutique) and the beta figures stand more naturally: a calm standing animation with weight shift instead of an almost frozen pose"
    ], de: [
      "Büro: Die Stühle standen alle vom Tisch abgewandt – jetzt schaut jeder Stuhl zu seinem Schreibtisch bzw. zum Besprechungstisch",
      "Beta: neue Figuren aus MakeHuman. Einstellungen → „Neue Figuren (MakeHuman, Beta)“: Lina und Finn werden dann als neue Figuren gespielt (Zielen, Griff am Launcher, Ich-Ansicht, Laufen). Alle anderen Figuren bleiben vorerst wie bisher",
      "Lina und Finn (Testfiguren an der Boutique) und die Beta-Figuren stehen natürlicher: ruhige Steh-Bewegung mit Gewichtsverlagerung statt fast starrer Haltung"
    ] },
  { v: '2026-12-28.14', en: [
      "Fix shower: in first person the outline behind the frosted glass still showed your clothes (the body for the first-person view was in the picture). Now you see a blurred, skin-coloured outline, warmly lit"
    ], de: [
      "Dusche repariert: In der Ich-Ansicht zeigte der Umriss hinter dem Milchglas noch die Kleidung (der Körper für die Ich-Ansicht stand mit im Bild). Jetzt sieht man einen verschwommenen, hautfarbenen Umriss, warm beleuchtet"
    ] },
  { v: '2026-12-28.13', en: [
      "New: jobs to earn money. The laptop at home (apartment, penthouse, villa) and the computer at your own desk in the office open the job board “Palmera Jobs”: courier runs, vehicle transfers and detective jobs for an insurance company (photograph a “sick” person while they are active, without being noticed)",
      "Office refurnished: the entrance is free, a desk island with wide aisles, a meeting table in front of the TV, your own desk with the job computer at the west wall",
      "The Construction Site can be done alone more easily: yellow stairs lead onto the site container – from up there you can clearly see and hit the bright wall on the concrete platform; clearer hints"
    ], de: [
      "Neu: Jobs zum Geldverdienen. Der Laptop zu Hause (Wohnung, Penthouse, Villa) und der Rechner am eigenen Schreibtisch im Büro öffnen die Auftragsbörse „Palmera Jobs“: Kurierfahrten, Fahrzeugüberführungen und Detektiv-Aufträge einer Versicherung (eine „kranke“ Person fotografieren, während sie aktiv ist, ohne aufzufallen)",
      "Büro neu eingerichtet: Eingang frei, Schreibtisch-Insel mit breiten Gängen, Besprechungstisch vor dem Fernseher, eigener Schreibtisch mit dem Auftrags-Rechner an der Westwand",
      "Die Baustelle ist allein leichter zu schaffen: Eine gelbe Treppe führt auf den Baucontainer – von oben sieht und trifft man die helle Wand auf der Betonplattform gut; klarere Hinweise"
    ] },
  { v: '2026-12-28.12', en: [
      "Help app: the phone topic lists the new apps (My car, driving for UNDER)"
    ], de: [
      "Hilfe-App: Das Thema „Handy“ nennt die neuen Apps (Mein Auto, selbst für UNDER fahren)"
    ] },
  { v: '2026-12-28.11', en: [
      "Second MakeHuman test figure: Test Finn (T-shirt, jeans, sneakers) walks up and down the pavement in front of the boutique and waves when you come close",
      "Smaller download: the textures of both test figures are now WebP (Lina 2.1 MB instead of 5 MB)"
    ], de: [
      "Zweite MakeHuman-Testfigur: Test-Finn (T-Shirt, Jeans, Turnschuhe) läuft vor der Boutique auf dem Gehweg hin und her und winkt, wenn du näher kommst",
      "Kleinere Downloads: Die Texturen beider Testfiguren sind jetzt WebP (Lina 2,1 MB statt 5 MB)"
    ] },
  { v: '2026-12-28.10', en: [
      "Test Lina now walks through the boutique between the shop window and the till, stops, looks around and waves when you come close (walk cycle transferred to her MakeHuman skeleton)"
    ], de: [
      "Test-Lina läuft jetzt durch die Boutique zwischen Schaufenster und Kasse, bleibt stehen, schaut sich um und winkt, wenn du näher kommst (Gang auf ihr MakeHuman-Skelett übertragen)"
    ] },
  { v: '2026-12-28.9', en: [
      "Test Lina (MakeHuman) wears black stiletto ankle boots from the free MakeHuman shoe pack (CC0) instead of the self-made pumps",
      "Test Lina moves: she stands, looks around and waves when you are in front of the shop window – the animations of today's characters are transferred to her MakeHuman skeleton while loading (first step of the switch to MakeHuman)",
      "Shower: behind the frosted glass you see a skin-coloured outline without clothes (no glasses, hat or launcher)"
    ], de: [
      "Test-Lina (MakeHuman) trägt schwarze Stiletto-Stiefeletten aus dem freien MakeHuman-Schuhpaket (CC0) statt der selbst gebauten Pumps",
      "Test-Lina bewegt sich: Sie steht, schaut sich um und winkt, wenn du vor dem Schaufenster stehst – die Bewegungen der heutigen Figuren werden beim Laden auf ihr MakeHuman-Skelett übertragen (erster Schritt des Umbaus auf MakeHuman)",
      "Dusche: Hinter dem Milchglas sieht man einen hautfarbenen Umriss ohne Kleidung (ohne Brille, Hut und Launcher)"
    ] },
  { v: '2026-12-28.8', en: [
      "The boutique is now a real shop on the ground floor of the house opposite the plaza (next to your apartment): shop windows with dress forms, sliding door, clothes rails, shelves, shoe wall, till and fitting rooms; step onto the podium in front of the mirror for the wardrobe. Test Lina stands in the right shop window",
      "New: Delgado Motors, a used-car dealer at the west end of the harbor (corner of Bayfront Avenue): seven cars from $8,900 to $46,000, press E twice at a car to buy it; your car stays where you park it, trade-in at 55 %",
      "New phone app “My car”: where your car is, route to it, have it brought to the nearest street ($80)",
      "Earn money as an UNDER driver: sit in your own car (or the Volta One), phone → UNDER → “Go online”. Passengers wait at the curb, pay by distance plus a tip for quick rides; ★ Premium rides pay more",
      "Showering takes about ten seconds now: seen from outside through frosted glass, only a blurred outline, with water and steam",
      "Fix: the sixth piece of litter on the beach (Beach Cleanup with Nele) was hidden inside a structure – it lies on the sand now",
      "Fix: at Burger Bro's Parkside the tables, sunshades and the logo mast stood on the street – they are on the pavement now"
    ], de: [
      "Die Boutique ist jetzt ein echter Laden im Erdgeschoss des Hauses gegenüber vom Platz (neben deiner Wohnung): Schaufenster mit Schneiderpuppen, Schiebetür, Kleiderstangen, Regale, Schuhwand, Kasse und Umkleiden; für den Kleiderschrank aufs Podest vor dem Spiegel treten. Die Test-Lina steht im rechten Schaufenster",
      "Neu: Delgado Motors, ein Gebrauchtwagenhändler am Westende des Hafens (Ecke Bayfront Avenue): sieben Wagen von 8.900 $ bis 46.000 $, zweimal E am Wagen kauft ihn; dein Auto bleibt, wo du es abstellst, Inzahlungnahme zu 55 %",
      "Neue Handy-App „Mein Auto“: wo dein Wagen steht, Route dorthin, an die nächste Straße bringen lassen (80 $)",
      "Geld verdienen als UNDER-Fahrer: im eigenen Auto (oder dem Volta One) sitzen, Handy → UNDER → „Online gehen“. Fahrgäste warten am Straßenrand, zahlen nach Strecke plus Trinkgeld für flotte Fahrten; ★ Premium-Fahrten bringen mehr",
      "Duschen dauert jetzt etwa zehn Sekunden: von außen durchs Milchglas gesehen, nur ein verschwommener Umriss, mit Wasser und Dampf",
      "Fehler behoben: Das sechste Müllteil am Strand (Strandputz bei Nele) lag in einem Aufbau versteckt – jetzt liegt es im Sand",
      "Fehler behoben: Bei Burger Bro's Parkside standen Tische, Sonnenschirme und der Logo-Mast auf der Straße – jetzt stehen sie auf dem Gehweg"
    ] },
  { v: '2026-12-28.7', en: [
      "Navi by mode of travel: on foot it also uses the narrow alleys between houses and cuts across squares, on the scooter it prefers streets, in a car it only uses streets",
      "New Help app: the current mission with its hint and all steps, open missions with a route, help topics and a search",
      "My scooter app: Position shows your scooter on a small map with the place (street, station, at home, valley)",
      "The scooter station in front of the penthouse moved along the street (it covered the entrance)",
      "Test: Lina as a MakeHuman model (comparison, no animations yet)"
    ], de: [
      "Navi je nach Fortbewegung: zu Fuß auch durch die schmalen Gassen zwischen den Häusern und quer über Plätze, mit dem Roller bevorzugt Straßen, im Auto nur Straßen",
      "Neue Hilfe-App: laufende Aufgabe mit Hinweis und allen Schritten, offene Aufgaben mit Route, Hilfethemen und Suche",
      "App „Mein Roller“: „Position“ zeigt den Roller auf einer kleinen Karte mit Ort (Straße, Station, zu Hause, Valley)",
      "Die Roller-Station vor dem Penthouse ist ein Stück die Straße entlang gewandert (sie verdeckte den Eingang)",
      "Test: Lina als MakeHuman-Modell (zum Vergleich, noch ohne Animation)"
    ] },
  { v: '2026-12-28.6', en: [
      "Own e-scooter: choose frame and accent colours in the app; park it at any scooter station and it plugs in by itself (blinking green display, the app shows station, battery and time until full); or take it inside at home to charge",
      "Fix: in Palmera Valley you (and your scooter) sank about 15 cm into paved areas; the navigation route to your scooter no longer jumps back to the valley gate and now follows the driveways",
      "Casa Palmera: the plot is now level (terrace, pool and carport no longer float above the slope) with a gentler driveway",
      "Wardrobe: High heels are classic black pumps now (the pointed ones are “Ankle boots”); bare legs under skirts and shorts no longer show stripes or old sock edges",
      "Rename your character in the wardrobe (✎ next to the names)",
      "Voices: all passer-by lines are recorded; in Chrome the Google voices are preferred for anything missing"
    ], de: [
      "Eigener Roller: Rahmen- und Akzentfarbe in der App wählen; an jeder Roller-Station abstellen, er steckt sich selbst an (Display blinkt grün, die App zeigt Station, Akku und „voll in …“); oder zu Hause mit reinnehmen und dort laden",
      "Fehler behoben: Im Palmera Valley sank man (und der Roller) auf gepflasterten Flächen etwa 15 cm ein; die Route zum Roller springt nicht mehr zum Talausgang zurück und folgt jetzt den Zufahrten",
      "Casa Palmera: Das Grundstück ist jetzt eben (Terrasse, Pool und Carport schweben nicht mehr über dem Hang), die Zufahrt flacher",
      "Kleiderschrank: High Heels sind jetzt klassische schwarze Pumps (die spitzen heißen „Stiefeletten“); nackte Beine unter Rock und Shorts zeigen keine Striche oder alten Sockenränder mehr",
      "Figuren umbenennen: im Kleiderschrank über ✎ neben den Namen",
      "Stimmen: Alle Sätze der Passanten sind aufgenommen; fehlt doch etwas, nimmt Chrome bevorzugt die Google-Stimmen"
    ] },
  { v: '2026-12-28.5', en: [
      "Fix: on Medium and High the picture could turn completely black or white (when the automatic performance mode switched ambient occlusion off, nothing drew the scene any more)"
    ], de: [
      "Fehler behoben: Auf Mittel und Hoch konnte das Bild komplett schwarz oder weiß werden (schaltete die Leistungsautomatik die Umgebungsverdeckung ab, zeichnete nichts mehr die Szene)"
    ] },
  { v: '2026-12-28.4', en: [
      "New real estate app: buy, sell and convert property from your phone",
      "Casa Palmera: a villa in Palmera Valley for $240,000 with pool, solar panels, wallbox and the e-car Volta One as paid upgrades",
      "The penthouse now costs $150,000; with penthouse or villa you can sell the apartment ($35,000) or convert it into an office that pays rent every morning"
    ], de: [
      "Neue Immobilien-App: Kaufen, Verkaufen und Umbauen direkt im Handy",
      "Casa Palmera: Villa im Palmera Valley für 240.000 $ mit Pool, Solaranlage, Wallbox und dem E-Auto Volta One als kostenpflichtige Ausbauten",
      "Das Penthouse kostet jetzt 150.000 $; mit Penthouse oder Villa lässt sich die Wohnung verkaufen (35.000 $) oder zum Büro umbauen, das jeden Morgen Miete bringt"
    ] },
  { v: '2026-12-28.3', en: [
      "Wardrobe: separate colours for top, bottoms and shoes (18 colours each or original); folds and patterns stay visible",
      "Wardrobe: mixed pieces fit better – the shirt hem of the trousers' outfit no longer peeks out under the new top",
      "High heels are now the real modelled heeled shoes (pointed pumps, strappy sandals, two heeled boots) instead of a stretched foot with an added heel"
    ], de: [
      "Kleiderschrank: eigene Farbe für Oberteil, Unterteil und Schuhe (je 18 Farben oder Original); Falten und Muster bleiben sichtbar",
      "Kleiderschrank: kombinierte Teile passen besser – der Hemdsaum aus dem Hosen-Outfit schaut nicht mehr unter dem neuen Oberteil hervor",
      "High Heels sind jetzt die echten, mitmodellierten Absatzschuhe (spitze Pumps, Riemchen-Sandaletten, zwei Stiefel mit Absatz) statt gestrecktem Fuß mit angesetztem Absatz"
    ] },
  { v: '2026-12-28.2', en: [
      "Performance: distant trees in Palmera Valley are drawn as a simplified version (same shape, about a quarter of the triangles); nearby trees stay detailed"
    ], de: [
      "Leistung: Ferne Bäume im Palmera Valley werden vereinfacht gezeichnet (gleiche Form, etwa ein Viertel der Dreiecke); nahe Bäume bleiben detailliert"
    ] },
  { v: '2026-12-28.1', en: [
      "Cars look less toy-like: narrower cabins that taper like real cars, larger wheels with low-profile tyres, tighter wheel arches, a crisper shoulder line",
      "Cars drive more realistically: front and rear axles follow the lane (no more jerky turning), the steering follows the road, the body dips when braking, squats when accelerating and leans out in corners – traffic, your own car and the UNDER taxi",
      "Your own car: at speed the rear slides out a little in corners instead of gripping like on rails"
    ], de: [
      "Autos wirken weniger wie Spielzeug: schmalere Fahrgastzellen, die sich wie bei echten Autos nach oben verjüngen, größere Räder mit flachen Reifen, engere Radläufe, schärfere Schulterlinie",
      "Autos fahren echter: Vorder- und Hinterachse folgen der Spur (kein ruckartiges Abbiegen mehr), der Lenkeinschlag folgt der Straße, die Karosserie nickt beim Bremsen, geht beim Anfahren hinten in die Knie und neigt sich in Kurven nach außen – im Verkehr, beim eigenen Auto und beim UNDER-Taxi",
      "Eigenes Auto: Bei Tempo schiebt das Heck in Kurven ein wenig nach, statt wie auf Schienen zu kleben"
    ] },
  { v: '2026-12-27.10', en: [
      "Five new characters to choose from: Nia, Jule and Sofia, Malik and Jonas (eleven in total)",
      "Scooter app: the Buy button for your own e-scooter is visible again",
      "No more synthetic beeping: the synthesized bird calls and crickets are gone (real gull sounds stay)",
      "Palmera Valley: footsteps sound like grass on the meadows and like stone on roads and the village square; feet no longer sink into slopes",
      "High heels: slim stiletto heel under the shoe instead of the old block shape",
      "Performance: no more blurry low-resolution fallback; when it gets slow, ambient occlusion and glow switch off first, resolution drops at most to 85 %; distant plants are hidden; fewer draw calls (carousel, traffic)",
      "Performance: on high-resolution screens (Windows scaling 125/150 %) the 'Medium' setting tries the full screen resolution once the graphics card has headroom – sharper image"
    ], de: [
      "Fünf neue Figuren zur Auswahl: Nia, Jule und Sofia, Malik und Jonas (jetzt elf)",
      "Roller-App: Der Kaufen-Knopf für den eigenen E-Roller ist wieder zu sehen",
      "Kein künstliches Piepen mehr: Die synthetischen Vogelrufe und Grillen sind raus (echte Möwen bleiben)",
      "Palmera Valley: Schritte klingen auf Wiesen nach Gras, auf Straßen und dem Dorfplatz nach Stein; Füße versinken nicht mehr am Hang",
      "High Heels: schlanker Pfennigabsatz unter dem Schuh statt der alten Blockform",
      "Leistung: Kein unscharfes Herunterrechnen mehr; wird es zäh, gehen zuerst Umgebungsverdeckung und Glüheffekt aus, die Auflösung sinkt höchstens auf 85 %; Pflanzen in der Ferne werden ausgeblendet; weniger Zeichenaufrufe (Karussell, Verkehr)",
      "Leistung: Auf hochauflösenden Bildschirmen (Windows-Skalierung 125/150 %) probiert „Mittel“ die volle Bildschirmauflösung, sobald die Grafikkarte Luft hat – schärferes Bild"
    ] },
  { v: '2026-12-27.9', en: [
      "Trailer: 38 seconds of real game scenes with music from the game radio (download/RiftCity-Trailer.mp4)"
    ], de: [
      "Trailer: 38 Sekunden echte Spielszenen mit Musik aus dem Spielradio (download/RiftCity-Trailer.mp4)"
    ] },
  { v: '2026-12-27.8', en: [
      "Beach: the sand now runs flat into the sea with wet sand and a foam line instead of a concrete edge and a railing; beach grass along the promenade",
      "Palmera Valley: tufts of grass on the meadows and along the roads, hay bales, warmer Tuscan colours on the slopes",
      "New task Beach Cleanup with Nele (east end of the beach)",
      "New task The Runaway Sheep with Farmer Toni (valley, pasture gate)",
      "The Bro's Truck now stands on the west harbor promenade (the valley entrance already has a Burger Bro's)"
    ], de: [
      "Strand: Der Sand läuft jetzt flach ins Meer aus, mit nassem Sand und Schaumlinie statt Betonkante und Geländer; Strandgras an der Promenade",
      "Palmera Valley: Grasbüschel auf den Wiesen und an den Straßen, Heuballen, wärmere Toskana-Farben an den Hängen",
      "Neue Aufgabe Strandputz bei Nele (Ostende des Strands)",
      "Neue Aufgabe Das Ausreißer-Schaf bei Bauer Toni (Valley, Weidetor)",
      "Der Bro's Truck steht jetzt an der Hafenpromenade West (am Taleingang gibt es schon einen Burger Bro's)"
    ] },
  { v: '2026-12-27.7', en: [
      "Performance: trees, palms, bushes and flowers are drawn in tiles, so only what the camera and the shadow really see is rendered (about 40 % fewer triangles per frame)",
      "Performance: valley trees with slightly less detail, nothing is drawn behind the fog any more",
      "Performance: automatic resolution – if the frame rate stays below about 40 fps, the game renders with fewer pixels and goes back up when there is headroom"
    ], de: [
      "Leistung: Bäume, Palmen, Büsche und Blumen werden in Kacheln gezeichnet, damit nur das berechnet wird, was Kamera und Schatten wirklich sehen (etwa 40 % weniger Dreiecke pro Bild)",
      "Leistung: Bäume im Valley etwas weniger detailliert, hinter dem Nebel wird nichts mehr gezeichnet",
      "Leistung: automatische Auflösung – bleibt die Bildrate unter etwa 40 fps, rendert das Spiel mit weniger Pixeln und geht wieder hoch, sobald Luft ist"
    ] },
  { v: '2026-12-27.6', en: [
      "Portal panels on facades now look built in: dark metal frame, concrete surround and a light strip",
      "The Bro's Truck moved from the park to the harbor promenade (west, on a wooden deck)",
      "Scooter stations spread across the whole city (16 instead of 8 close together)",
      "Roof parapets with rounded corners no longer have gaps you could walk through",
      "Deck chairs on the beach: the backrest now leans back",
      "Lifeguard Jo wears a red top and has a rescue buoy instead of street clothes",
      "Photo mode: B lets you walk around yourself to take a photo of your character",
      "High heels: slimmer stiletto shape"
    ], de: [
      "Portalplatten an den Fassaden wirken jetzt eingebaut: dunkler Metallrahmen, Betonfläche dahinter und ein Lichtstreifen",
      "Der Bro's Truck ist vom Park an die Hafenpromenade (West) umgezogen (auf ein Holzdeck)",
      "Roller-Stationen über die ganze Stadt verteilt (16 statt 8 eng beieinander)",
      "Dachbrüstungen mit runden Ecken haben keine Lücken mehr zum Durchlaufen",
      "Liegestühle am Strand: Die Lehne kippt jetzt nach hinten",
      "Rettungsschwimmerin Jo trägt ein rotes Shirt und hat eine Rettungsboje statt Straßenkleidung",
      "Fotomodus: Mit B gehst du um dich herum und fotografierst deine Figur",
      "High Heels: schlankere Stiletto-Form"
    ] },
  { v: '2026-12-27.5', en: [
      "Your own e-scooter: buy the Palmera Glide in the new phone app \"My scooter\" ($1,500) – twice the range, charges at home and at every station, can be called to you",
      "Carousel in the middle of the park: $3 per ride",
      "Launcher battery: each portal costs 1 %; when empty the launcher keeps working in power-saving mode (slower). Charge at the SUNNY charger at any scooter station ($15) or overnight in bed",
      "The fridge runs empty after six snacks (+20 % each) – order groceries for $20",
      "New photos on the photo wall are prints for $5",
      "Luna the dog no longer runs through the Burger Bro's"
    ], de: [
      "Eigener E-Scooter: den Palmera Glide in der neuen Handy-App „Mein Roller“ kaufen (1.500 $) – doppelte Reichweite, lädt zu Hause und an jeder Station, lässt sich herholen",
      "Karussell mitten im Park: 3 $ pro Fahrt",
      "Werfer-Akku: Jedes Portal kostet 1 %; leer läuft der Werfer im Sparmodus weiter (langsamer). Laden an der SUNNY-Ladesäule jeder Roller-Station (15 $) oder über Nacht im Bett",
      "Der Kühlschrank ist nach sechs Snacks (je +20 %) leer – Lebensmittel für 20 $ bestellen",
      "Neue Fotos an der Fotowand sind Abzüge für 5 $",
      "Hündin Luna läuft nicht mehr durch den Burger Bro's"
    ] },
  { v: '2026-12-27.4', en: [
      "Bro's Truck: a small burger van with an open hatch, tables and guests in the park (west part, by the path)",
      "Guests now sit at the tables in every Burger Bro's",
      "Park: new challenges – Park Lap with Kim (ten rings around the park) and Hide and Seek with Emil (find three kids)",
      "More people in the park: chatting on the paths, taking selfies, looking at the pond"
    ], de: [
      "Bro's Truck: kleiner Burger-Wagen mit offener Klappe, Tischen und Gästen im Park (Westteil, am Weg)",
      "In jedem Burger Bro's sitzen jetzt Gäste an den Tischen",
      "Park: neue Aufgaben – Parkrunde mit Kim (zehn Ringe rund um den Park) und Verstecken mit Emil (drei Kinder finden)",
      "Mehr Leute im Park: Plaudern am Weg, Selfies, Blick auf den Teich"
    ] },
  { v: '2026-12-27.3', en: [
      "High heels: the spike now sits right under the visible heel of the shoe and moves rigidly with the foot; the toe box no longer flaps",
      "Penthouse window: traffic, passers-by, dogs and birds are now visible outside",
      "Roof terrace: sunshade to put up and close; nap on the lounger only in the shade when the sun shines; in the evening and at night sleep is shorter than in bed (check the weather app first)",
      "Weather app depends on the time of day",
      "Photos in the phone: view large and delete (tap twice)",
      "Step counter archives itself every morning at 6 am",
      "Shower and coffee give back only 10–14 % power",
      "Luna the dog now romps on the meadow instead of in the sandpit"
    ], de: [
      "High Heels: Der Absatz sitzt jetzt direkt unter der sichtbaren Ferse des Schuhs und bewegt sich starr mit dem Fuß; die Zehenbox flattert nicht mehr",
      "Penthouse-Fenster: Draußen sieht man jetzt Verkehr, Passanten, Hunde und Vögel",
      "Dachterrasse: Sonnenschirm zum Aufstellen und Zuklappen; Nickerchen auf der Liege bei Sonne nur im Schatten; abends und nachts ist der Schlaf kürzer als im Bett (vorher in die Wetter-App schauen)",
      "Wetter-App hängt von der Tageszeit ab",
      "Fotos im Handy: groß ansehen und löschen (zweimal tippen)",
      "Schrittzähler archiviert sich jeden Morgen um 6 Uhr selbst",
      "Duschen und Kaffee bringen nur noch 10–14 % Kraft",
      "Hündin Luna tobt jetzt auf der Wiese statt im Sandkasten"
    ] },
  { v: '2026-12-27.2', en: [
      "Valley pasture moved off the car park onto the meadow slope next to the entrance square; sheep and cows rebuilt with soft, woolly and spotted shapes",
      "The colourful balls in the valley were wildflowers – now real little flowers with stems",
      "Footsteps match the ground: grass and sand sound soft, road and paths stony, wood floors wooden; in the valley the road sounds different from the meadow",
      "Jumping in the valley no longer throws you back when you land on a slope",
      "Steps app: reset the counter, the old count goes into an archive",
      "Gulls now use real recordings"
    ], de: [
      "Weide im Valley vom Parkplatz auf den Wiesenhang neben dem Platz am Eingang verlegt; Schafe und Kühe neu gebaut, weich, wollig und gefleckt",
      "Die bunten Kugeln im Valley waren Wildblumen – jetzt echte kleine Blumen mit Stiel",
      "Schritte passen zum Untergrund: Gras und Sand klingen weich, Straße und Wege steinig, Holzböden nach Holz; im Valley klingt die Straße anders als die Wiese",
      "Springen im Valley wirft dich bei der Landung am Hang nicht mehr zurück",
      "Schritte-App: Zählung zurücksetzen, der alte Stand landet im Archiv",
      "Möwen rufen jetzt mit echten Aufnahmen"
    ] },
  { v: '2026-12-27.1', en: [
      "Palmera Valley redone: umbrella pines, olive groves and a cypress avenue along the road instead of toy-like cones; soft, irregular foliage with shading; hedge-like vine rows, natural rocks; dry and lush patches in the grass and gravel shoulders along the road; driveways now start at the edge of the road instead of in the middle",
      "Afternoon nap only gives +35 power; a full night's sleep still fills it up"
    ], de: [
      "Palmera Valley neu gestaltet: Pinien, Olivenhaine und eine Zypressen-Allee an der Straße statt Spielzeug-Kegeln; weiches, unregelmäßiges Laub mit Schattierung; Weinreben als Hecken, natürliche Felsen; trockene und saftige Flecken im Gras und Schotterbankett an der Straße; Zufahrten beginnen am Straßenrand statt in der Straßenmitte",
      "Nickerchen am Nachmittag bringt nur noch +35 Kraft; ein Nachtschlaf füllt sie weiter ganz auf"
    ] },
  { v: '2026-12-26.20', en: [
      "High heels: now closed shoes (the old model was an open flat with the bare foot showing)",
      "Mirror selfies are taken from the character's phone into the mirror (portrait), with the phone held up – no more over-the-shoulder shot",
      "Penthouse: the photo wall now hangs above the big TV instead of behind it",
      "Gull calls much rarer and softer (they sounded like constant beeping on the beach)"
    ], de: [
      "High Heels: jetzt geschlossene Schuhe (das alte Modell war ein offener Ballerina mit nacktem Fuß)",
      "Spiegel-Selfies entstehen aus Sicht des Handys in den Spiegel (Hochformat), die Figur hält das Handy hoch – kein Schulterblick mehr",
      "Penthouse: Die Fotowand hängt jetzt über dem großen Fernseher statt dahinter",
      "Möwenrufe viel seltener und leiser (klang am Strand wie Dauerpiepen)"
    ] },
  { v: '2026-12-26.19', en: [
      "Penthouse: a real spiral staircase with railing up to a roof hatch (no more bookshelf look)",
      "Rounded roofs: the parapets are now solid everywhere – no more walking through them and falling off",
      "Glitch fix: if you slip through the ground (e.g. right after a portal), you are put back on your feet instead of a 'splash' death; real water still counts"
    ], de: [
      "Penthouse: eine echte Wendeltreppe mit Geländer hoch zur Dachluke (sieht nicht mehr aus wie ein Bücherregal)",
      "Runde Dächer: Die Brüstungen sind jetzt überall fest – kein Durchlaufen und Runterfallen mehr",
      "Glitch behoben: Wer durch den Boden rutscht (z. B. direkt nach einem Portal), wird wieder auf die Füße gestellt statt „Ab ins Wasser“; echtes Wasser zählt weiter"
    ] },
  { v: '2026-12-26.18', en: [
      "Duo-Lab 'Synchron' (C3) can now be played solo too: take lane A, SUNNY opens each door for 6.5 seconds after your switch, at the end the crate goes through the fence to lane B while you hold the green switch"
    ], de: [
      "Duo-Labor „Synchron“ (K3) jetzt auch allein spielbar: Bahn A nehmen, SUNNY öffnet jede Tür nach deinem Schalter für 6,5 Sekunden, zum Schluss muss die Kiste durchs Gitter auf Bahn B, während du den grünen Schalter hältst"
    ] },
  { v: '2026-12-26.17', en: [
      "Penthouse: real view out of the window (the city is drawn live from the tower and shifts as you move, no more flat picture), mirror twice as big, much bigger TV, a mirror in the bathroom"
    ], de: [
      "Penthouse: echter Blick aus dem Fenster (die Stadt wird live vom Turm aus gezeichnet und verschiebt sich beim Herumgehen, kein flaches Bild mehr), Spiegel doppelt so groß, deutlich größerer Fernseher, Spiegel im Bad"
    ] },
  { v: '2026-12-26.16', en: [
      "Walking gets a little brisker the longer you walk (still a walk, no jogging)",
      "Construction site garage: the roller door now always opens from the inside – nobody gets locked in any more",
      "Duo-Lab 'Control Room' (C2) can now be played solo: SUNNY steers on her own timer – bridges, laser grid and shutter switch on and off in turn, a countdown shows when to go",
      "Look around your character in the shoulder view: now hold the mouse wheel button or B (Ctrl stays crouch); new key in the key bindings",
      "If you own the penthouse, 'Continue' starts there"
    ], de: [
      "Duo-Labor „Kontrollraum“ (K2) jetzt auch allein spielbar: SUNNY steuert nach ihrem eigenen Takt – Brücken, Lasergitter und Schott gehen im Wechsel an und aus, ein Countdown zeigt, wann es losgeht",
      "Figur umkreisen in der Schulteransicht: jetzt Mausrad-Taste oder B halten (Strg bleibt Ducken); eigene Taste in der Tastenbelegung",
      "Mit gekauftem Penthouse beginnt „Fortsetzen“ im Penthouse",
      "Wer länger geht, wird allmählich etwas flotter (bleibt aber Gehen, kein Joggen)",
      "Garage auf der Baustelle: Das Rolltor geht von innen jetzt immer auf – niemand wird mehr eingesperrt"
    ] },
  { v: '2026-12-26.13', en: [
      "Walking is now a brisk walk, Shift runs (fast run instead of a jog); in the shoulder view the whole body turns into the running direction – no more twisted legs",
      "High heels fixed (wardrobe and everywhere): the shoe's own small heel is gone, the new heel is one clean piece",
      "Passers-by now and then flirt with the female characters (nice compliments, nothing pushy)",
      "Children: four Rocketbox kids play tag at the new playground (swings, slide, sandbox, seesaw) and on the beach; six new passer-by models, Mr. Huber is now a real gardener",
      "Dogs redone: breeds (golden retriever, labrador, shepherd, terrier), fur shading, knees, floppy ears, panting tongue, bending tail",
      "Birds: ducks with four ducklings on the new duck pond in the park, pigeons on the square that fly up when you come close, gulls on the beach and at the harbour",
      "Palmera Valley: pasture at the entrance with sheep and cows, fence, shelter, trough and hay bales; roads lie flat on the ground, lake loop, driveways, turnaround with pier, rails, rocks and wildflowers",
      "Beach: lifeguard tower, surfboards, sandcastle, towels with a beach ball, shower, shells and starfish; ambient sounds (surf, wind, crickets at night)",
      "New side jobs: 'Ball on the Roof' (Sabine at the playground) and 'Feeding the Ducks' (Granny Gerda at the duck pond)"
    ], de: [
      "Gehen ist jetzt zügiges Gehen, Umschalt rennt (schnelles Laufen statt Joggen); in der Schulteransicht dreht sich die ganze Figur in die Laufrichtung – keine verdrehten Beine mehr",
      "High Heels repariert (Kleiderschrank und überall): der kleine eigene Absatz des Schuhs ist weg, der neue Absatz ist ein sauberes Stück",
      "Passanten flirten ab und zu mit den Spielerinnen (nette Komplimente, nichts Aufdringliches)",
      "Kinder: vier Rocketbox-Kinder spielen Fangen auf dem neuen Spielplatz (Schaukel, Rutsche, Sandkasten, Wippe) und am Strand; sechs neue Passanten-Modelle, Herr Huber ist jetzt ein echter Gärtner",
      "Hunde neu gebaut: Rassen (Golden Retriever, Labrador, Schäferhund, Terrier), Fellschattierung, Kniegelenke, Schlappohren, hechelnde Zunge, biegsamer Schwanz",
      "Vögel: Enten mit vier Küken auf dem neuen Ententeich im Park, Tauben auf dem Platz, die auffliegen, wenn man näher kommt, Möwen am Strand und am Hafen",
      "Palmera Valley: Weide am Taleingang mit Schafen und Kühen, Zaun, Unterstand, Tränke und Heuballen; Straßen liegen eben auf, Seerunde, Einfahrten, Wendeplatz mit Steg, Leitplanken, Felsen und Wildblumen",
      "Strand: Rettungsturm, Surfbretter, Sandburg, Strandtücher mit Wasserball, Dusche, Muscheln und Seesterne; Umgebungsgeräusche (Brandung, Wind, nachts Grillen)",
      "Neue Nebenaufgaben: „Ball auf dem Dach“ (Sabine am Spielplatz) und „Enten füttern“ (Oma Gerda am Ententeich)"
    ] },
  { v: '2026-12-26.12', en: [
      "Penthouse: exit no longer behind the kitchen (kitchen moved to the east wall), new bathroom with shower, stairs up to a real roof terrace on the 40 m tower",
      "Roof terrace with loungers, hot tub, string lights and a 22 m portal pillar with panels on all four sides; panels at the foot of the tower too",
      "After buying the penthouse you can sell the old apartment ($9,000)",
      "Apartment: sofa and coffee table moved apart, you can walk between them",
      "Ring run moved to the east beach (eleven rings, past the lighthouse)",
      "Quest givers spread over the city: harbor, park, beach, in front of the hotel",
      "New: Gnome Hunt in the park (Mr. Huber) and Ice Cream Run on the beach (Jo)",
      "Four dogs in the park, on the beach and on the plaza – pet them all",
      "Portal Hoops: aim assist with a dotted arc, the ball comes back to you",
      "Rooftop courier: green goal beacon, step-by-step instructions, frames on the panels",
      "Smoother with portals: portal views only compute what is inside the portal frame, skeletons once per frame",
      "High heels and boots: matte heels in the shoe's colour, no seams under wide trousers"],
    de: [
      "Penthouse: Der Ausgang liegt nicht mehr hinter der Küche (Küche an der Ostwand), neues Bad mit Dusche, Treppe hoch zu einer echten Dachterrasse auf dem 40-m-Turm",
      "Dachterrasse mit Liegen, Whirlpool, Lichterkette und einer 22 m hohen Portalsäule mit Platten auf allen vier Seiten; dazu Platten unten am Turm",
      "Nach dem Penthouse-Kauf kann man die alte Wohnung verkaufen (9.000 $)",
      "Wohnung: Sofa und Couchtisch auseinander, man kann dazwischen durchlaufen",
      "Ringlauf jetzt am Oststrand (elf Ringe, am Leuchtturm vorbei)",
      "Auftraggeber über die Stadt verteilt: Hafen, Park, Strand, vor dem Hotel",
      "Neu: Zwergenjagd im Park (Herr Huber) und Eis-Lieferung am Strand (Jo)",
      "Vier Hunde im Park, am Strand und am Platz – alle streicheln",
      "Portal-Korb: Wurfhilfe mit gepunkteter Bahn, der Ball kommt zu dir zurück",
      "Dachkurier: grüne Ziel-Lichtsäule, Schritt-für-Schritt-Anleitung, Rahmen auf den Platten",
      "Flüssiger mit Portalen: Portal-Ansichten rechnen nur noch, was im Portalrahmen zu sehen ist, Skelette einmal pro Bild",
      "High Heels und Stiefel: matte Absätze in der Schuhfarbe, keine Nähte unter weiten Hosen"] },
  { v: '2026-12-26.11', en: [
      "Wardrobe: mixed clothes fit much better – tight trousers and bare legs go into the boots, wide trousers fall over them, skirt-and-boots outfits get bare calves with heels, no more torn seams",
      "High heels and high-heel boots: less pointed feet, sturdier heels sitting right under the heel",
      "Rooftop rally: step-by-step instructions and glowing frames on the two panels for each step",
      "Bank job: two police cars instead of three, they come from further away, are a bit slower and no longer ram you; the hideout has a green ring with a light beam",
      "“Lights on!”: the panel at the mast base now takes portals",
      "More portal panels in the narrow alleys of the city",
      "Phone: the photo wall shows as many places as frames hang at home (6, penthouse 8) and which ones are taken",
      "Loading screen: the menu only appears when the game is ready"],
    de: [
      "Kleiderschrank: Kombinierte Kleidung sitzt viel besser – enge Hosen und nackte Beine stecken im Stiefel, weite Hosen fallen darüber, Rock-mit-Stiefel-Outfits bekommen mit Heels nackte Waden, keine zerrissenen Nähte mehr",
      "High Heels und Stiefel mit Absatz: weniger überstreckte Füße, kräftigere Absätze genau unter der Ferse",
      "Dach-Rallye: Schritt-für-Schritt-Anleitung und Leuchtrahmen auf den zwei Platten für jeden Schritt",
      "Bankraub: zwei statt drei Streifenwagen, sie kommen von weiter weg, sind etwas langsamer und rammen dich nicht mehr; das Versteck hat einen grünen Ring mit Lichtsäule",
      "„Licht an!“: Die Platte am Mastsockel nimmt jetzt Portale an",
      "Mehr Portalplatten in den schmalen Gassen der Stadt",
      "Handy: Die Fotowand zeigt so viele Plätze, wie Rahmen hängen (Wohnung 6, Penthouse 8), und welche belegt sind",
      "Ladebildschirm: Das Menü erscheint erst, wenn das Spiel bereit ist"] },
  { v: '2026-12-26.10', en: [
      "Mirror: model poses – hand on hip, hands on hips, over the shoulder, arms crossed, fixing the glasses",
      "Fireworks: bigger, closer and more colourful"],
    de: [
      "Spiegel: Modelposen – Hand an der Hüfte, Hände in die Hüften, Schulterblick, Arme verschränkt, Brille richten",
      "Feuerwerk: größer, näher und bunter"] },
  { v: '2026-12-26.9', en: [
      "The SUNNY airship circles over the city and the bay (at night with a glowing hull)",
      "Every night from 10 to 11 pm: fireworks over the bay – best seen from the beach or the Palmera Tower",
      "Inside buildings you can still zoom out to the shoulder view with the mouse wheel"],
    de: [
      "Das SUNNY-Luftschiff kreist über Stadt und Bucht (nachts mit leuchtender Hülle)",
      "Jede Nacht von 22 bis 23 Uhr: Feuerwerk über der Bucht – am schönsten vom Strand oder vom Palmera Tower",
      "In Gebäuden kannst du mit dem Mausrad weiterhin in die Schulteransicht herauszoomen"] },
  { v: '2026-12-26.8', en: [
      "Continuing a saved game now starts in your apartment",
      "Inside buildings (home, Burger Bro's, Sungate test center) the camera switches to first person automatically and back outside (setting “Camera switches automatically”)",
      "Mirror at home: “Pose in front of the mirror” – turn with the mouse or A/D, eight poses, mirror selfie straight into the photo album",
      "Photo wall: in the phone's photo app you choose which photo hangs on which of the 8 places; photos on the wall are kept in the album",
      "Home gadgets: light switch by the door, espresso machine (+25 % power), TV with four channels (SUNNY TV, Palmera Weather, Portal Kitchen, RIFT FM)"],
    de: [
      "Weiterspielen mit Spielstand beginnt jetzt in deiner Wohnung",
      "In Gebäuden (Wohnung, Burger Bro's, Sungate-Testzentrum) schaltet die Kamera automatisch in die Ich-Ansicht und draußen wieder zurück (Einstellung „Kamera wechselt automatisch“)",
      "Spiegel zu Hause: „Vor dem Spiegel posen“ – mit Maus oder A/D drehen, acht Posen, Spiegel-Selfie direkt ins Fotoalbum",
      "Fotowand: In der Foto-App im Handy wählst du, welches Foto auf welchem der 8 Plätze hängt; Fotos an der Wand bleiben im Album",
      "Spielereien zu Hause: Lichtschalter an der Tür, Espressomaschine (+25 % Kraft), Fernseher mit vier Sendern (SUNNY TV, Palmera-Wetter, Portal-Küche, RIFT FM)"] },
  { v: '2026-12-26.7', en: [
      "Time of day: the clock now runs through the whole day (one game day = 72 minutes) – bright day with blue sky, golden evening, night with stars and street lights, with smooth transitions",
      "Bed: from 8 pm to 3 am you sleep until 10 am the next morning, from 3 am to 3 pm you take a 2-hour nap, otherwise you're not tired",
      "Wardrobe (women): new shoes “High heels” and “High-heel boots” under Shoes",
      "Fixed an error that could occur when changing outfits quickly"],
    de: [
      "Tageszeit: Die Uhr läuft jetzt durch den ganzen Tag (ein Spieltag dauert 72 Minuten) – heller Tag mit blauem Himmel, goldener Abend, Nacht mit Sternen und Laternen, mit weichen Übergängen",
      "Bett: Von 20 bis 3 Uhr schläfst du bis 10 Uhr morgens, von 3 bis 15 Uhr machst du ein Nickerchen von 2 Stunden, sonst bist du nicht müde",
      "Kleiderschrank (Frauen): neue Schuhe „High Heels“ und „Stiefel mit hohem Absatz“ unter Schuhe",
      "Fehler behoben, der beim schnellen Umziehen auftreten konnte"] },
  { v: '2026-12-26.6', en: [
      "Fixed: if a control had only one key (e.g. Crouch only on left Ctrl), your character kept hopping",
      "Wardrobe with tabs (no more scrolling): Outfit, Top, Bottoms, Shoes, Head, Glasses, Hair, Colour, Launcher – tops, bottoms and shoes can now be mixed from all outfits",
      "Business outfit (women) now has closed pumps",
      "Crouch-walking moves the legs",
      "First-person view: no more broken arms and torso at the bottom of the screen while walking with the launcher put away",
      "UNDER: the car pulls up at the kerb of the nearest street, you get in with E, and at the destination you get out at the kerb while the car drives on along the street. Rides cost money now (the first one is free)",
      "Burger Bro's: meals ($9) and Rift Cola ($3) cost money; sleeping at home still refills your power for free",
      "Scooter batteries run down faster and are not always full",
      "Mirrors at home in full screen resolution",
      "Version shown in the pause menu and settings, F9 shows debug values, new button “Reset everything” in the settings"],
    de: [
      "Behoben: Hatte eine Aktion nur eine Taste (z. B. Ducken nur auf Strg links), hüpfte die Figur dauernd",
      "Kleiderschrank mit Reitern (kein Scrollen mehr): Outfit, Oberteil, Unterteil, Schuhe, Kopf, Brille, Haare, Farbe, Launcher – Oberteil, Unterteil und Schuhe lassen sich aus allen Outfits mischen",
      "Business-Outfit (Frauen) mit geschlossenen Pumps",
      "Beim geduckten Gehen bewegen sich die Beine",
      "Ich-Ansicht: keine kaputten Arme und kein Torso mehr am unteren Bildrand, wenn man mit weggestecktem Launcher geht",
      "UNDER: Der Wagen hält am Rand der nächsten Straße, mit E steigst du ein, am Ziel steigst du am Straßenrand aus und der Wagen fährt auf der Straße weiter. Fahrten kosten jetzt Geld (die erste ist gratis)",
      "Burger Bro's: Bro-Menü (9 $) und Rift-Cola (3 $) kosten Geld; zu Hause schlafen füllt die Kraft weiter umsonst auf",
      "Scooter-Akkus sind schneller leer und nicht immer voll",
      "Spiegel zu Hause in voller Bildschirmauflösung",
      "Version im Pausenmenü und in den Einstellungen, F9 zeigt Messwerte, neuer Knopf „Alles zurücksetzen“ in den Einstellungen"] },
  { v: '2026-12-26.5', en: ["Walking sideways and backwards is calm again: the legs no longer flip back and forth (that looked like constant hopping)"],
    de: ["Seitwärts und rückwärts laufen ist wieder ruhig: Die Beine springen nicht mehr hin und her (das sah aus wie dauerndes Hüpfen)"] },
  { v: '2026-12-26.4', en: [
      "Palmera Valley: through the new gate in the north wall (Neon Street) Valley Road winds up a valley with real hills – villas with pools, a vineyard, the PALMERA VALLEY sign, a radio mast, a lake with a lookout, Burger Bro's and a scooter station at the entrance",
      "Four new side jobs in the valley: Hill Climb (Tina), Shake Express (Earl at Burger Bro's), Grape Harvest (Rosa) and Lights On! (Mr. Brandt, with portals)",
      "Cars: press E next to a car in traffic to take it over (the driver is not amused), E gets you out again, the car stays parked",
      "Phone: new UNDER app – pick a destination, a car picks you up and drops you off (a few dollars, the first rides are free)",
      "Palmera Tower moved onto the lawn in the park (no longer on the sand road)",
      "Rift City.exe 1.3: brings the game window to the front after starting",
      "Fix: leaving the pause menu with Esc no longer switches to the jittery fallback mouse control – a click into the picture turns mouse look back on"
    ], de: [
      "Palmera Valley: Durch das neue Tor in der Nordmauer (Neon Street) schlängelt sich die Valley Road in ein Tal mit echten Hügeln – Villen mit Pool, Weinberg, PALMERA-VALLEY-Schriftzug, Funkmast, See mit Aussichtspunkt, am Eingang Burger Bro's und eine Scooter-Station",
      "Vier neue Nebenaufgaben im Tal: Bergrennen (Tina), Shake-Express (Earl bei Burger Bro's), Weinlese (Rosa) und Licht an! (Herr Brandt, mit Portalen)",
      "Autos: Mit E neben einem Auto im Verkehr übernimmst du es (der Fahrer ist nicht begeistert), mit E steigst du wieder aus, der Wagen bleibt stehen",
      "Handy: neue App UNDER – Ziel wählen, ein Wagen holt dich ab und bringt dich hin (ein paar Dollar, die ersten Fahrten gehen aufs Haus)",
      "Palmera Tower steht jetzt auf der Wiese im Park (nicht mehr auf dem Sandweg)",
      "Rift City.exe 1.3: holt das Spielfenster nach dem Start in den Vordergrund",
      "Behoben: Wer das Pausenmenü mit Esc verlässt, landet nicht mehr in der zappeligen Ersatz-Maussteuerung – ein Klick ins Bild schaltet die Maussteuerung wieder ein"
    ] },
  { v: '2026-12-26.3', en: [
      "Palmera Tower at the east end of the beach: the tallest tower in Rift City, 100 m. Elevator at the entrance, observation deck with two binoculars: they show the sun coins as golden beams (and on your map).",
      "Phone: Photos app with your photo album. The Burger Bro's app is now a branch finder (distance and route for the navi).",
      "Burger Bro's: still 4 branches, now spread across the city (two of them on Flamingo Street in the north), shown on the map",
      "E-scooters: stations moved off the road onto the sidewalk; when cornering you lean into the curve",
      "Settings: invert mouse-wheel zoom. Esc goes back one menu level (in the pause menu: back to the game).",
      "Walking diagonally: legs turn into the walking direction, upper body keeps aiming; walking backwards steps backwards",
      "Update notice while playing: SUNNY tells you when there is a new version, and the pause menu shows “Load update now” (your progress stays)",
      "Photo Safari: the RIFT FM photo is now taken from the plaza across the street (not right in front of the wall)"
    ], de: [
      "Palmera Tower am Ostende des Strands: der höchste Turm in Rift City, 100 m. Aufzug am Eingang, Aussichtsplattform mit zwei Ferngläsern: Sie zeigen die Sonnenmünzen als goldene Lichtsäulen (und auf der Karte).",
      "Handy: Foto-App mit deinem Fotoalbum. Die Burger-Bro's-App ist jetzt ein Filialfinder (Entfernung und Route fürs Navi).",
      "Burger Bro's: weiterhin 4 Filialen, jetzt über die Stadt verteilt (zwei an der Flamingo Street im Norden), auf der Karte eingezeichnet",
      "E-Scooter: Stationen von der Fahrbahn auf den Gehweg; in der Kurve neigt man sich jetzt hinein",
      "Einstellungen: Mausrad-Zoom umkehrbar. Esc geht eine Menüebene zurück (im Pausenmenü: zurück ins Spiel).",
      "Schräg laufen: Beine drehen in die Laufrichtung, der Oberkörper zielt weiter; rückwärts läuft man echte Schritte rückwärts",
      "Update-Hinweis beim Spielen: SUNNY sagt Bescheid, wenn es eine neue Version gibt, im Pausenmenü steht dann „Update jetzt laden“ (Spielstand bleibt)",
      "Fotosafari: Das RIFT-FM-Foto macht man jetzt vom Platz aus über die Straße (nicht mehr direkt vor der Wand)"
    ] },
  { v: '2026-12-26.2', en: [
      "Power meter (Linus's idea): sprinting and jumping cost power – at 0 % you can only walk. Refuel at Burger Bro's (counter, order terminal, drinks) or at home (fridge, bed). Can be switched off in the settings.",
      "Burger Bro's logo: cap closed all round, smoother picture, lettering follows the banner"
    ], de: [
      "Kraft-Pegel (Idee von Linus): Rennen und Springen kosten Kraft – bei 0 % geht nur noch Gehen. Auftanken bei Burger Bro's (Theke, Bestell-Terminal, Getränke) oder zu Hause (Kühlschrank, Bett). In den Einstellungen abschaltbar.",
      "Burger-Bro's-Logo: Cap rundum geschlossen, glatteres Bild, Schriftzug folgt dem Band"
    ] },
  { v: '2026-12-26.1', en: [
      "Burger Bro's: four restaurants to walk into, delivery vans in traffic, order flyers everywhere",
      'Bank heist: drive the getaway car, shake off the Palmera Bay Police (sirens and lights), park in the hideout',
      'Phone: J takes it in your hand – tap apps with the mouse (notes, navigation, radio, camera, weather, steps …)',
      'Launcher: X puts it away (it comes back when you click) – people keep asking what that thing is',
      'E-scooter: hands on the handlebar, launcher on your back, battery runs low and charges at the stations',
      'Camera: zoom out of first person into the shoulder view and back with the mouse wheel; scooter and waving switch automatically',
      'Speech bubbles sit just above the head and stay on screen',
      'Voices: natural online voices for passers-by if the browser has them (e.g. Edge); no more children in the background noise',
      'Multiplayer: “Search the home network” finds running games',
      'Missions: every instruction also appears as a subtitle',
      'Characters: no more see-through gaps at the neck and on hems; Lina with long, straight blonde hair',
      'Smoother graphics, compact controls window, this update notice'
    ], de: [
      "Burger Bro's: vier Filialen zum Reingehen, Lieferwagen im Verkehr, Bestell-Flyer überall",
      'Bankraub: Fluchtwagen fahren, die Palmera Bay Police abhängen (Sirenen und Blaulicht), im Versteck parken',
      'Handy: J nimmt es in die Hand – Apps mit der Maus antippen (Notizen, Navi, Radio, Kamera, Wetter, Schritte …)',
      'Launcher: X steckt ihn weg (beim Klicken kommt er wieder) – die Leute fragen ständig, was das ist',
      'E-Scooter: Hände am Lenker, Launcher auf dem Rücken, Akku wird leer und lädt an den Stationen',
      'Kamera: mit dem Mausrad aus der Ich-Ansicht in die Schulteransicht zoomen und zurück; Scooter und Winken schalten automatisch',
      'Sprechblasen sitzen knapp über dem Kopf und bleiben im Bild',
      'Stimmen: natürliche Online-Stimmen für Passanten, wenn der Browser sie hat (z. B. Edge); keine Kinder mehr im Hintergrundlärm',
      'Mehrspieler: „Im Heimnetz suchen“ findet laufende Spiele',
      'Aufgaben: Jede Anweisung erscheint auch als Untertitel',
      'Figuren: keine durchsichtigen Stellen mehr an Hals und Säumen; Lina mit langen, glatten, blonden Haaren',
      'Flüssigere Grafik, kompakte Tastenbelegung, dieser Update-Hinweis'
    ] }
];
const verNewer = (a, b) => String(a).localeCompare(String(b), 'en', { numeric: true }) > 0;
function showNews() {
  // wer schon vor dem Update-Hinweis gespielt hat (Spielstand vorhanden), sieht die Neuerungen auch
  const seen = store.get('seenVersion', null) || (store.get('progress', null) ? '0' : null), box = $('news');
  $('verTag').textContent = 'Version ' + VERSION;
  verLine();
  if (seen && verNewer(VERSION, seen)) {
    const list = CHANGES.filter(c => verNewer(c.v, seen)).flatMap(c => settings.lang === 'de' ? c.de : c.en);
    box.innerHTML = `<h3>${L('Updated to version ', 'Aktualisiert auf Version ')}${esc(VERSION)}</h3><ul>${list.map(t => `<li>${esc(t)}</li>`).join('')}</ul><button class="btn" id="newsOk">${L('Got it', 'Alles klar')}</button>`;
    box.classList.remove('hide'); $('newsOk').onclick = () => box.classList.add('hide');
  }
  store.set('seenVersion', VERSION);
  // Lokale Kopie (z. B. aus einer ZIP mit eigenem LAN-Server): online nachsehen, ob es schon eine neuere Version gibt
  if (location.hostname !== 'cappy0815.github.io' && location.protocol !== 'file:') {
    fetch('https://cappy0815.github.io/riftcity/version.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {
      if (!j || !j.version || !verNewer(j.version, VERSION)) return;
      const n = document.createElement('div'); n.className = 'newer';
      n.innerHTML = `${L('A newer version is available: ', 'Es gibt eine neuere Version: ')}<b>${esc(j.version)}</b> · <a href="https://cappy0815.github.io/riftcity/" target="_blank" rel="noopener">${L('play online', 'online spielen')}</a> · <a href="https://cappy0815.github.io/riftcity/download/RiftCity-Einfach.zip" target="_blank" rel="noopener">${L('download ZIP', 'ZIP laden')}</a>`;
      $('pTitle').insertBefore(n, $('pTitle').querySelector('.foot'));
    }).catch(() => { });
  }
}

// Während des Spielens: alle 10 Minuten nachsehen, ob online eine neuere Version liegt. Dann sagt SUNNY Bescheid,
// und im Pausenmenü erscheint „Update jetzt laden“ (Spielstand bleibt; die EXE holt dabei die neuen Dateien).
const UPD = { t: 120, known: null };
function updateWatch(dt) {
  if ((UPD.t -= dt) > 0 || UPD.known) return;
  UPD.t = 600;
  if (location.hostname !== 'cappy0815.github.io' && !LAUNCHER) return;   // nur dort, wo ein Neuladen das Update auch bringt
  fetch('https://cappy0815.github.io/riftcity/version.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {
    if (!j || !j.version || !verNewer(j.version, VERSION)) return;
    UPD.known = j.version; $('bUpdate').classList.remove('hide');
    if (sessionStorage.getItem('rcUpdTried') === j.version) { toast(L('The update arrives the next time you start Rift City.', 'Das Update kommt beim nächsten Start von Rift City.')); return; }
    sunny.queue = { line: SUNNY_LINES.update[0], t: 0.5, force: true };
  }).catch(() => { });
}
$('bUpdate').onclick = () => {
  saveProgress(); saveSettings(); sessionStorage.setItem('rcUpdTried', UPD.known || '');
  const go = () => location.reload();
  if (LAUNCHER) fetch('/__refresh', { cache: 'no-store' }).catch(() => { }).finally(go); else go();
};
