// ===================================================================
// Teil M2: Aufs Sofa setzen (Wohnung, Penthouse, Villa) – einfach so.
// E am Sofa setzt die Figur auf den nächsten Platz, die Kamera wechselt in die Außenansicht.
// Frauen schlagen die Beine übereinander, Männer sitzen breitbeinig mit dem Arm auf der Lehne.
// Aufstehen: E, Springen oder losgehen.
// ===================================================================
const SOFA = { list: [], on: null };
const SOFA_LZ = 0.06;   // Sitzplatz 6 cm vor der Sofamitte (Rückenkissen vorne bei -0,08)
// Sitzplätze eines Sofas (fSofa: Sitzfläche oben bei 0,48 m, Rückenkissen vorne bei z -0,08, Blick der Sitzenden nach +z)
function sofaRegister(x, z, ry, w) {
  // zwei Plätze genau auf den beiden Sitzkissen (fSofa: Kissenmitte bei ±(w/2 − 0,3) · 0,65); dazwischen fehlt das Polster
  const S = { x, z, ry, w, seats: [] }, c = Math.cos(ry), s = Math.sin(ry), lz = SOFA_LZ;
  for (const sx of [-1, 1]) { const lx = sx * (w / 2 - 0.3) * 0.65; S.seats.push(new Vector3(x + lx * c + lz * s, 0, z - lx * s + lz * c)); }
  SOFA.list.push(S);
  hotspot(new Vector3(x + 0.3 * s, 0.75, z + 0.3 * c), () => SOFA.on ? '' : L('Sit on the sofa', 'Aufs Sofa setzen'), () => sofaSit(S));
}
function sofaSit(S) {
  if (SOFA.on || player.ride || player.car || SHOWER.on) return;
  if (player.held) dropCrate();
  const me = player.body.pos, d = p => Math.hypot(p.x - me.x, p.z - me.z);
  const seat = S.seats.reduce((a, p) => d(p) < d(a) ? p : a, S.seats[0]);
  fadeTo(() => {
    SOFA.on = { S, seat, lz: SOFA_LZ, yaw: S.ry + Math.PI, y0: player.body.pos.y, prevThird: settings.third, t: 0 };
    if (!settings.third) setThird(true, true);
    player.yaw = S.ry; player.pitch = -0.15;   // Kamera vor dem Sofa, Blick auf die Sitzende / den Sitzenden
    player.body.vel.set(0, 0, 0);
    toast(L(`Comfy. ${bindLabel('use')}, jump or walk to get up.`, `Gemütlich. ${bindLabel('use')}, Springen oder Losgehen zum Aufstehen.`));
  });
}
function sofaStand() {
  const O = SOFA.on; if (!O) return; SOFA.on = null;
  const b = player.body, s = Math.sin(O.S.ry), c = Math.cos(O.S.ry);
  b.pos.set(O.seat.x + s * 0.72, O.y0, O.seat.z + c * 0.72); b.vel.set(0, 0, 0);
  player.yaw = O.S.ry + Math.PI;   // Blick vom Sofa weg in den Raum
  if (!O.prevThird) setThird(false, true);
}
// statt des normalen Physikschritts: auf dem Platz bleiben, Bewegung oder Springen = aufstehen
const SOFA_DY = 0.12;   // Körpermitte über der Stehhöhe, damit das Becken der Sitz-Animation auf dem Polster liegt
function sofaStep(b, input, dt) {
  const O = SOFA.on; O.t += dt;
  if (input.jump || (O.t > 0.6 && (input.fwd || input.side))) { sofaStand(); return; }
  b.pos.set(O.seat.x, O.y0 + SOFA_DY, O.seat.z); b.vel.set(0, 0, 0); b.onGround = true;
}
function sofaPoseKind() { return heroGender(PEOPLE.HEROES[state.char] ? state.char : 'f') === 'm' ? 'sofaM' : 'sofaF'; }
