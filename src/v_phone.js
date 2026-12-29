// ===================================================================
// Teil V: Handy mit Apps. Die Handy-Taste nimmt es in die Hand (Maus wird
// frei): Apps antippen, mit dem Mausrad scrollen, nochmal drücken (oder Esc,
// Klick ins Spiel) legt es weg. Am Bildrand zeigt es die zuletzt gewählte App.
// Das Navi zeigt die Karte in Fahrtrichtung, führt über die Straßen zum
// aktuellen Ziel (oder zur nächsten offenen Aufgabe) und sagt die nächste
// Abbiegung mit Straßennamen an.
// ===================================================================
const PHONE = { hand: false, view: null, route: null, routeT: 0, goalKey: '', nav: null };
function phoneMode() { return settings.phone || (settings.notes === false ? 'off' : 'notes'); }
const PH_APPS = [
  ['notes', ['Notes', 'Notizen'], '#ffc93c', '<path d="M7 4h10a2 2 0 0 1 2 2v13l-4 3H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="#fff"/><path d="M8 9h8M8 12.5h8M8 16h5" stroke="#d9a400" stroke-width="1.8" stroke-linecap="round"/>'],
  ['navi', ['Navigation', 'Navi'], '#2f8cff', '<path d="M12 3l7 18-7-4-7 4z" fill="#fff"/>'],
  ['help', ['Help', 'Hilfe'], '#7c5cff', '<circle cx="12" cy="12" r="8.5" fill="none" stroke="#fff" stroke-width="2.2"/><path d="M9.4 9.6a2.7 2.7 0 1 1 3.9 2.4c-.9.5-1.3 1-1.3 2v.6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="17.4" r="1.3" fill="#fff"/>'],
  ['ask', ['SUNNY Chat', 'SUNNY Chat'], '#ff9f1c', '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 3.6V16h0A2.5 2.5 0 0 1 4 13.5z" fill="#fff"/><circle cx="12" cy="10" r="2.6" fill="#ff9f1c"/><path d="M12 5.6v1.1M12 13.3v1.1M7.6 10h1.1M15.3 10h1.1" stroke="#ff9f1c" stroke-width="1.4" stroke-linecap="round"/>'],
  ['radio', ['Radio', 'Radio'], '#ff4f8b', '<circle cx="12" cy="13" r="7" fill="none" stroke="#fff" stroke-width="2.2"/><circle cx="12" cy="13" r="2.4" fill="#fff"/><path d="M7 5l9-2" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'],
  ['camera', ['Camera', 'Kamera'], '#5b6474', '<rect x="3" y="7" width="18" height="12" rx="3" fill="#fff"/><path d="M8 7l1.5-2.5h5L16 7" fill="#fff"/><circle cx="12" cy="13" r="3.6" fill="#5b6474"/>'],
  ['album', ['Photos', 'Fotos'], '#ffffff', '<circle cx="12" cy="7" r="3.2" fill="#ffb020"/><circle cx="17" cy="12" r="3.2" fill="#ff4f8b"/><circle cx="12" cy="17" r="3.2" fill="#7d5bff"/><circle cx="7" cy="12" r="3.2" fill="#20c070"/><circle cx="12" cy="12" r="2" fill="#fff"/>'],
  ['bro', ["Burger Bro's", "Burger Bro's"], '#ffc72c', ''],
  ['under', ['UNDER', 'UNDER'], '#111111', '<text x="12" y="17.2" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="15" fill="#fff">U</text>'],
  ['mycar', ['My car', 'Mein Auto'], '#d7263d', '<path d="M4 15l1.6-4.6A2 2 0 0 1 7.5 9h9a2 2 0 0 1 1.9 1.4L20 15v3a1 1 0 0 1-1 1h-1.2a1 1 0 0 1-1-1v-1H7.2v1a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" fill="#fff"/><circle cx="7.5" cy="14.6" r="1.2" fill="#d7263d"/><circle cx="16.5" cy="14.6" r="1.2" fill="#d7263d"/><path d="M7.4 11.3l.6-1.2h8l.6 1.2z" fill="#d7263d"/>'],
  ['myscoot', ['My scooter', 'Mein Roller'], '#ffc72c', '<circle cx="6.5" cy="18" r="2.6" fill="none" stroke="#1c1c21" stroke-width="2"/><circle cx="17.5" cy="18" r="2.6" fill="none" stroke="#1c1c21" stroke-width="2"/><path d="M6.5 18h8.5l2.5-12h2.5" fill="none" stroke="#1c1c21" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'],
  ['immo', ['Real estate', 'Immobilien'], '#2b6f9e', '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" fill="#fff"/><circle cx="18" cy="6" r="3" fill="#ffc93c"/>'],
  ['weather', ['Weather', 'Wetter'], '#3aa0ff', '<circle cx="10" cy="10" r="5" fill="#ffd23f"/><path d="M7 19h10a4 4 0 0 0 0-8 5 5 0 0 0-9.6 1.6A3.2 3.2 0 0 0 7 19z" fill="#fff"/>'],
  ['stats', ['Steps', 'Schritte'], '#20b26b', '<path d="M8 3c2 0 3 3 3 6s-1 4-3 4-3-2-3-5 1-5 3-5zM16 9c2 0 3 3 3 6s-1 4-3 4-3-2-3-5 1-5 3-5z" fill="#fff"/>'],
  ['flash', ['Flashlight', 'Taschenlampe'], '#3b3f4a', '<path d="M9 2h6l-1 7h-4z" fill="#fff"/><rect x="9.5" y="9" width="5" height="12" rx="1.5" fill="#fff"/>'],
];
function buildPhoneHome() {
  const logo = PHONE.logoURL || (PHONE.logoURL = broTextures().logo.image.toDataURL('image/png'));
  $('phHome').innerHTML = PH_APPS.map(([id, nm, col, svg]) => id === 'bro' ? `<button data-app="bro"><i style="background:${col} url(${logo}) center/112% no-repeat"></i>${esc(tx(nm))}</button>` : `<button data-app="${id}"><i style="background:${col}"><svg viewBox="0 0 24 24">${svg}</svg></i>${esc(tx(nm))}</button>`).join('');
}
// Handy in die Hand nehmen / weglegen
function phoneHand(on) {
  if (on === PHONE.hand || (on && (mode !== 'play' || photo.on))) return;
  PHONE.hand = on; noteT = 0;
  $('note').classList.toggle('hand', on);
  if (on) {
    buildPhoneHome();
    PHONE.view = phoneMode() === 'off' ? 'home' : phoneMode(); keys.clear();
    if (document.pointerLockElement) document.exitPointerLock();
    sfx.ui('select');
  } else {
    PHONE.view = null;
    if (mode === 'play') { lockPointer(); canvas.focus(); }
  }
}
function phoneOpen(app) {
  sfx.ui('click');
  if (app === 'camera') { phoneHand(false); photoMode(true); return; }
  if (app === 'off') { settings.phone = 'off'; settings.notes = false; saveSettings(); phoneHand(false); return; }
  if (app === 'home') { PHONE.view = 'home'; noteT = 0; return; }
  if (app === 'bro' || app === 'album' || app === 'under') { PHONE.view = app; PHONE.pic = -1; noteT = 0; phoneAppView(app); return; }
  if (app === 'broOrder') {   // Bestellen geht nicht – nur wackeln und ein Spruch
    const b = $('phApp').querySelector('.broOrder'); if (b) { b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig'); }
    toast(tx(rr([["Burger Bro's app: ordering coming soon. Very soon. Someday.", "Burger-Bro's-App: Bestellen bald möglich. Ganz bald. Irgendwann."], ['The app is still frying. Please wait.', 'Die App frittiert noch. Bitte warten.'], ['Update required: please update your appetite.', 'Update erforderlich: Bitte aktualisiere deinen Hunger.']]))); return;
  }
  if (app === 'flash') { flashSet(!FLASH.on); return; }
  if (app === 'weather' || app === 'stats' || app === 'myscoot' || app === 'immo' || app === 'help' || app === 'mycar' || app === 'ask') { PHONE.view = app; noteT = 0; phoneAppView(app); return; }
  settings.phone = app; settings.notes = true; saveSettings(); PHONE.view = app; noteT = 0; PHONE.routeT = 0; $('noteIn').scrollTop = 0;
}
// kleine Spaß-Apps
// Burger Bro's: Filialfinder mit Entfernung (über die Straßen) und Route fürs Navi
function broDist(s) { const R = navRoute(player.body.pos, s.entry, 'road'); let d = 0; for (let k = 1; k < R.length; k++) d += R[k - 1].distanceTo(R[k]); return d; }
function fmtDist(d) { return d >= 1000 ? (d / 1000).toFixed(1).replace('.', LOCALE() === 'de-DE' ? ',' : '.') + ' km' : (Math.round(d / 10) * 10) + ' m'; }
function broAppRefresh() { for (const s of BRO_SITES) { const e = $('phApp').querySelector(`[data-bro="${s.id}"] .d`); if (e) e.textContent = fmtDist(broDist(s)); } }
function phoneAppView(app) {
  const el = $('phApp'), S = state.stats || {};
  if (app === 'under') { underView(el); return; }
  if (app === 'immo') { immoView(el); return; }
  if (app === 'help') { helpView(el); return; }
  if (app === 'ask') { askView(el); return; }
  if (app === 'mycar') { carView(el); return; }
  if (app === 'myscoot') {   // eigener Roller: kaufen, Akku, Laden, Farbe, herholen, Route
    const q = OWN_SC.s, S = state.ownSc || {};
    if (!state.ownSc) { el.innerHTML = `<b style="font-size:18px">Palmera Glide</b><span>${esc(L('Your own e-scooter: no rental, twice the range, colour of your choice, charges for free at every scooter station and at home. Call it to you from this app.', 'Dein eigener E-Scooter: keine Miete, doppelte Reichweite, Farbe nach Wahl, lädt kostenlos an jeder Roller-Station und zu Hause. Über diese App rufst du ihn zu dir.'))}</span><div class="big" style="font-size:30px">${OWN_SC.price.toLocaleString(LOCALE())} $</div><button class="chip" data-msc="buy">${esc(L('Buy', 'Kaufen'))}</button><small>${esc(L(`You have $${(state.money || 0).toLocaleString('en')}.`, `Du hast ${(state.money || 0).toLocaleString('de')} $.`))}</small>`; return; }
    const sw = (k, cur, def) => SC_COLS.map(([id, hex, nm]) => `<button class="chip sw${(cur || def) === id ? ' on' : ''}" data-msc="${k}:${id}" title="${esc(L(nm[0], nm[1]))}" aria-label="${esc(L(nm[0], nm[1]))}" style="background:${hex}"></button>`).join('');
    el.innerHTML = `<b style="font-size:18px">${esc(L('My Palmera Glide', 'Mein Palmera Glide'))}</b><table><tr><td>${esc(L('Battery', 'Akku'))}</td><td data-sc="bat"></td></tr><tr><td>${esc(L('Charging', 'Laden'))}</td><td data-sc="full"></td></tr><tr><td>${esc(L('Where', 'Wo'))}</td><td data-sc="where"></td></tr></table>`
      + `<div class="phBtns"><button data-msc="pos"${OWN_SC.showPos ? ' class="on"' : ''}>${esc(L('Position', 'Position'))}</button><button data-msc="route">${esc(L('Route', 'Route'))}</button><button data-msc="call">${esc(L('Call it', 'Herholen'))}</button></div>`
      + (OWN_SC.showPos ? `<canvas class="scMap" data-sc="map" width="560" height="320"></canvas>` : '')
      + `<div class="scCol"><span>${esc(L('Frame', 'Rahmen'))}</span>${sw('cf', S.cf, 'black')}</div><div class="scCol"><span>${esc(L('Accents', 'Akzente'))}</span>${sw('ca', S.ca, 'gold')}</div>`
      + `<small>${esc(L('Charging: park it at any scooter station (it plugs in by itself) or take it inside at home – just stand next to it with the scooter when you go in.', 'Laden: an einer Roller-Station abstellen (steckt sich selbst an) oder zu Hause mit reinnehmen – einfach mit dem Roller neben dir reingehen.'))}</small>`;
    ownAppRefresh(); return;
  }
  if (app === 'album') {   // Fotoalbum: Raster, antippen = groß, dort speichern
    const A = album.list;
    if (PHONE.pic >= 0 && A[PHONE.pic]) {
      const P = A[PHONE.pic], W = state.wall || [];
      // so viele Plätze, wie Rahmen an der Wand hängen (Wohnung 6, Penthouse 8); belegte Plätze zeigen ihr Foto
      const nS = state.pent ? 8 : 6, byT = t => album.list.find(q => q.t === t);
      const slots = [...Array(nS).keys()].map(k => { const o = W[k] && byT(W[k]), mine = W[k] === P.t;
        return `<button data-wall="${k}" class="${mine ? 'on' : o ? 'busy' : ''}"${o && !mine ? ` style="background-image:url(${o.url})"` : ''} title="${o ? (mine ? L('this photo', 'dieses Foto') : L('taken', 'belegt')) : L('free', 'frei')}"><span>${k + 1}</span></button>`; }).join('');
      el.innerHTML = `<div class="phPic" data-ph="big"><img src="${P.url}" alt=""></div><span class="phDate">${esc(new Date(P.t).toLocaleString(LOCALE(), { dateStyle: 'medium', timeStyle: 'short' }))}</span><div class="phBtns"><button data-ph="grid">‹ ${esc(L('All', 'Alle'))}</button><button data-ph="big">${esc(L('Large', 'Groß'))}</button><button data-ph="save">${esc(L('Save', 'Speichern'))}</button><button data-ph="del" class="${PHONE.delArm ? 'warn' : ''}">${esc(PHONE.delArm ? L('Really?', 'Wirklich?') : L('Delete', 'Löschen'))}</button></div>`
        + `<small class="phWallT">${esc(L('Hang on the photo wall at home (place). Places with a picture are taken:', 'An die Fotowand zu Hause hängen (Platz). Plätze mit Bild sind belegt:'))}</small><div class="phWall" style="grid-template-columns:repeat(${nS},1fr)">${slots}</div>`
        + (state.pent ? `<small class="phWallT">${esc(L('Places 7 and 8 only hang in the penthouse.', 'Platz 7 und 8 hängen nur im Penthouse.'))}</small>` : '');
      return;
    }
    el.innerHTML = `<b class="phTitle">${esc(L('Photos', 'Fotos'))} <small>${A.length}</small></b>` + (A.length
      ? `<div class="phGrid">${A.map((p, i) => `<button data-ph="${i}"><img src="${p.url}" alt=""></button>`).join('')}</div><small class="phFoot">${esc(L('The newest 12 photos are kept.', 'Die neuesten 12 Fotos werden aufgehoben.'))}</small>`
      : `<span style="margin-top:30px">${esc(L(`No photos yet. Open the camera app (or press ${bindLabel('photo')}) and click.`, `Noch keine Fotos. Kamera-App öffnen (oder ${bindLabel('photo')} drücken) und klicken.`))}</span>`);
    return;
  }
  if (app === 'bro') {
    const logo = PHONE.logoURL || (PHONE.logoURL = broTextures().logo.image.toDataURL('image/png'));
    const list = BRO_SITES.map(s => [s, broDist(s)]).sort((a, b) => a[1] - b[1]);
    el.innerHTML = `<div class="broHead"><i style="background-image:url(${logo})"></i><div><b>Burger Bro's</b><span>${esc(L('Find a branch', 'Filialfinder'))}</span></div></div>`
      + list.map(([s, d], k) => `<button class="broRow" data-bro="${s.id}"><b>${esc(s.name)}${k ? '' : ` <small>${esc(L('nearest', 'am nächsten'))}</small>`}</b><span>${esc(s.street)} · <span class="d">${fmtDist(d)}</span></span><em>${esc(L('Route', 'Route'))} ›</em></button>`).join('')
      + `<button class="broOrder" data-bro="order">${esc(L('Order now', 'Jetzt bestellen'))}</button><small class="broFoot">${esc(L('Open: always. Ordering: never. Free meal when you are worn out.', 'Geöffnet: immer. Bestellen: nie. Wer schlapp ist, kriegt ein Menü aufs Haus.'))}</small>`;
    return;
  }
  if (app === 'weather') { if (typeof TERR !== 'undefined') TERR.wx = TOD.abs || 0; const hN = TOD.min / 60, nite = hN >= 19 || hN < 7, tmp = nite ? (hN >= 22 || hN < 5 ? 16 : 19) : 24; el.innerHTML = `<div class="sun"${nite ? ' style="background:#dfe6f5;box-shadow:0 0 30px #aab8e0"' : ''}></div><div class="big">${tmp}°</div><b>Palmera Bay</b><span>${esc(nite ? L('Clear night, a little fresh. A blanket on the lounger is enough.', 'Klare Nacht, etwas frisch. Auf der Liege reicht eine Decke.') : L('Sunny. As always.', 'Sonnig. Wie immer.'))}</span><table><tr><td>${esc(L('Tonight', 'Heute Nacht'))}</td><td>16° ☾</td></tr><tr><td>${esc(L('Tomorrow', 'Morgen'))}</td><td>24° ☀</td></tr><tr><td>${esc(L('The day after', 'Übermorgen'))}</td><td>24° ☀</td></tr><tr><td>${esc(L('Next year', 'Nächstes Jahr'))}</td><td>24° ☀</td></tr></table><small>${esc(L('Chance of portals: 100 %', 'Portalwahrscheinlichkeit: 100 %'))}</small>`; }
  else if (app === 'stats') el.innerHTML = `<b style="font-size:18px">${esc(L('Your day in Palmera Bay', 'Dein Tag in Palmera Bay'))}</b><table><tr><td>${esc(L('Steps', 'Schritte'))}</td><td>${(S.steps || 0).toLocaleString(LOCALE())}</td></tr><tr><td>${esc(L('Portals opened', 'Portale geöffnet'))}</td><td>${S.portals || 0}</td></tr><tr><td>${esc(L('Through portals', 'Durch Portale'))}</td><td>${S.tele || 0}</td></tr><tr><td>${esc(L('Scooter kilometres', 'Scooter-Kilometer'))}</td><td>${((S.ride || 0) / 1000).toFixed(1)}</td></tr><tr><td>${esc(L('Power', 'Kraft'))}</td><td>${Math.round(powerVal())} %</td></tr></table>`
    + `<button class="chip" data-stats="reset" style="margin:8px 0">${esc(L('Reset and archive', 'Zurücksetzen und archivieren'))}</button>`
    + ((state.statsArch || []).length ? `<b>${esc(L('Archive', 'Archiv'))}</b><table>${state.statsArch.slice(0, 6).map(A => `<tr><td>${new Date(A.t).toLocaleDateString(LOCALE(), { day: '2-digit', month: '2-digit' })} ${new Date(A.t).toLocaleTimeString(LOCALE(), { hour: '2-digit', minute: '2-digit' })}</td><td>${(A.steps || 0).toLocaleString(LOCALE())} ${esc(L('steps', 'Schritte'))}</td></tr>`).join('')}</table>` : '');
  else el.innerHTML = `<b style="font-size:20px">${esc(L('Flashlight on', 'Taschenlampe an'))}</b><span>${esc(L(`Lights up where you look. Tap the app again, shoot or take the launcher out (${bindLabel('holster')}) to switch it off.`, `Leuchtet dahin, wo du hinschaust. Aus: die App nochmal antippen, schießen oder den Launcher ziehen (${bindLabel('holster')}).`))}</span>`;
}
// ---------- Taschenlampe: echtes Licht aus dem Handy ----------
// Das Handy kommt in die rechte Hand (vor die Brust), der Launcher auf den Rücken; das Licht folgt dem Blick.
// Aus: App nochmal antippen, schießen oder Launcher ziehen, einsteigen, nach Hause gehen
const FLASH = { on: false, light: null, wasHol: false, t: 0 };
const _flF = new Vector3(), _flP = new Vector3();
function flashSet(on) {
  if (on === FLASH.on) { phoneHand(false); return; }
  if (on && (player.car || player.ride || HOME.in || SOFA.on)) { sfx.ui('error'); toast(L('Not here – the flashlight only works on foot outside.', 'Hier nicht – die Taschenlampe geht nur zu Fuß draußen.')); return; }
  FLASH.on = on; noteT = 0;
  if (on) {
    FLASH.wasHol = player.holster; toggleHolster(true, true);
    if (!FLASH.light) {   // einmal anlegen und danach nur noch dimmen (sonst müssten alle Materialien neu übersetzt werden)
      FLASH.light = new THREE.SpotLight('#fff1dc', 0, 32, 0.5, 0.6, 1.6); FLASH.light.castShadow = false;
      scene.add(FLASH.light, FLASH.light.target);
    }
    phoneAppView('flash'); playSnd('switch', { vol: 0.25, rate: 1.8 });
  } else {
    if (FLASH.light) FLASH.light.intensity = 0;
    if (!FLASH.wasHol && player.holster && !player.car && !player.ride) toggleHolster(false, true);
    playSnd('switch', { vol: 0.2, rate: 1.6 });
  }
  phoneHand(false);
}
function flashTick(dt) {
  if (!FLASH.on) return;
  if (!player.holster || player.car || player.ride || HOME.in || SOFA.on || mode !== 'play') { FLASH.wasHol = true; flashSet(false); return; }
  const L = FLASH.light; if (!L) return;
  camera.getWorldDirection(_flF);
  const hp = myAvatar && myAvatar.visible && myAvatar.userData.flashP;   // Außenansicht: aus der Hand, sonst knapp rechts unter der Kamera
  if (hp) _flP.copy(hp); else _flP.copy(camera.position).addScaledVector(_flF, 0.25).add(_flE.set(0.14, -0.2, 0).applyQuaternion(camera.quaternion));
  L.position.copy(_flP); L.target.position.copy(_flP).addScaledVector(_flF, 12); L.target.updateMatrixWorld();
  FLASH.t = Math.min(1, FLASH.t + dt * 8); L.intensity = 60 * FLASH.t;
}
const _flE = new Vector3();
// Foto groß über dem ganzen Bild (Klick oder Esc schließt)
function photoBig(url) {
  let o = document.getElementById('phBig');
  if (!o) { o = document.createElement('div'); o.id = 'phBig'; o.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(6,8,14,.9);display:flex;align-items:center;justify-content:center;cursor:zoom-out';
    o.innerHTML = '<img style="max-width:92vw;max-height:90vh;border-radius:10px;box-shadow:0 10px 60px #000">'; document.body.appendChild(o);
    const close = () => { o.style.display = 'none'; }; o.addEventListener('click', close);
    addEventListener('keydown', e => { if (o.style.display !== 'none' && e.code === 'Escape') { e.stopPropagation(); close(); } }, true); }
  o.querySelector('img').src = url; o.style.display = 'flex';
}
function archiveStats(auto) {   // Zählung ins Archiv (Knopf oder automatisch morgens um 6 Uhr)
  const S = state.stats || {}; if (auto && !(S.steps || S.portals || S.tele || S.ride)) return;
  (state.statsArch = state.statsArch || []).unshift({ t: Date.now(), steps: S.steps || 0, portals: S.portals || 0, tele: S.tele || 0, ride: S.ride || 0, auto: !!auto });
  state.statsArch.length = Math.min(state.statsArch.length, 20); state.stats = {}; saveProgress();
  if (auto) toast(L('Good morning! Yesterday\'s step count is in the archive of the step counter app.', 'Guten Morgen! Die Schritte von gestern liegen im Archiv der Schrittzähler-App.'));
}
function countStat(k, n = 1) { const S = state.stats || (state.stats = {}); S[k] = (S[k] || 0) + n; if (PHONE.hand && PHONE.view === 'stats' && (countStat.t = (countStat.t || 0) + 1) % 10 === 0) phoneAppView('stats'); }
$('note').addEventListener('click', e => {
  if (!PHONE.hand) return;
  const a = e.target.closest('[data-app]'), r = e.target.closest('[data-r]'), br = e.target.closest('[data-bro]');
  const un = e.target.closest('[data-under]'); if (un) { orderUnder(un.dataset.under); return; }
  const ca = e.target.closest('[data-car],[data-drv]'); if (ca) { if (ca.disabled) return; sfx.ui('click'); carClick(ca.dataset.car || ca.dataset.drv); return; }
  if (e.target.closest('[data-stats]')) {   // Zählung ins Archiv legen und von vorn beginnen
    archiveStats(false); sfx.ui('confirm'); toast(L('Counter reset – the old count is in the archive.', 'Zählung zurückgesetzt – der alte Stand liegt im Archiv.')); phoneAppView('stats'); return;
  }
  const wl = e.target.closest('[data-wall]');
  if (wl) {   // Foto an einen Platz der Fotowand hängen (nochmal tippen: abhängen)
    const P = album.list[PHONE.pic]; if (!P) return;
    const W = state.wall = (state.wall || []).slice(0, 8), k = +wl.dataset.wall;
    if (W[k] && W[k] !== P.t && album.list.some(q => q.t === W[k])) toast(L(`Place ${k + 1} was taken – the other photo was replaced.`, `Platz ${k + 1} war belegt – das andere Foto wurde ersetzt.`));
    const moving = W.some((t, i) => t === P.t && i !== k), print = W[k] !== P.t && !moving;   // neues Bild an die Wand: Abzug kostet 5 $
    if (print && (state.money || 0) < 5) { sfx.ui('error'); toast(L('A print costs $5 – you don\'t have enough money.', 'Ein Abzug kostet 5 $ – du hast nicht genug Geld.')); return; }
    if (print) { addMoney(-5); sfx.cash(); }
    for (let i = 0; i < 8; i++) if (W[i] === P.t && i !== k) W[i] = null;
    W[k] = W[k] === P.t ? null : P.t; saveProgress(); sfx.ui('select');
    if (HOME.in) fillFrames(HOME.in);
    toast(W[k] ? L(`Photo hangs on place ${k + 1} of the photo wall${print ? ' (print: $5)' : ''}.`, `Das Foto hängt jetzt auf Platz ${k + 1} der Fotowand${print ? ' (Abzug: 5 $)' : ''}.`) : L('Photo taken off the wall.', 'Foto von der Wand genommen.'));
    phoneAppView('album'); return;
  }
  const ak = e.target.closest('[data-ask]'); if (ak) { sfx.ui('click'); askClick(ak.dataset.ask); return; }
  const hp = e.target.closest('[data-hp]');
  if (hp) { sfx.ui('click'); helpClick(hp.dataset.hp); return; }
  const imm = e.target.closest('[data-immo]');
  if (imm) { if (imm.disabled) return; sfx.ui('click'); immoClick(imm.dataset.immo); return; }
  const msc = e.target.closest('[data-msc]');
  if (msc) {
    const v = msc.dataset.msc;
    if (v === 'buy') buyScooter(); else if (v === 'call') callScooter();
    else if (v === 'route' && OWN_SC.s) { ownScooterRoute(); return; }
    else if (v === 'pos') { OWN_SC.showPos = !OWN_SC.showPos; sfx.ui('click'); }
    else if (/^c[fa]:/.test(v) && state.ownSc) { const [k, c] = v.split(':'); state.ownSc[k] = c; ownScooterPaint(); saveProgress(); sfx.ui('click'); }
    phoneAppView('myscoot'); return;
  }
  const ph = e.target.closest('[data-ph]');
  if (ph) {
    sfx.ui('click'); const v = ph.dataset.ph;
    if (v !== 'del') PHONE.delArm = false;
    if (v === 'grid') PHONE.pic = -1; else if (v === 'save') { if (album.list[PHONE.pic]) savePhoto(album.list[PHONE.pic]); return; }
    else if (v === 'big') { const P = album.list[PHONE.pic]; if (P) photoBig(P.url); return; }
    else if (v === 'del') {   // zweimal tippen: erst "Wirklich?", dann weg (auch von der Fotowand)
      const P = album.list[PHONE.pic]; if (!P) return;
      if (!PHONE.delArm) { PHONE.delArm = true; phoneAppView('album'); return; }
      PHONE.delArm = false; album.list.splice(PHONE.pic, 1); if (state.wall) state.wall = state.wall.map(t => t === P.t ? null : t);
      try { store.set('album', album.list); } catch (e2) {} saveProgress(); if (HOME.in) fillFrames(HOME.in);
      PHONE.pic = -1; toast(L('Photo deleted.', 'Foto gelöscht.'));
    } else PHONE.pic = +v;
    phoneAppView('album'); return;
  }
  if (br) {
    if (br.dataset.bro === 'order') { phoneOpen('broOrder'); return; }
    const s = BRO_SITES.find(q => q.id === br.dataset.bro); if (!s) return;
    PHONE.dest = { pos: s.entry, label: s.name }; toast(L(`Route to ${s.name}.`, `Route zu ${s.name}.`)); phoneOpen('navi'); return;
  }
  if (a) phoneOpen(a.dataset.app);
  else if (r) { sfx.ui('click'); if (r.dataset.r === 'next') radioNext(); else radioToggle(); noteT = 0; }
  else if (e.target.closest('#phBack') || e.target.closest('#phBar')) phoneOpen('home');
  else if (e.target.closest('#phX')) phoneHand(false);
});
// ---------- Straßennetz: kürzeste Wege zwischen den Kreuzungen ----------
const NAV = (() => {
  const n = ROADS.length, N = n * n, D = Array.from({ length: N }, () => new Array(N).fill(1e9)), NX = Array.from({ length: N }, () => new Array(N).fill(-1));
  const id = (i, j) => i * n + j, P = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) P[id(i, j)] = new Vector3(ROADS[i], 0, ROADS[j]);
  for (let a = 0; a < N; a++) { D[a][a] = 0; NX[a][a] = a; }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const [di, dj] of [[1, 0], [0, 1]]) {
    const i2 = i + di, j2 = j + dj; if (i2 >= n || j2 >= n) continue;
    const a = id(i, j), b = id(i2, j2), L0 = P[a].distanceTo(P[b]); D[a][b] = D[b][a] = L0; NX[a][b] = b; NX[b][a] = a;
  }
  for (let k = 0; k < N; k++) for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) if (D[a][k] + D[k][b] < D[a][b]) { D[a][b] = D[a][k] + D[k][b]; NX[a][b] = NX[a][k]; }
  return { n, N, D, NX, P, id };
})();
// Wegwahl je nach Fortbewegung: zu Fuß auch durch Gassen und über Plätze (Raster-Suche), Roller bevorzugt Straßen, Auto nur Straßen
const navMode = () => player.car ? 'car' : player.ride ? 'scooter' : 'walk';
function navRoute(from, to, mode = navMode()) {
  const city = (a, b) => mode === 'walk' ? (walkRoute(a, b) || navRouteRoad(a, b)) : mode === 'car' ? carRoute(a, b) : navRouteRoad(a, b);
  if (VAL.road.length && (inValley(from) || inValley(to))) return valleyRoute(from, to, city);
  return city(from, to);
}
// ---------- zu Fuß: Raster über die Stadt (1 m); begehbar = Boden da (kein Wasser), nichts Hohes im Weg ----------
const WALK = { x0: -152, z0: -152, x1: 236, z1: 232, g: null, c: null, w: 0, h: 0, cache: null };
function walkGrid() {
  if (WALK.g) return WALK;
  const w = WALK.w = WALK.x1 - WALK.x0, h = WALK.h = WALK.z1 - WALK.z0, top = new Float32Array(w * h).fill(-99), blk = new Uint8Array(w * h);
  const each = (b, fn) => {
    const i0 = Math.max(0, Math.ceil(b.min.x - WALK.x0 - 0.5)), i1 = Math.min(w - 1, Math.floor(b.max.x - WALK.x0 - 0.5));
    const j0 = Math.max(0, Math.ceil(b.min.z - WALK.z0 - 0.5)), j1 = Math.min(h - 1, Math.floor(b.max.z - WALK.z0 - 0.5));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(j * w + i);
  };
  const ok = b => b.solid && !b.off && !b.terrain && !b.crate && b.tag !== 'car';
  for (const b of colliders) if (ok(b) && b.max.y <= 0.5 && b.max.y > -0.8) each(b, k => { if (b.max.y > top[k]) top[k] = b.max.y; });   // Boden, Gehweg, Stufe
  for (const b of colliders) if (ok(b) && b.max.y > 0.5 && b.min.y < 2.0) each(b, k => { if (b.max.y > top[k] + 0.45 && b.min.y < top[k] + 1.9) blk[k] = 1; });   // Wand, Mauer, Haus
  const g = WALK.g = new Uint8Array(w * h), c = WALK.c = new Float32Array(w * h);
  for (let k = 0; k < w * h; k++) g[k] = top[k] > -50 && !blk[k] ? 1 : 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i; if (!g[k]) continue;
    let nb = 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i2 = i + di, j2 = j + dj; if (i2 < 0 || j2 < 0 || i2 >= w || j2 >= h || !g[j2 * w + i2]) nb++; }
    c[k] = nb ? 1.8 : 1; }   // dicht an der Wand teurer: der Weg läuft mittig durch die Gasse
  return WALK;
}
function walkCell(p) { const W = walkGrid(), i = Math.floor(p.x - W.x0), j = Math.floor(p.z - W.z0); return i < 0 || j < 0 || i >= W.w || j >= W.h ? -1 : j * W.w + i; }
function walkSnap(k) {   // nächste begehbare Zelle (Ziel steht oft im Haus oder an der Wand)
  const W = walkGrid(); if (k < 0) return -1; if (W.g[k]) return k;
  const i0 = k % W.w, j0 = (k / W.w) | 0;
  for (let r = 1; r <= 14; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
    if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; const i = i0 + di, j = j0 + dj;
    if (i >= 0 && j >= 0 && i < W.w && j < W.h && W.g[j * W.w + i]) return j * W.w + i;
  }
  return -1;
}
function walkLos(a, b) {   // freie Sicht im Raster (alle Zellen auf der Linie begehbar)
  const W = WALK, ax = a % W.w + 0.5, az = ((a / W.w) | 0) + 0.5, bx = b % W.w + 0.5, bz = ((b / W.w) | 0) + 0.5, n = Math.ceil(Math.hypot(bx - ax, bz - az) * 2.5);
  for (let t = 1; t < n; t++) { const x = ax + (bx - ax) * t / n, z = az + (bz - az) * t / n; const k = Math.floor(z) * W.w + Math.floor(x); if (!W.g[k] || W.c[k] > 1.5) return false; }
  return true;
}
function walkSearch(s, e) {   // A* mit acht Nachbarn, ohne Ecken zu schneiden
  const W = WALK, N = W.w * W.h, gS = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), done = new Uint8Array(N);
  const ex = e % W.w, ez = (e / W.w) | 0, H = k => { const dx = Math.abs(k % W.w - ex), dz = Math.abs(((k / W.w) | 0) - ez); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
  const heap = [], hv = []; const push = (k, f) => { heap.push(k); hv.push(f); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (hv[p] <= hv[i]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; [hv[p], hv[i]] = [hv[i], hv[p]]; i = p; } };
  const pop = () => { const k = heap[0], lk = heap.pop(), lv = hv.pop(); if (heap.length) { heap[0] = lk; hv[0] = lv; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && hv[l] < hv[m]) m = l; if (r < heap.length && hv[r] < hv[m]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; [hv[m], hv[i]] = [hv[i], hv[m]]; i = m; } } return k; };
  gS[s] = 0; push(s, H(s)); let it = 0;
  const D8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  while (heap.length && it++ < 400000) {
    const k = pop(); if (k === e) break; if (done[k]) continue; done[k] = 1;
    const i = k % W.w, j = (k / W.w) | 0;
    for (const [di, dj, L] of D8) {
      const i2 = i + di, j2 = j + dj; if (i2 < 0 || j2 < 0 || i2 >= W.w || j2 >= W.h) continue;
      const k2 = j2 * W.w + i2; if (!W.g[k2] || done[k2]) continue;
      if (di && dj && (!W.g[j * W.w + i2] || !W.g[j2 * W.w + i])) continue;
      const ng = gS[k] + L * W.c[k2]; if (ng < gS[k2]) { gS[k2] = ng; from[k2] = k; push(k2, ng + H(k2)); }
    }
  }
  if (from[e] < 0 && s !== e) return null;
  const path = []; for (let k = e; k >= 0; k = k === s ? -1 : from[k]) path.push(k); return path.reverse();
}
function walkRoute(from, to) {
  if (from.x < WALK.x0 || from.x > WALK.x1 || from.z < WALK.z0 || from.z > WALK.z1 || to.x < WALK.x0 || to.x > WALK.x1 || to.z < WALK.z0 || to.z > WALK.z1) return null;
  const C = WALK.cache;
  if (C && Math.hypot(C.to.x - to.x, C.to.z - to.z) < 1.5) {   // gleiches Ziel: alten Weg weiterbenutzen, solange man in seiner Nähe bleibt
    let bi = -1, bd = 6;
    for (let k = 1; k < C.pts.length; k++) { const a = C.pts[k - 1], b = C.pts[k], ex = b.x - a.x, ez = b.z - a.z, L2 = ex * ex + ez * ez || 1, t = clamp(((from.x - a.x) * ex + (from.z - a.z) * ez) / L2, 0, 1), d = Math.hypot(from.x - a.x - ex * t, from.z - a.z - ez * t); if (d < bd) { bd = d; bi = k; } }
    if (bi > 0) return [new Vector3(from.x, 0, from.z), ...C.pts.slice(bi)];
  }
  const s = walkSnap(walkCell(from)), e = walkSnap(walkCell(to)); if (s < 0 || e < 0) return null;
  const path = walkSearch(s, e); if (!path) return null;
  const keep = [path[0]]; let a = 0;
  while (a < path.length - 1) { let b = a + 1; while (b + 1 < path.length && walkLos(path[a], path[b + 1])) b++; keep.push(path[b]); a = b; }
  const pts = [new Vector3(from.x, 0, from.z), ...keep.slice(1, -1).map(k => new Vector3(WALK.x0 + k % WALK.w + 0.5, 0, WALK.z0 + ((k / WALK.w) | 0) + 0.5)), new Vector3(to.x, 0, to.z)];
  WALK.cache = { to: to.clone(), pts };
  return pts;
}
// ---------- Auto: nur Straßen – zur nächsten Straße, über die Kreuzungen, an der Straße beim Ziel raus ----------
function carRoute(from, to) {
  const n = ROADS.length, lo = ROADS[0], hi = ROADS[n - 1];
  const onRoad = p => {   // nächster Punkt auf einer Straße und die beiden Kreuzungen des Abschnitts
    let best = null;
    for (let i = 0; i < n; i++) {
      const x = ROADS[i], z = clamp(p.z, lo, hi), d = Math.hypot(p.x - x, p.z - z);
      if (!best || d < best.d) { let j = 0; while (j < n - 2 && ROADS[j + 1] < z) j++; best = { d, x, z, a: NAV.id(i, j), b: NAV.id(i, j + 1) }; }
      const z2 = ROADS[i], x2 = clamp(p.x, lo, hi), d2 = Math.hypot(p.x - x2, p.z - z2);
      if (d2 < best.d) { let j = 0; while (j < n - 2 && ROADS[j + 1] < x2) j++; best = { d: d2, x: x2, z: z2, a: NAV.id(j, i), b: NAV.id(j + 1, i) }; }
    }
    return best;
  };
  const A = onRoad(from), B = onRoad(to), PA = new Vector3(A.x, 0, A.z), PB = new Vector3(B.x, 0, B.z);
  const pts = [new Vector3(from.x, 0, from.z), PA];
  const same = (A.a === B.a && A.b === B.b);
  if (!same) {
    let best = null;
    for (const s of [A.a, A.b]) for (const e of [B.a, B.b]) { const c = PA.distanceTo(NAV.P[s]) + NAV.D[s][e] + NAV.P[e].distanceTo(PB); if (!best || c < best.c) best = { s, e, c }; }
    let k = best.s; pts.push(NAV.P[k].clone()); while (k !== best.e) { k = NAV.NX[k][best.e]; pts.push(NAV.P[k].clone()); }
  }
  pts.push(PB, new Vector3(to.x, 0, to.z));
  for (let k = pts.length - 1; k > 0; k--) if (pts[k].distanceTo(pts[k - 1]) < 1) pts.splice(k, 1);
  return pts;
}
function navRouteRoad(from, to) {
  const near = q => NAV.P.map((p, k) => [k, Math.hypot(p.x - q.x, p.z - q.z)]).sort((a, b) => a[1] - b[1]).slice(0, 4);
  const direct = Math.hypot(to.x - from.x, to.z - from.z);
  let best = null;
  for (const [s, ds] of near(from)) for (const [e, de] of near(to)) { const c = ds + NAV.D[s][e] + de; if (!best || c < best.c) best = { s, e, c }; }
  const pts = [new Vector3(from.x, 0, from.z)];
  if (best && direct > 45 && best.c < direct * 2.2) { let k = best.s; pts.push(NAV.P[k]); while (k !== best.e) { k = NAV.NX[k][best.e]; pts.push(NAV.P[k]); } }
  pts.push(new Vector3(to.x, 0, to.z));
  // fast doppelte Punkte am Anfang weglassen (wenn man schon auf der Kreuzung steht)
  if (pts.length > 2 && pts[0].distanceTo(pts[1]) < 4) pts.splice(1, 1);
  return pts;
}
function streetAt(x, z, hx, hz) {
  { const v = valleyStreet(x, z); if (v !== null) return v; }
  if (Math.abs(x) > 147 || Math.abs(z) > 147) return '';
  const rx = ROADS.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a), rz = ROADS.reduce((a, b) => Math.abs(b - z) < Math.abs(a - z) ? b : a);
  const onNS = Math.abs(x - rx) < 6.5, onEW = Math.abs(z - rz) < 6.5;
  if (onNS && onEW) return Math.abs(hx) > Math.abs(hz) ? STREET_EW[ROADS.indexOf(rz)] : STREET_NS[ROADS.indexOf(rx)];
  return onNS ? STREET_NS[ROADS.indexOf(rx)] : onEW ? STREET_EW[ROADS.indexOf(rz)] : '';
}
function navGoal() {
  if (mission && mstate.goal) return { pos: mstate.goal, label: tx(mission.title) };
  if (PHONE.dest) return PHONE.dest;   // selbst gewähltes Ziel (z. B. eine Burger-Bro's-Filiale)
  const me = player.body.pos; let best = null;
  startMarkers.forEach((g, i) => { if (!g || !g.visible || !missionAvailable(i)) return; const d = g.position.distanceTo(me); if (!best || d < best.d) best = { d, pos: g.position, label: tx(MISSIONS[i].title) }; });
  if (!best && tcPending()) best = { d: TC.entry.distanceTo(me), pos: TC.entry, label: L('Sungate test center', 'Sungate-Testzentrum') };
  return best;
}
function navUpdate() {
  const me = player.body.pos;
  if (PHONE.dest && !(mission && mstate.goal) && Math.hypot(me.x - PHONE.dest.pos.x, me.z - PHONE.dest.pos.z) < 6) { toast(L(`Destination reached: ${PHONE.dest.label}`, `Ziel erreicht: ${PHONE.dest.label}`)); PHONE.dest = null; }
  const g = navGoal();
  if (!g) { PHONE.route = null; PHONE.nav = null; return; }
  PHONE.route = navRoute(me, g.pos); PHONE.goal = g;
  const R = PHONE.route; let dist = 0, turn = null;
  for (let k = 1; k < R.length; k++) {
    const segL = R[k - 1].distanceTo(R[k]); dist += segL;
    if (k < R.length - 1) {
      const a = R[k].clone().sub(R[k - 1]).normalize(), b = R[k + 1].clone().sub(R[k]).normalize();
      if (a.dot(b) < 0.8) {
        const cr = a.x * b.z - a.z * b.x, i = ROADS.indexOf(R[k].x), j = ROADS.indexOf(R[k].z);
        const name = Math.abs(b.x) > Math.abs(b.z) ? (j >= 0 ? STREET_EW[j] : '') : (i >= 0 ? STREET_NS[i] : '');
        turn = { dist, dir: a.dot(b) < -0.7 ? 'u' : cr > 0 ? 'r' : 'l', name }; break;
      }
    }
  }
  let total = 0; for (let k = 1; k < R.length; k++) total += R[k - 1].distanceTo(R[k]);
  const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
  PHONE.nav = { turn, total, street: streetAt(me.x, me.z, fx, fz), label: g.label, high: g.pos.y - me.y };
}
function drawNavi(dt) {
  const cv = $('navi'), ctx = cv.getContext('2d');
  if ((PHONE.szT -= dt) <= 0 || !PHONE.sz) { PHONE.szT = 0.5; PHONE.sz = [Math.round(cv.clientWidth * 2), Math.round(cv.clientHeight * 2)]; }   // Größe selten messen (Layout)
  const [w, h] = PHONE.sz; if (!w || !h) { PHONE.sz = null; return; }
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  if ((PHONE.routeT -= dt) <= 0) { PHONE.routeT = 0.4; navUpdate(); }
  const me = player.body.pos, yaw = player.yaw, sp = Math.hypot(player.body.vel.x, player.body.vel.z);
  const zoom = lerp(2.2, 1.1, clamp((sp - 4) / 8, 0, 1)), cx = w / 2, cy = h * 0.6;
  ctx.fillStyle = '#20232b'; ctx.fillRect(0, 0, w, h);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(zoom, zoom); ctx.rotate(yaw); ctx.translate(-(me.x - MAP_X0) * MAP_S, -(me.z - MAP_Z0) * MAP_S);
  ctx.drawImage(mapImg, 0, 0);
  ctx.fillStyle = 'rgba(18,22,34,0.38)'; ctx.fillRect(0, 0, mapImg.width, mapImg.height);
  const R = PHONE.route;
  if (R) {
    ctx.lineJoin = ctx.lineCap = 'round';
    const path = () => { ctx.beginPath(); R.forEach((p, k) => { const x = (p.x - MAP_X0) * MAP_S, y = (p.z - MAP_Z0) * MAP_S; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); };
    path(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 16 / zoom * 1.2; ctx.stroke();
    path(); ctx.strokeStyle = '#2f8cff'; ctx.lineWidth = 11 / zoom * 1.2; ctx.stroke();
    const G = R[R.length - 1], gx = (G.x - MAP_X0) * MAP_S, gy = (G.z - MAP_Z0) * MAP_S;
    ctx.fillStyle = '#ff3b6b'; ctx.beginPath(); ctx.arc(gx, gy, 13 / zoom, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4 / zoom; ctx.stroke();
  }
  for (const r of net.players.values()) if (r.body) { ctx.fillStyle = r.color || '#7dff6a'; ctx.beginPath(); ctx.arc((r.body.pos.x - MAP_X0) * MAP_S, (r.body.pos.z - MAP_Z0) * MAP_S, 9 / zoom, 0, 7); ctx.fill(); }
  ctx.restore();
  // eigene Position: Pfeil nach oben
  ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#2f8cff'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(17, 18); ctx.lineTo(0, 8); ctx.lineTo(-17, 18); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  // Norden
  ctx.save(); ctx.translate(w - 40, 150); ctx.rotate(yaw); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.arc(0, 0, 24, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff5a5a'; ctx.font = '700 24px Oswald, Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('N', 0, -1); ctx.restore();
  // Anweisung oben
  const N = PHONE.nav, fmtD = d => d >= 1000 ? (d / 1000).toFixed(1).replace('.', LOCALE() === 'de-DE' ? ',' : '.') + ' km' : (Math.round(d / 10) * 10) + ' m';
  ctx.fillStyle = 'rgba(16,96,70,0.95)'; roundRect(ctx, 14, 12, w - 28, 116, 22); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  if (!N) { ctx.font = '600 30px system-ui, Arial'; ctx.fillText(L('No destination', 'Kein Ziel'), 34, 82); }
  else {
    const t = N.turn, near = !t || N.total < 25;
    drawManeuver(ctx, 70, 70, near ? 'goal' : t.dir);
    ctx.font = '800 40px system-ui, Arial'; ctx.fillText(near ? fmtD(N.total) : fmtD(t.dist), 128, 64);
    ctx.font = '500 25px system-ui, Arial';
    const line = near ? (N.high > 3 ? L('Destination – up high', 'Ziel – weiter oben') : L('Destination', 'Ziel')) : (t.dir === 'u' ? L('Turn around', 'Wenden') : (t.dir === 'r' ? L('Turn right', 'Rechts abbiegen') : L('Turn left', 'Links abbiegen')) + (t.name ? ' · ' + t.name : ''));
    fitText(ctx, line, 128, 102, w - 160);
  }
  // unten: Straße und Ziel
  ctx.fillStyle = 'rgba(0,0,0,0.62)'; roundRect(ctx, 14, h - 112, w - 28, 98, 20); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '700 27px system-ui, Arial'; fitText(ctx, N && N.street ? N.street : 'Palmera Bay', 32, h - 70, w - 64);
  ctx.fillStyle = '#9fd6ff'; ctx.font = '500 22px system-ui, Arial';
  if (N) { const md = navMode(), sp = md === 'car' ? 14 : md === 'scooter' ? 9 : 4.5, ic = md === 'car' ? L('car', 'Auto') : md === 'scooter' ? L('scooter', 'Roller') : L('on foot', 'zu Fuß');
    fitText(ctx, `${N.label} · ${fmtD(N.total)} · ${Math.max(1, Math.round(N.total / sp / 60))} min ${ic}`, 32, h - 36, w - 64); }
}
function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function fitText(ctx, t, x, y, maxW) { let s = t; while (s.length > 3 && ctx.measureText(s).width > maxW) s = s.slice(0, -2); ctx.fillText(s === t ? t : s.trimEnd() + '…', x, y); }
function drawManeuver(ctx, x, y, dir) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (dir === 'goal') { ctx.beginPath(); ctx.arc(0, -8, 16, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-12, 4); ctx.lineTo(0, 30); ctx.lineTo(12, 4); ctx.stroke(); ctx.restore(); return; }
  const s = dir === 'l' ? -1 : 1;
  ctx.beginPath();
  if (dir === 'u') { ctx.moveTo(10, 32); ctx.lineTo(10, -8); ctx.arc(-6, -8, 16, 0, Math.PI, true); ctx.lineTo(-22, 14); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-34, 4); ctx.lineTo(-22, 20); ctx.lineTo(-10, 4); ctx.stroke(); }
  else { ctx.moveTo(-6 * s, 32); ctx.lineTo(-6 * s, -2); ctx.quadraticCurveTo(-6 * s, -14, 6 * s, -14); ctx.lineTo(20 * s, -14); ctx.stroke(); ctx.beginPath(); ctx.moveTo(10 * s, -28); ctx.lineTo(26 * s, -14); ctx.lineTo(10 * s, 0); ctx.stroke(); }
  ctx.restore();
}
