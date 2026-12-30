// ===================================================================
// Teil H: Kleiderschrank
// ===================================================================
const LOCK_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true" style="vertical-align:-1px;margin-right:5px"><path fill="currentColor" d="M6 10V8a6 6 0 1 1 12 0v2h1a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V11a1 1 0 0 1 1-1h1Zm2 0h8V8a4 4 0 1 0-8 0v2Z"/></svg>';
const ward = { yaw: 0, spin: 0, from: 'play', drag: false };
const isLocked = key => !!UNLOCK[key] && !state.items.includes(key);
function setOutfit(o) {
  state.outfits = state.outfits || {};
  state.outfits[state.char] = sanitizeOutfit(o);
  saveProgress(); rebuildMyAvatar(); buildWardUI();
}
// Reiter statt langer Liste: alles passt ohne Scrollen auf den Bildschirm
const WARD_TABS = [
  ['look', ['Outfit', 'Outfit']], ['top', ['Top', 'Oberteil']], ['bottom', ['Bottoms', 'Unterteil']], ['shoes', ['Shoes', 'Schuhe']], ['body', ['Body', 'Körper']],
  ['head', ['Head', 'Kopf']], ['glasses', ['Glasses', 'Brille']], ['hair', ['Hair', 'Haare']], ['color', ['Colours', 'Farben']], ['launcher', ['Launcher', 'Launcher']]
];
function buildWardUI() {
  const o = currentOutfit(), g = o.body, parts = PEOPLE.partsOf(o);
  const me = PEOPLE.HEROES[state.char] ? state.char : 'f', mhL = mhLooksOf(me);
  const MH_TABS = MH_LAYERS ? ['look', 'top', 'bottom', 'shoes', 'body', 'hair', 'glasses', 'color', 'launcher'] : ['look', 'hair', 'glasses', 'color', 'launcher'];   // neue Figuren: Teile, Körper, Frisur und Haarfarbe, Brille, Farben je Teil, Launcher
  if (ward.tab && (mhL ? !MH_TABS.includes(ward.tab) : ward.tab === 'body')) ward.tab = 'look';
  const tab = ward.tab || 'look', TABS = mhL ? WARD_TABS.filter(([k]) => MH_TABS.includes(k)) : WARD_TABS.filter(([k]) => k !== 'body');
  $('wchars').innerHTML = ward.ren
    ? `<input id="wren" maxlength="16" value="${esc(charName(me))}" aria-label="${esc(L('New name', 'Neuer Name'))}"><button class="wc on" data-ren="ok">OK</button><button class="wc" data-ren="def" title="${esc(L(`Back to ${CHAR_NAMES[me]}`, `Zurück zu ${CHAR_NAMES[me]}`))}">${esc(L('Reset', 'Standard'))}</button>`
    : HERO_KEYS.map(c => `<button class="wc${me === c ? ' on' : ''}" data-c="${c}"${ward.home || me === c ? '' : ' disabled'}>${esc(charName(c))}</button>`).join('') + (ward.home ? '' : `<span class="wnote">${esc(L('Switch character at the wardrobe at home (office, penthouse or villa)', 'Figur wechseln geht am Kleiderschrank zu Hause (Büro, Penthouse oder Villa)'))}</span>`) + `<button class="wc ren" data-ren="edit" title="${esc(L('Rename this character', 'Diese Figur umbenennen'))}" aria-label="${esc(L('Rename this character', 'Diese Figur umbenennen'))}">✎</button>`;
  $('wtabs').innerHTML = TABS.map(([k, l]) => `<button class="wt${tab === k ? ' on' : ''}" data-tab="${k}">${esc(tx(l))}</button>`).join('');
  // chip(Kategorie fürs Speichern, Wert, Beschriftung, an?, Schlüssel fürs Freischalten)
  const chip = (cat, id, label, on, lockKey) => {
    const lk = lockKey ? isLocked(lockKey) : false;
    return `<button class="chip${on ? ' on' : ''}${lk ? ' lock' : ''}" data-cat="${cat}" data-id="${id}"${lk ? ` data-hint="${esc(tx(UNLOCK[lockKey]))}"` : ''}>${lk ? LOCK_SVG : ''}${esc(tx(label))}</button>`;
  };
  const looks = wardItems('look', g), sep = `<span class="csep"></span>`;
  const lookChips = (cat, isOn) => looks.filter(([id]) => !WORKWEAR.has(id)).map(([id, l]) => chip(cat, id, l, isOn(id), 'look:' + id)).join('')
    + sep + looks.filter(([id]) => WORKWEAR.has(id)).map(([id, l]) => chip(cat, id, l, isOn(id), 'look:' + id)).join('');
  let html = '', note = '';
  const mhEx = mhL && ['mhTop', 'mhBot', 'mhDress', 'mhShoe'].some(k => k in o), MP = mhL && MH_LAYERS ? mhParts(o) : null, MI = MH_IT[g === 'm' ? 'm' : 'f'];
  if (tab === 'look' && mhL) {
    html = mhL.map(([id, l]) => chip('mh', id, l, !mhEx && (o.mh || mhL[0][0]) === id)).join('');
    note = L('New characters (beta): complete outfits made with MakeHuman. Under Colours each piece gets its own colour.', 'Neue Figuren (Beta): komplette Outfits aus MakeHuman. Unter Farben bekommt jedes Teil seine eigene Farbe.');
  } else if (MP && (tab === 'top' || tab === 'bottom' || tab === 'shoes')) {
    if (tab === 'top') {
      html = MI.top.map(([id, l]) => chip('mhTop', id, l, MP.top === id)).join('') + (MI.dress.length ? sep + MI.dress.map(([id, l]) => chip('mhDress', id, l, MP.dress === id)).join('') : '');
      note = MI.dress.length ? L('Tops and, after the line, dresses – a dress replaces top and bottoms.', 'Oberteile und hinter dem Strich Kleider – ein Kleid ersetzt Ober- und Unterteil.') : L('Tops.', 'Oberteile.');
    } else if (tab === 'bottom') { html = MI.bottom.map(([id, l]) => chip('mhBot', id, l, MP.bottom === id)).join(''); note = L('Trousers, skirts and shorts.', 'Hosen, Röcke und Shorts.'); }
    else { html = MI.shoes.map(([id, l]) => chip('mhShoe', id, l, MP.shoes === id)).join(''); note = L('Shoes; heels lift the character.', 'Schuhe; Absätze heben die Figur an.'); }
  } else if (tab === 'hair' && mhL) {
    const H = MH_HAIRS[me] || [], cur = (mhHairOf(o) || [])[0];
    const hs = (id, hex, l) => `<button class="chip${hex ? ' sw' : ''}${(o.hair || 'natur') === id ? ' on' : ''}" data-cat="hair" data-id="${id}" title="${esc(tx(l))}" aria-label="${esc(tx(l))}"${hex ? ` style="background:${hex}"` : ''}>${hex ? '' : esc(tx(l))}</button>`;
    html = H.map(([id, l]) => chip('mhHair', id, l, cur === id)).join('') + `</div><div class="chips crow"><span class="clab">${esc(L('Colour', 'Farbe'))}</span>` + WARD.hair.items.map(([id, l]) => hs(id, PEOPLE.HAIR[id], l)).join('');
    note = L('Hairstyle and hair colour (Natural = the character\'s own colour).', 'Frisur und Haarfarbe (Natur = die eigene Farbe der Figur).');
  } else if (tab === 'body' && mhL) {   // Körper-Regler: live am Modell, gespeichert beim Loslassen
    html = MH_BODY[g === 'm' ? 'm' : 'f'].map(([key, , l]) => `<label class="srow"><span class="clab">${esc(tx(l))}</span><input type="range" min="-100" max="100" step="1" value="${Math.round((Number(o[key]) || 0) * 100)}" data-bk="${key}" aria-label="${esc(tx(l))}"><output>${Math.round((Number(o[key]) || 0) * 100)}</output></label>`).join('')
      + `<button class="chip" data-bk="reset">${esc(L('Reset', 'Zurücksetzen'))}</button>`;
    note = g === 'm' ? L('More or less muscle; the clothes adapt.', 'Mehr oder weniger Muskeln; die Kleidung passt sich an.') : L('Bust, hips and bottom; the clothes adapt.', 'Oberweite, Hüfte und Po; die Kleidung passt sich an.');
  } else if (tab === 'look') {
    html = lookChips('look', id => o.look === id && !o.bottom && !o.shoes);
    note = L('A complete outfit. Under Top, Bottoms and Shoes you can mix the pieces.', 'Ein komplettes Outfit. Unter Oberteil, Unterteil und Schuhe kannst du die Teile mischen.');
  } else if (tab === 'top') {
    html = lookChips('top', id => o.look === id);
    note = L('The top comes from this outfit; bottoms and shoes stay as they are.', 'Das Oberteil kommt aus diesem Outfit; Unterteil und Schuhe bleiben, wie sie sind.');
  } else if (tab === 'bottom' || tab === 'shoes') {
    const styles = tab === 'shoes' ? Object.entries(PEOPLE.SHOE_STYLES[g]).map(([id, st]) => chip('shoes', id, st.name, o.shoes === id)).join('') : '';
    html = chip(tab, '', ['Like the top', 'Wie Oberteil'], !o[tab]) + styles + sep + lookChips(tab, id => o[tab] === id);
    note = tab === 'bottom' ? L('Trousers, skirt or shorts from this outfit.', 'Hose, Rock oder Shorts aus diesem Outfit.') : L('Shoes from this outfit.', 'Schuhe aus diesem Outfit.');
  } else if (tab === 'color') {
    // je Kleidungsstück eine Reihe Farbfelder; „Original“ lässt den Stoff, wie er ist
    const sw = (cat, id, hex, label) => `<button class="chip${hex ? " sw" : ""}${(o[cat] || '') === id ? ' on' : ''}" data-cat="${cat}" data-id="${id}" title="${esc(tx(label))}" aria-label="${esc(tx(label))}"${hex ? ` style="background:${hex}"` : ''}>${hex ? '' : esc(tx(label))}</button>`;
    html = [['cTop', ['Top', 'Oberteil']], ['cBot', ['Bottoms', 'Unterteil']], ['cShoe', ['Shoes', 'Schuhe']]].map(([cat, l]) =>
      `<div class="crow"><span class="clab">${esc(tx(l))}</span>${sw(cat, '', null, ['Original', 'Original'])}${PEOPLE.CLOTH_COLORS.map(([id, hex, n]) => sw(cat, id, hex, n)).join('')}</div>`).join('');
    note = L('Each piece gets its own colour; folds and patterns of the fabric stay visible.', 'Jedes Teil bekommt seine eigene Farbe; Falten und Muster des Stoffs bleiben sichtbar.');
  } else if (tab === 'head' && PEOPLE.HAT[g].has(o.look)) {
    note = L('This top already comes with its own headwear.', 'Dieses Oberteil hat schon eine eigene Kopfbedeckung.');
  } else {
    html = WARD[tab].items.map(([id, l]) => chip(tab, id, l, o[tab] === id, UNLOCK[tab + ':' + id] ? tab + ':' + id : null)).join('');
  }
  $('wbody').innerHTML = `<div class="chips">${html}</div><p class="note" id="whint" aria-live="polite">${esc(note)}</p>`;
  const total = Object.keys(UNLOCK).length, have = Object.keys(UNLOCK).filter(k => state.items.includes(k)).length;
  $('wcount').textContent = L(`Extras unlocked: ${have}/${total} (rewards for missions and hidden outfit packages).`, `Extras freigeschaltet: ${have}/${total} (Belohnungen für Aufgaben und versteckte Outfit-Pakete).`);
  $('wchars').querySelectorAll('.wc[data-c]').forEach(b => b.onclick = () => { if (!ward.home) return; state.char = b.dataset.c; saveProgress(); rebuildMyAvatar(); buildWardUI(); });
  // Umbenennen: Feld statt der Namensleiste, Enter oder OK speichert, Standard setzt den ursprünglichen Namen zurück
  const renSave = v => { state.names = state.names || {}; const n = String(v ?? '').replace(/[<>]/g, '').trim().slice(0, 16); if (n && n !== CHAR_NAMES[me]) state.names[me] = n; else delete state.names[me]; ward.ren = false; saveProgress(); buildWardUI(); if (n) toast(L(`Your character is now called ${charName(me)}.`, `Deine Figur heißt jetzt ${charName(me)}.`)); };
  $('wchars').querySelectorAll('[data-ren]').forEach(b => b.onclick = () => {
    const v = b.dataset.ren;
    if (v === 'edit') { ward.ren = true; buildWardUI(); const i = $('wren'); if (i) { i.focus(); i.select(); } }
    else if (v === 'ok') renSave($('wren')?.value); else renSave('');
  });
  { const i = $('wren'); if (i) i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') renSave(i.value); else if (e.key === 'Escape') { ward.ren = false; buildWardUI(); } }; }
  $('wtabs').querySelectorAll('.wt').forEach(b => b.onclick = () => { ward.tab = b.dataset.tab; ward.showL = ward.tab === 'launcher'; buildWardUI(); sfx.ui('select'); });
  // Körper-Regler: beim Ziehen sofort an beiden Figuren (Außen- und Ich-Ansicht), beim Loslassen speichern (ohne Neuladen)
  const bodyLive = n => { for (const av of [myAvatar, typeof fpBody !== 'undefined' ? fpBody : null]) if (av && av.userData && av.userData.root) mhBodyApply(av.userData.root, n); };
  $('wbody').querySelectorAll('input[data-bk]').forEach(inp => {
    const k = inp.dataset.bk, out = inp.parentElement.querySelector('output');
    inp.oninput = () => { const n = Object.assign({}, currentOutfit(), { [k]: Number(inp.value) / 100 }); if (out) out.textContent = inp.value; bodyLive(n); };
    inp.onchange = () => { state.outfits = state.outfits || {}; state.outfits[state.char] = sanitizeOutfit(Object.assign({}, currentOutfit(), { [k]: Number(inp.value) / 100 })); saveProgress(); };
    inp.onkeydown = e => e.stopPropagation();
  });
  $('wbody').querySelectorAll('button').forEach(b => b.onclick = () => {
    if (b.dataset.bk === 'reset') { const n = Object.assign({}, currentOutfit()); for (const k of MH_BODY_KEYS) delete n[k]; setOutfit(n); sfx.ui('select'); return; }
    if (b.classList.contains('lock')) { $('whint').innerHTML = `${LOCK_SVG}${L('Still locked.', 'Noch gesperrt.')} ${esc(b.dataset.hint || '')}`; return; }
    const cur = currentOutfit(), n = Object.assign({}, cur), cat = b.dataset.cat, id = b.dataset.id;
    if (cat === 'mh') { n.mh = id; for (const k of ['mhTop', 'mhBot', 'mhDress', 'mhShoe']) delete n[k]; const pc = (MH_PRESET[cur.body === 'm' ? 'm' : 'f'][id] || {}).col; if (pc) Object.assign(n, pc); }   // Vorlage mit Farbe (z. B. weiße Stiefel)
    else if (cat === 'mhHair') n.mhHair = id;
    else if (cat === 'mhTop' || cat === 'mhBot' || cat === 'mhDress' || cat === 'mhShoe') {   // einzelnes Teil: Rest aus der aktuellen Auswahl festhalten
      const P = mhParts(cur), D = MH_IT[cur.body === 'm' ? 'm' : 'f'];
      Object.assign(n, { mhTop: P.top || '', mhBot: P.bottom || '', mhDress: P.dress || '', mhShoe: P.shoes || '' });
      if (cat === 'mhDress') { n.mhDress = id; n.mhTop = n.mhBot = ''; }
      else if (cat === 'mhShoe') n.mhShoe = id;
      else { n[cat] = id; n.mhDress = ''; if (!n.mhTop) n.mhTop = D.top[0][0]; if (!n.mhBot) n.mhBot = D.bottom[0][0]; }
    }
    else if (cat === 'look') { n.look = id; delete n.bottom; delete n.shoes; }
    else if (cat === 'top') { const pp = PEOPLE.partsOf(cur); n.bottom = cur.bottom || pp.bottom; n.shoes = cur.shoes || pp.shoes; n.look = id; }   // Unterteil und Schuhe festhalten
    else if (cat === 'bottom' || cat === 'shoes' || cat === 'cTop' || cat === 'cBot' || cat === 'cShoe') { if (id) n[cat] = id; else delete n[cat]; if (cat[0] === 'c') n.tone = '0'; }
    else n[cat] = id;
    ward.showL = cat === 'launcher'; setOutfit(n); sfx.ui('select');
  });
}
function randomOutfit() {
  const o = Object.assign({}, currentOutfit());
  for (const cat of Object.keys(WARD)) {
    const ok = wardItems(cat, o.body).filter(([id]) => !isLocked(cat + ':' + id));
    if (cat === 'tone' && Math.random() < 0.5) { o.tone = '0'; continue; }
    if (cat === 'hair' && Math.random() < 0.5) { o.hair = 'natur'; continue; }
    o[cat] = ok[Math.floor(Math.random() * ok.length)][0];
  }
  delete o.bottom; delete o.shoes; delete o.cTop; delete o.cBot; delete o.cShoe;
  const me = PEOPLE.HEROES[state.char] ? state.char : 'f', mL = mhLooksOf(me);
  if (mL) {   // neue Figuren: Outfit, Frisur und meist auch Farben auswürfeln
    const pick = a => a[Math.floor(Math.random() * a.length)];
    o.mh = pick(mL)[0]; o.mhHair = pick(MH_HAIRS[me])[0];
    if (MH_LAYERS) {   // Lagen: Teile frei kombinieren, bei Frauen manchmal ein Kleid
      const D = MH_IT[o.body === 'm' ? 'm' : 'f'], dress = D.dress.length && Math.random() < 0.3;
      Object.assign(o, { mhDress: dress ? pick(D.dress)[0] : '', mhTop: dress ? '' : pick(D.top)[0], mhBot: dress ? '' : pick(D.bottom)[0], mhShoe: pick(D.shoes)[0] });
    }
    for (const k of ['cTop', 'cBot', 'cShoe']) if (Math.random() < 0.6) o[k] = pick(PEOPLE.CLOTH_COLORS)[0];
  }
  setOutfit(o);
}
function openWardrobe(home = false) {
  if (mode !== 'play' && mode !== 'pause') return;
  ward.home = !!home;   // Figur wechseln nur am Kleiderschrank zu Hause (und bei der ersten Wahl)
  ward.from = mode; mode = 'wardrobe'; keys.clear(); dropCrate();
  hideMenu(); $('hud').classList.add('hide'); $('ward').classList.remove('hide');
  if (document.pointerLockElement) document.exitPointerLock();
  // Blickrichtung mit dem meisten Platz für die Kamera suchen
  const b = player.body, c = b.pos.clone(); let best = -1;
  for (let k = 0; k < 8; k++) {
    const a = player.yaw + k * Math.PI / 4, d = new Vector3(-Math.sin(a), 0, -Math.cos(a));
    let free = 4.2;
    for (const dy of [-0.6, 0, 0.6]) for (const side of [-0.35, 0, 0.35]) {
      const o = c.clone().add(new Vector3(Math.cos(a) * side, dy, -Math.sin(a) * side));
      const h = raycast(o, d, 4.2, { skip: bb => bb.crate });
      if (h) free = Math.min(free, h.t);
    }
    if (free > best + 0.3) { best = free; ward.yaw = a; }
  }
  ward.spin = 0; ward.dist = clamp(best - 0.3, 1.4, 3.6);
  buildWardUI(); sfx.stinger();
}
function closeWardrobe(toPause = false) {
  if (mode !== 'wardrobe') return;
  $('ward').classList.add('hide'); camera.clearViewOffset();
  state.outfitChosen = true; saveProgress(); netLook();
  mode = 'play';
  if (toPause) { $('hud').classList.remove('hide'); pause(); return; }
  $('hud').classList.remove('hide'); lockPointer(); canvas.focus();
  if (!state.welcomed) { state.welcomed = true; saveProgress(); showHelp(L(`Welcome to Palmera Bay, <b>${esc(charName(state.char))}</b>! Walk with ${K('forward')}${K('left')}${K('back')}${K('right')} to the yellow marker <b>1</b> (map bottom left). ${K('view')} switches to the over-the-shoulder view, ${K('map')} opens the big map.`, `Willkommen in Palmera Bay, <b>${esc(charName(state.char))}</b>! Lauf mit ${K('forward')}${K('left')}${K('back')}${K('right')} zur gelben Markierung <b>1</b> (Karte unten links). ${K('view')} wechselt zur Schulteransicht, ${K('map')} zeigt die große Karte.`), 12); }
}
$('wDone').onclick = () => closeWardrobe(false);
$('poseDone').onclick = () => endPose();
$('poseShot').onclick = () => { photo.capture = true; };
$('wRand').onclick = randomOutfit;
