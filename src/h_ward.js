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
function buildWardUI() {
  const o = currentOutfit(), g = o.body;
  const me = PEOPLE.HEROES[state.char] ? state.char : 'f';
  $('wchars').innerHTML = HERO_KEYS.map(c => `<button class="wc${me === c ? ' on' : ''}" data-c="${c}">${CHAR_NAMES[c]}</button>`).join('');
  const chip = (cat, id, label) => {
    const key = cat + ':' + id, lk = isLocked(key);
    return `<button class="chip${o[cat] === id ? ' on' : ''}${lk ? ' lock' : ''}" data-cat="${cat}" data-id="${id}"${lk ? ` data-hint="${esc(tx(UNLOCK[key]))}"` : ''}>${lk ? LOCK_SVG : ''}${esc(tx(label))}</button>`;
  };
  let html = '';
  for (const [cat, def] of Object.entries(WARD)) {
    if (cat === 'head' && PEOPLE.HAT[g].has(o.look)) { html += `<h4>${tx(def.label)}</h4><p class="note">${L('This outfit already comes with its own headwear.', 'Dieses Outfit hat schon eine eigene Kopfbedeckung.')}</p>`; continue; }
    const items = wardItems(cat, g);
    if (cat === 'look') {
      html += `<h4>${L('Outfit', 'Outfit')}</h4><div class="chips">` + items.filter(([id]) => !WORKWEAR.has(id)).map(([id, l]) => chip(cat, id, l)).join('') + '</div>';
      html += `<h4>${L('Work & sport', 'Beruf & Sport')}</h4><div class="chips">` + items.filter(([id]) => WORKWEAR.has(id)).map(([id, l]) => chip(cat, id, l)).join('') + '</div>';
      continue;
    }
    html += `<h4>${tx(def.label)}</h4><div class="chips">` + items.map(([id, l]) => chip(cat, id, l)).join('') + '</div>';
  }
  $('wbody').innerHTML = html + '<p class="note" id="whint" aria-live="polite"></p>';
  const total = Object.keys(UNLOCK).length, have = Object.keys(UNLOCK).filter(k => state.items.includes(k)).length;
  $('wcount').textContent = L(`Extras unlocked: ${have}/${total}. More are rewards for missions and hidden outfit packages. You can switch between six people; each one keeps their face. Outfits, hair and clothing colours are yours to choose.`,
    `Extras freigeschaltet: ${have}/${total}. Weitere gibt es als Belohnung für Aufgaben und in versteckten Outfit-Paketen. Du kannst zwischen sechs Figuren wechseln, jede behält ihr Gesicht. Outfit, Haar- und Kleidungsfarbe wählst du selbst.`);
  $('wchars').querySelectorAll('.wc').forEach(b => b.onclick = () => { state.char = b.dataset.c; saveProgress(); rebuildMyAvatar(); buildWardUI(); });
  $('wbody').querySelectorAll('button').forEach(b => b.onclick = () => {
    if (b.classList.contains('lock')) { $('whint').innerHTML = `${LOCK_SVG}${L('Still locked.', 'Noch gesperrt.')} ${esc(b.dataset.hint || '')}`; return; }
    const n = Object.assign({}, currentOutfit());
    if (b.dataset.cat) n[b.dataset.cat] = b.dataset.id;
    ward.showL = b.dataset.cat === 'launcher'; setOutfit(n); sfx.ui('select');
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
  setOutfit(o);
}
function openWardrobe() {
  if (mode !== 'play' && mode !== 'pause') return;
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
  if (!state.welcomed) { state.welcomed = true; saveProgress(); showHelp(L(`Welcome to Palmera Bay, <b>${CHAR_NAMES[state.char]}</b>! Walk with ${K('forward')}${K('left')}${K('back')}${K('right')} to the yellow marker <b>1</b> (map bottom left). ${K('view')} switches to the over-the-shoulder view, ${K('map')} opens the big map.`, `Willkommen in Palmera Bay, <b>${CHAR_NAMES[state.char]}</b>! Lauf mit ${K('forward')}${K('left')}${K('back')}${K('right')} zur gelben Markierung <b>1</b> (Karte unten links). ${K('view')} wechselt zur Schulteransicht, ${K('map')} zeigt die große Karte.`), 12); }
}
$('wDone').onclick = () => closeWardrobe(false);
$('wRand').onclick = randomOutfit;
