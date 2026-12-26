// ===================================================================
// Teil Y1: Logo der Imbisskette „Burger Bro's“ – gezeichnet, keine Bilddatei.
// Der Kopf ist ein eigener Comic-Stil nach Michas Vorlage: rote Cap, grauer
// Kinnbart, breites Grinsen, blaue Augen mit Lachfalten, schwarzer Hoodie mit
// grauen Kordeln. Keine Vereinswappen, keine Markenlogos.
// ===================================================================
const BRO = { red: '#d9262c', red2: '#b81d24', yellow: '#ffc72c', cream: '#fff4dc', dark: '#1c1c21' };
// Kopf allein (für App-Icon, Schilder, Flyer): Koordinaten in einem 512er-Raster, Mitte (256, 256)
function drawBroHead(g, opt = {}) {
  const P = d => new Path2D(d), fill = (d, c) => { g.fillStyle = c; g.fill(P(d)); }, stroke = (d, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(P(d)); };
  const SKIN = '#f2c6a2', SKIN2 = '#e2a47f', LINE = '#4a2a22', BEARD = '#c9c5be', BEARD2 = '#a9a49c';
  // Hoodie (Schultern) mit Kapuzenrand und grauen Kordeln
  if (opt.body !== false) {
    fill('M62 512 C70 430 120 392 196 376 L316 376 C392 392 442 430 450 512 Z', '#1d1d22');
    fill('M150 512 C150 450 170 410 206 388 L232 382 C214 420 206 470 210 512 Z M362 512 C362 450 342 410 306 388 L280 382 C298 420 306 470 302 512 Z', '#2b2b32');
    fill('M206 380 C220 418 292 418 306 380 L292 372 C280 396 232 396 220 372 Z', '#141418');
    for (const [x0, x1] of [[236, 230], [276, 282]]) { stroke(`M${x0} 398 C${x0 - 2} 430 ${x1} 446 ${x1} 474`, '#a3a3a8', 7); g.fillStyle = '#d8d8dc'; g.fillRect(x1 - 5, 470, 10, 18); }
  }
  g.save(); g.translate(256, 0); g.scale(1.07, 1); g.translate(-256, 14);   // Gesicht etwas breiter und tiefer unter dem Schirm
  // Hals
  fill('M222 300 L290 300 L294 382 C270 396 242 396 218 382 Z', SKIN2);
  // Ohren
  for (const s of [-1, 1]) { const x = 256 + s * 92; fill(`M${x} 196 C${x + s * 26} 192 ${x + s * 30} 238 ${x + s * 4} 262 C${x - s * 6} 258 ${x - s * 6} 200 ${x} 196 Z`, SKIN); stroke(`M${x + s * 4} 212 C${x + s * 16} 216 ${x + s * 16} 236 ${x + s * 4} 246`, SKIN2, 5); }
  // Gesicht
  const FACE = 'M166 160 C162 222 168 268 190 304 C210 336 234 352 256 354 C278 352 302 336 322 304 C344 268 350 222 346 160 Z';
  fill(FACE, SKIN);
  g.save(); g.clip(P(FACE));
  fill('M168 240 C190 250 200 300 256 352 C150 352 150 260 168 240 Z', 'rgba(205,140,105,.35)');   // Schatten links unten
  // Bart: Stoppeln auf Wangen und Kiefer, dichter grauer Kinnbart
  fill('M166 214 C168 262 186 300 214 326 C232 342 246 350 256 352 C266 350 280 342 298 326 C326 300 344 262 346 214 C330 236 312 246 296 248 C284 256 270 258 256 258 C242 258 228 256 216 248 C200 246 182 236 166 214 Z', 'rgba(168,163,156,.6)');
  fill('M204 262 C202 302 226 338 256 344 C286 338 310 302 308 262 C300 292 290 316 256 320 C222 316 212 292 204 262 Z', BEARD2);
  fill('M216 296 C226 326 240 342 256 346 C272 342 286 326 296 296 C286 314 274 322 256 324 C238 322 226 314 216 296 Z', BEARD);
  g.restore();
  // Nase
  fill('M248 214 C246 232 238 246 240 254 C246 262 266 262 272 254 C274 246 266 232 264 214 Z', SKIN2);
  stroke('M242 250 C248 258 264 258 270 250', '#b9785a', 4);
  // Lachfalten: Nase zum Mund, Augenwinkel
  stroke('M228 252 C214 262 206 276 208 292', 'rgba(160,96,70,.7)', 4); stroke('M284 252 C298 262 306 276 304 292', 'rgba(160,96,70,.7)', 4);
  for (const s of [-1, 1]) { const x = 256 + s * 64; for (const [dy, l] of [[-7, 10], [2, 12], [11, 9]]) stroke(`M${x + s * 4} ${210 + dy} L${x + s * (4 + l)} ${210 + dy + dy * 0.4}`, 'rgba(160,96,70,.75)', 3); }
  // Schnurrbart
  fill('M206 270 C220 256 240 254 256 262 C272 254 292 256 306 270 C292 268 276 272 256 276 C236 272 220 268 206 270 Z', BEARD);
  // breites Grinsen mit Zähnen
  fill('M214 280 C230 290 282 290 298 280 C294 298 280 311 256 312 C232 311 218 298 214 280 Z', '#6e2420');
  fill('M218 282 C234 291 278 291 294 282 C292 291 287 297 281 299 C265 302 247 302 231 299 C225 297 220 291 218 282 Z', '#ffffff');
  stroke('M238 288 L238 300 M256 290 L256 302 M274 288 L274 300', 'rgba(0,0,0,.12)', 2);
  stroke('M214 280 C230 290 282 290 298 280', LINE, 4); stroke('M226 306 C244 316 268 316 286 306', 'rgba(140,70,60,.55)', 3);
  // Augen: blau, freundlich zusammengekniffen
  for (const s of [-1, 1]) {
    const x = 256 + s * 38, y = 208;
    const EYE = `M${x - 22} ${y} C${x - 11} ${y - 16} ${x + 11} ${y - 16} ${x + 22} ${y} C${x + 11} ${y + 10} ${x - 11} ${y + 10} ${x - 22} ${y} Z`;
    fill(EYE, '#ffffff');
    g.save(); g.clip(P(EYE));
    g.fillStyle = '#3f86d6'; g.beginPath(); g.arc(x + s * 1, y - 1, 10.5, 0, 7); g.fill();
    g.fillStyle = '#16314f'; g.beginPath(); g.arc(x + s * 1, y - 1, 4.8, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + s * 1 + 3.5, y - 4.5, 2.8, 0, 7); g.fill();
    g.restore();
    stroke(`M${x - 24} ${y + 1} C${x - 11} ${y - 18} ${x + 11} ${y - 18} ${x + 24} ${y + 1}`, LINE, 4.5);
    stroke(`M${x - 16} ${y + 9} C${x - 6} ${y + 14} ${x + 6} ${y + 14} ${x + 16} ${y + 9}`, 'rgba(160,96,70,.8)', 3);
    // Augenbrauen
    stroke(`M${x - 24} ${y - 24} C${x - 10} ${y - 32} ${x + 10} ${y - 32} ${x + 22} ${y - 26}`, '#9c8a7a', 8);
  }
  g.restore();
  g.save(); g.translate(256, 0); g.scale(1.08, 1); g.translate(-256, -12);
  // Cap: rote Krone mit Nähten, Knopf, Schirm mit grauer Unterkante, Burger-Abzeichen
  fill('M156 176 C152 112 202 80 256 80 C310 80 360 112 356 176 C320 166 192 166 156 176 Z', BRO.red);
  fill('M156 176 C152 132 172 102 204 88 C190 112 186 146 192 170 Z', BRO.red2);
  fill('M356 176 C360 132 340 102 308 88 C322 112 326 146 320 170 Z', BRO.red2);
  stroke('M256 82 L256 166 M216 88 C206 114 202 142 204 168 M296 88 C306 114 310 142 308 168', 'rgba(120,10,16,.28)', 3);
  g.fillStyle = BRO.red2; g.beginPath(); g.ellipse(256, 82, 12, 6, 0, 0, 7); g.fill();
  fill('M146 178 C190 160 322 160 366 178 C360 196 340 202 256 198 C172 202 152 196 146 178 Z', '#c51f27');
  fill('M150 186 C190 198 322 198 362 186 C358 200 340 206 256 204 C172 206 154 200 150 186 Z', '#8e8f96');
  // Abzeichen vorn: kleiner Burger
  g.save(); g.translate(0, 12);
  g.fillStyle = BRO.cream; g.beginPath(); g.arc(256, 118, 25, 0, 7); g.fill();
  fill('M237 116 C237 101 275 101 275 116 Z', '#e8a33c'); g.fillStyle = '#5b2e16'; g.fillRect(235, 118, 42, 7); g.fillStyle = '#4caf50'; g.fillRect(233, 125, 46, 4);
  fill('M237 130 L275 130 C275 137 237 137 237 130 Z', '#e8a33c');
  g.restore();
  g.restore();
}
// Porträt als Comic-Bild (aus Michas Foto: Hintergrund entfernt, Vereinswappen von der Cap gelöscht,
// nur Kopf und Schultern – darunter wären Vereins- und Markenlogos). Bis es geladen ist: gezeichneter Kopf.
const BRO_FACE = new Image(); let broFaceOK = false; const broFaceWait = [];
BRO_FACE.onload = () => { broFaceOK = true; for (const f of broFaceWait.splice(0)) f(); };
BRO_FACE.src = (window.ASSET_URLS && window.ASSET_URLS['tex/broface.png']) || 'assets/tex/broface.png';
function drawBroPortrait(g) {
  if (!broFaceOK) { drawBroHead(g); return; }
  const s = 0.5, k = s / 0.75, cy = 206;   // Bild ist das Foto (1024er) auf 75 % verkleinert
  g.drawImage(BRO_FACE, 256 - 505 * s, cy - 330 * s, BRO_FACE.width * k, BRO_FACE.height * k);
  // eigenes Abzeichen vorn auf der Cap: kleiner Burger
  const x = 256 + (494 - 505) * s, y = cy + (78 - 330) * s;
  g.save(); g.translate(x, y); g.rotate(-0.05); g.scale(0.82, 0.82);
  g.fillStyle = BRO.cream; g.beginPath(); g.ellipse(0, 0, 21, 17, 0, 0, 7); g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#7a1418'; g.stroke();
  g.fillStyle = '#e8a33c'; g.beginPath(); g.ellipse(0, -2, 13, 8, 0, Math.PI, 0); g.fill();
  g.fillStyle = '#4caf50'; g.fillRect(-14, -2, 28, 3); g.fillStyle = '#5b2e16'; g.fillRect(-13, 1, 26, 5);
  g.fillStyle = '#e8a33c'; g.beginPath(); g.ellipse(0, 7, 12, 4, 0, 0, Math.PI); g.fill(); g.fillRect(-12, 5, 24, 3);
  g.restore();
}
// komplettes Logo: runde Plakette mit Strahlen, Kopf und Schriftband
function drawBroLogo(g, size = 512, opt = {}) {
  g.save(); g.scale(size / 512, size / 512);
  const C = new Path2D(); C.arc(256, 256, 250, 0, Math.PI * 2);
  g.fillStyle = BRO.red; g.fill(C);
  const I = new Path2D(); I.arc(256, 256, 232, 0, Math.PI * 2); g.fillStyle = BRO.yellow; g.fill(I);
  g.save(); g.clip(I);
  g.fillStyle = '#ffdc6a';
  for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; g.beginPath(); g.moveTo(256, 236); g.arc(256, 236, 300, a, a + Math.PI / 18); g.closePath(); g.fill(); }
  drawBroPortrait(g);
  g.restore();
  g.lineWidth = 6; g.strokeStyle = BRO.cream; g.beginPath(); g.arc(256, 256, 233, 0, Math.PI * 2); g.stroke();
  // Schriftband
  if (opt.text !== false) {
    g.fillStyle = '#9c1219'; g.beginPath(); g.moveTo(18, 392); g.lineTo(70, 382); g.lineTo(70, 452); g.lineTo(18, 462); g.lineTo(40, 427); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(494, 392); g.lineTo(442, 382); g.lineTo(442, 452); g.lineTo(494, 462); g.lineTo(472, 427); g.closePath(); g.fill();
    g.fillStyle = BRO.red; g.beginPath(); g.moveTo(52, 372); g.quadraticCurveTo(256, 352, 460, 372); g.lineTo(460, 446); g.quadraticCurveTo(256, 426, 52, 446); g.closePath(); g.fill();
    g.lineWidth = 5; g.strokeStyle = BRO.yellow; g.stroke();
    // Schrift folgt dem Bogen des Bandes und passt mit Rand hinein
    const T = "BURGER BRO'S", sp = 3; let fs = 60;
    g.font = `400 ${fs}px Anton, Impact, sans-serif`;
    const tw = () => [...T].reduce((a, ch) => a + g.measureText(ch).width + sp, -sp);
    while (tw() > 340 && fs > 30) { fs -= 2; g.font = `400 ${fs}px Anton, Impact, sans-serif`; }
    const cap = g.measureText('B').actualBoundingBoxAscent || fs * 0.72, total = tw();
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowOffsetY = 3; g.shadowBlur = 4;
    let x = 256 - total / 2;
    for (const ch of T) {
      const w = g.measureText(ch).width, cx = x + w / 2, t = (cx - 52) / 408;
      const cy = 409 - 40 * t * (1 - t), ang = Math.atan((-40 + 80 * t) / 408);   // Mittellinie des Bandes
      g.save(); g.translate(cx, cy); g.rotate(ang); g.fillText(ch, 0, cap / 2); g.restore();
      x += w + sp;
    }
    g.shadowColor = 'transparent';
  }
  g.restore();
}
