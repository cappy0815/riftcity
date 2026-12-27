// ===================================================================
// Teil Z: Kraft-Pegel (Idee von Linus). Rennen und Springen kosten Kraft,
// normales Gehen nur ganz wenig. Bei 0 % geht nur noch Gehen – kein Sprinten,
// kein Springen. Auftanken: bei Burger Bro's (Theke oder Bestell-Terminal)
// oder zu Hause (Kühlschrank oder Bett). In Aufgaben bleibt immer ein Rest
// Adrenalin (15 %), damit man nicht mitten im Parcours festsitzt.
// ===================================================================
const POWER = { warnLow: false, warnEmpty: false, last: -1, saveT: 10, saved: null, noJumpT: 0 };
const powerOn = () => settings.power !== false;
const powerVal = () => (typeof state.power === 'number' ? state.power : 100);
function usePower(n) {
  if (!powerOn() || n <= 0) return;
  const floor = mission ? 15 : 0, v0 = powerVal(); if (v0 <= floor) return;
  state.power = Math.max(floor, v0 - n);
  if (state.power < 20 && !POWER.warnLow) { POWER.warnLow = true; toast(L("Your power is running low – eat something at Burger Bro's or at home.", "Deine Kraft wird knapp – iss was bei Burger Bro's oder zu Hause.")); }
  if (state.power <= 0 && !POWER.warnEmpty) { POWER.warnEmpty = true; sfx.ui('error'); toast(L("No power left! Walking still works – refuel at Burger Bro's or at home (fridge, bed).", "Keine Kraft mehr! Gehen geht noch – auftanken bei Burger Bro's oder zu Hause (Kühlschrank, Bett).")); }
}
const canSprint = () => !powerOn() || powerVal() > 0;
const canJump = () => !powerOn() || powerVal() >= 1;
function noJump() { if (performance.now() - POWER.noJumpT > 4000) { POWER.noJumpT = performance.now(); sfx.ui('error'); toast(L('Too tired to jump.', 'Zu schlapp zum Springen.')); } }
function refillPower(msg, add) {   // ohne add: Kraft voll (Mahlzeit); mit add: nur ein paar Prozent (Dusche, Kaffee)
  const was = powerVal(); state.power = add ? Math.min(100, was + add) : 100; POWER.warnLow = POWER.warnEmpty = false; saveProgress();
  if (msg) toast(msg + (!powerOn() ? '' : add ? L(` Power +${add} %.`, ` Kraft +${add} %.`) : was < 99 ? L(' Power full again!', ' Kraft wieder voll!') : ''));
  playSnd('j_item', { vol: 0.55 });
}
function updatePower(dt) {
  const el = $('power'), on = powerOn() && mode === 'play' && !photo.on;
  el.classList.toggle('hide', !on);
  if (on) {
    const v = Math.round(powerVal());
    if (v !== POWER.last) {
      POWER.last = v; el.querySelector('b').style.width = v + '%'; el.querySelector('span').textContent = L('POWER ', 'KRAFT ') + v + ' %';
      el.classList.toggle('empty', v <= 0); el.classList.toggle('low', v > 0 && v < 20); el.classList.toggle('mid', v >= 20 && v < 50);
    }
  }
  if ((POWER.saveT -= dt) <= 0) { POWER.saveT = 10; if (state.power !== POWER.saved) { POWER.saved = state.power; saveProgress(); } }
}
