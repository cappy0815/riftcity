// ===================================================================
// Teil Y4: Himmel über Palmera Bay – das SUNNY-Luftschiff kreist über der
// Stadt (nachts mit leuchtender Werbefläche), und jede Nacht von 22 bis
// 23 Uhr gibt es ein Feuerwerk über der Bucht (von einem Ponton im Meer).
// ===================================================================
const SKYFX = { blimp: null, ang: 0, fw: { pts: null, geo: null, P: [], next: 0, shells: [] } };
function blimpTex() {
  return canvasTex(1024, 256, g => {
    g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 1024, 256);
    g.fillStyle = '#ff9a1a'; g.fillRect(0, 196, 1024, 26); g.fillStyle = '#26e6ff'; g.fillRect(0, 222, 1024, 8);
    // Sonnengesicht und Schriftzug, auf beiden Seiten lesbar (die Hülle trägt die Textur zweimal)
    for (const ox of [256, 768]) {
      const cx = ox - 150, cy = 108;
      g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(cx, cy, 62, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#ffb020'; g.lineWidth = 8; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 72, cy + Math.sin(a) * 72); g.lineTo(cx + Math.cos(a) * 92, cy + Math.sin(a) * 92); g.stroke(); }
      g.fillStyle = '#3a2410'; g.beginPath(); g.arc(cx - 20, cy - 12, 8, 0, 7); g.arc(cx + 20, cy - 12, 8, 0, 7); g.fill();
      g.strokeStyle = '#3a2410'; g.lineWidth = 7; g.beginPath(); g.arc(cx, cy + 4, 30, 0.25, Math.PI - 0.25); g.stroke();
      g.fillStyle = '#1d2a44'; g.font = '400 92px Anton, Impact, sans-serif'; g.textBaseline = 'middle'; g.fillText('SUNNY', ox - 60, 96);
      g.font = '700 30px Oswald, Arial, sans-serif'; g.fillStyle = '#ff7a1a'; g.fillText('SUNGATE LABS', ox - 58, 160);
    }
  }, { repeat: false });
}
function buildSky() {
  // Luftschiff: Hülle (gestreckte Kugel), Gondel, vier Leitwerke, Positionslichter
  const g = new THREE.Group(), tex = blimpTex();
  const hullM = new THREE.MeshStandardMaterial({ color: '#ffffff', map: tex, roughness: 0.55, metalness: 0.05, emissive: new Color('#ffffff'), emissiveMap: tex, emissiveIntensity: 0 });
  const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), hullM); hull.scale.set(17, 5.2, 5.2); hull.rotation.y = Math.PI / 2; g.add(hull);
  const dark = new THREE.MeshStandardMaterial({ color: '#2b2f38', roughness: 0.4, metalness: 0.5 }), fin = new THREE.MeshStandardMaterial({ color: '#ff9a1a', roughness: 0.5 });
  const gon = new THREE.Mesh(roundedBoxGeo(1.8, 1.3, 5.2, 0.4, 2), dark); gon.position.set(0, -5.4, 0.5); g.add(gon);
  const win = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.4, 3.8), new THREE.MeshBasicMaterial({ color: '#ffe7b0', toneMapped: false })); win.position.set(0, -5.3, 0.6); g.add(win);
  for (let k = 0; k < 4; k++) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.2, 3.4), fin), a = k * Math.PI / 2;
    f.position.set(Math.sin(a) * 3.2, Math.cos(a) * 3.2, -14.2); f.rotation.z = -a; g.add(f);
  }
  const red = new THREE.MeshBasicMaterial({ color: '#ff2a2a', toneMapped: false }), grn = new THREE.MeshBasicMaterial({ color: '#28ff6a', toneMapped: false });
  const lamp = (m, x, y, z) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), m); s.position.set(x, y, z); g.add(s); return s; };
  SKYFX.lamps = [lamp(red, -5.3, 0, 0), lamp(grn, 5.3, 0, 0), lamp(red, 0, 5.3, -2)];
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  g.scale.setScalar(1.15); scene.add(g); SKYFX.blimp = g; SKYFX.hullM = hullM;
  // Feuerwerk: ein Punktwolken-Puffer für alle Funken
  const N = 3600, geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage));
  const spark = canvasTex(64, 64, x => { const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }, { repeat: false });
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 3.6, map: spark, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, sizeAttenuation: true }));
  pts.frustumCulled = false; pts.renderOrder = 4; scene.add(pts);
  SKYFX.fw.pts = pts; SKYFX.fw.geo = geo; SKYFX.fw.N = N;
  for (let i = 0; i < N; i++) SKYFX.fw.P.push({ life: 0, x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, r: 1, g: 1, b: 1, max: 1, tail: false });
}
const FW_BASE = new Vector3(30, 0, 262);   // Ponton in der Bucht
const FW_COLS = [['#ff3b6b', '#ffd23f'], ['#26e6ff', '#ffffff'], ['#7d5bff', '#ff7ae6'], ['#3ddc84', '#ffd23f'], ['#ff9a1a', '#ff3b30'], ['#ffffff', '#ffd23f']];
const _fwc = new Color(), _fwc2 = new Color();
function fwSpark(x, y, z, vx, vy, vz, life, col, tail) {
  const F = SKYFX.fw, p = F.P[(F.i = ((F.i || 0) + 1) % F.P.length)];   // Ringpuffer: der älteste Funke wird ersetzt
  Object.assign(p, { x, y, z, vx, vy, vz, life, max: life, r: col.r, g: col.g, b: col.b, tail });
}
function fwBurst(x, y, z) {
  const [c1, c2] = rr(FW_COLS), kind = Math.random(), n = kind < 0.25 ? 110 : 180, sp = 20 + Math.random() * 10;
  _fwc.set(c1); _fwc2.set(c2);
  for (let i = 0; i < n; i++) {
    // Kugel, Ring oder Herz-ähnliche Palme: unterschiedliche Formen
    let dx, dy, dz;
    if (kind < 0.25) { const a = i / n * Math.PI * 2; dx = Math.cos(a); dy = Math.sin(a) * 0.35 + 0.1; dz = Math.sin(a); }
    else { const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u); dx = s * Math.cos(a); dy = u; dz = s * Math.sin(a); }
    const v = sp * (kind < 0.25 ? 1 : 0.75 + Math.random() * 0.25);
    fwSpark(x, y, z, dx * v, dy * v, dz * v, 1.6 + Math.random() * 0.9, i % 3 ? _fwc : _fwc2, false);
  }
  const d = player.body.pos.distanceTo(_v0.set(x, y, z)); if (d < 900 && mode === 'play') playSnd('box_drop', { vol: clamp(1.2 - d / 700, 0.08, 0.7) * 0.5, rate: 0.35 + Math.random() * 0.15 });   // dumpfer Knall
}
const _v0 = new Vector3();
function updateSky(dt) {
  const B = SKYFX.blimp; if (!B) return;
  // Luftschiff: große Runde über Stadt und Bucht (etwa 5 Minuten), leicht schaukelnd
  SKYFX.ang += dt * 0.021;
  const a = SKYFX.ang, R = 175, cx = 10, cz = 60;
  B.position.set(cx + Math.cos(a) * R, 96 + Math.sin(a * 3) * 3, cz + Math.sin(a) * R);
  B.rotation.set(Math.sin(a * 2.3) * 0.03, -a, Math.sin(a * 1.7) * 0.025);   // Bug zeigt in Flugrichtung
  const night = HOME.nightK > 0.5, blink = (performance.now() / 1000) % 1.4 < 0.15;
  SKYFX.hullM.emissiveIntensity = night ? 0.55 : 0; for (const l of SKYFX.lamps) l.visible = blink || !night;
  // Feuerwerk: jede Nacht 22 bis 23 Uhr (SKYFX.force: sofort, für Tests)
  const F = SKYFX.fw, h = TOD.min / 60, show = (h >= 22 && h < 23) || SKYFX.force;
  if (show && (F.next -= dt) <= 0) {
    F.next = 0.25 + Math.random() * 0.7;
    const x = FW_BASE.x + (Math.random() - 0.5) * 80, z = FW_BASE.z + (Math.random() - 0.5) * 30;
    F.shells.push({ x, y: 2, z, vx: (Math.random() - 0.5) * 4, vy: 38 + Math.random() * 12, vz: (Math.random() - 0.5) * 3, t: 1.4 + Math.random() * 0.6 });
  }
  for (let k = F.shells.length - 1; k >= 0; k--) {
    const s = F.shells[k]; s.t -= dt; s.vy -= 9 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
    fwSpark(s.x, s.y, s.z, 0, -2, 0, 0.5, _fwc.set('#ffd9a0'), true);
    if (s.t <= 0) { fwBurst(s.x, s.y, s.z); F.shells.splice(k, 1); }
  }
  const pos = F.geo.attributes.position.array, col = F.geo.attributes.color.array; let any = false;
  for (let i = 0; i < F.P.length; i++) {
    const p = F.P[i];
    if (p.life > 0) {
      any = true; p.life -= dt; p.vy -= (p.tail ? 2 : 7) * dt; const dr = Math.exp(-1.6 * dt); p.vx *= dr; p.vy *= dr; p.vz *= dr;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const f = clamp(p.life / p.max, 0, 1), k = f * f * (p.tail ? 0.6 : 1.6) * (0.75 + 0.25 * Math.sin(p.life * 40 + i));
      pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z; col[i * 3] = p.r * k; col[i * 3 + 1] = p.g * k; col[i * 3 + 2] = p.b * k;
    } else if (pos[i * 3 + 1] !== -999) { pos[i * 3 + 1] = -999; col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 0; }
  }
  F.pts.visible = any || show;
  F.geo.attributes.position.needsUpdate = true; F.geo.attributes.color.needsUpdate = true;
}
