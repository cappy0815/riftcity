// ===================================================================
// Teil P3: Portal-Nebenaufgaben im Park – Lasershow (Strahl über die Portale zur Discokugel)
// und Ausgesperrt (Schlüssel aus dem verschlossenen Schuppen holen)
// ===================================================================
const PJ = {};
function buildPortalJobs() {
  // ---------- Lasershow, Park-Westwiese ----------
  addBox(-75.2, 0.15, 48.8, -73.8, 2.2, 50.2, 'metal', { col: '#2f343b' });   // Lasergerät
  PJ.emit = new Vector3(-73.7, 1.6, 49.5);
  PJ.lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 16), new THREE.MeshBasicMaterial({ color: '#401010', toneMapped: false }));
  PJ.lamp.position.set(-73.77, 1.6, 49.5); PJ.lamp.rotation.z = Math.PI / 2; scene.add(PJ.lamp);
  addBox(-64.6, 0.15, 48.4, -64.2, 3.6, 50.6, 'metal', { col: '#3a4048' });   // Wand, die der Laser trifft
  PJ.p1 = panel(-64.9, 0.6, 48.5, -64.6, 3.4, 50.5);   // etwas über dem Rasen: das Portal soll nicht auf den Boden einrasten
  addBox(-71.2, 0.15, 52.2, -68.8, 8.6, 52.6, 'metal', { col: '#3a4048' });   // Turm mit hoher Platte
  PJ.p2 = panel(-71, 5.2, 52.6, -69, 8.2, 52.9);
  addBox(-70.12, 0.15, 56.6, -69.88, 5.6, 56.84, 'metal', { col: '#c8ccd2', solid: false });   // Mast der Discokugel
  addBox(-71, 5.6, 56.7, -69, 7.8, 56.95, 'metal', { col: '#2f343b' });   // Empfänger
  PJ.catch = { min: new Vector3(-71.4, 5.3, 56.2), max: new Vector3(-68.6, 8.1, 57.0) };
  PJ.ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.09, 10, 40), new THREE.MeshBasicMaterial({ color: '#ff5050', toneMapped: false }));
  PJ.ring.position.set(-70, 6.7, 56.66); scene.add(PJ.ring);
  PJ.ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 2), new THREE.MeshStandardMaterial({ color: '#d9dde3', metalness: 1, roughness: 0.15, flatShading: true }));
  PJ.ball.position.set(-70, 8.4, 56.8); scene.add(PJ.ball);
  PJ.segs = beamSegs();
  // ---------- Ausgesperrt: Schuppen mit Gitterfenster (Ostseite) und Tür nach Süden ----------
  const W = { col: '#b98c5a' };
  addBox(-58.25, 0.15, 44.75, -58, 3.2, 50.25, 'wood', W);
  addBox(-58.25, 0.15, 44.75, -52.75, 3.2, 45, 'wood', W);
  addBox(-53, 0.15, 44.75, -52.75, 1.0, 50.25, 'wood', W); addBox(-53, 2.4, 44.75, -52.75, 3.2, 50.25, 'wood', W);
  addBox(-53, 1.0, 44.75, -52.75, 2.4, 45.5, 'wood', W); addBox(-53, 1.0, 49.5, -52.75, 2.4, 50.25, 'wood', W);
  addBox(-53, 1.0, 45.5, -52.75, 2.4, 49.5, 'fence', { shoot: true });   // Fenstergitter: durchschießen ja, durchgehen nein
  addBox(-58.25, 0.15, 50, -56.4, 3.2, 50.25, 'wood', W); addBox(-54.6, 0.15, 50, -52.75, 3.2, 50.25, 'wood', W); addBox(-56.4, 2.4, 50, -54.6, 3.2, 50.25, 'wood', W);
  addBox(-58.45, 3.2, 44.55, -52.55, 3.4, 50.45, 'concrete', { col: '#6b5a4a' });   // Dach
  PJ.door = addDoor('pjDoor', -56.4, 0.15, 50.0, -54.6, 2.4, 50.25, { col: '#8a5a3a', cond: () => !!PJ.open });
  PJ.pOut = panel(-57.6, 0.15, 44.45, -53.4, 3.0, 44.75);
  PJ.pIn = panel(-58, 0.15, 46, -57.75, 3.1, 49.2);
  addBox(-56, 0.15, 46.8, -55, 0.85, 47.8, 'wood', { col: '#8a6a4f' });   // Tischchen
  PJ.keysAt = new Vector3(-55.5, 0.95, 47.3);
  const keys = new THREE.Group(), gold = new THREE.MeshStandardMaterial({ color: '#e0b84a', metalness: 0.9, roughness: 0.3 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 20), gold); ring.rotation.x = Math.PI / 2; keys.add(ring);
  for (const [dx, a] of [[0.09, 0.3], [0.07, -0.5]]) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.008, 0.03), gold); k.position.set(dx, 0, 0.02); k.rotation.y = a; keys.add(k); }
  keys.position.copy(PJ.keysAt); scene.add(keys); PJ.keys = keys;
  // Schalter innen geht immer (sonst saß man ohne Portale im Schuppen fest); außerhalb der Aufgabe steht die Tür offen, die Schlüssel liegen nur während der Aufgabe da
  PJ.sw = addSwitch('pjSw', -57.3, 0.15, 49.4, Math.PI, () => PJ.open ? L('Close the shed door', 'Schuppentür schließen') : L('Open the shed door', 'Schuppentür öffnen'), () => { PJ.open = !PJ.open; sfx.door(PJ.door.mesh.position); });
  PJ.open = true; keys.visible = false;
}

NPC_SPOTS.still.push(
  [-66.6, 54.6, -2.1, 'phone', 'Male_Adult_16', 'Lio', 'laser'],     // Park, Westwiese, neben dem Turm
  [-52.0, 51.6, -2.4, 'wait', 'Male_Adult_19', 'Luca', 'keys']);     // Park, vor dem Schuppen
Object.assign(SIDE_WHO, { laser: 'Lio', keys: 'Luca' });
Object.assign(SIDE_WHERE, { laser: ['park, west lawn', 'Park, Westwiese'], keys: ['park, at the shed', 'Park, am Schuppen'] });

const PJ_MISSIONS = [
  { id: 'laser', side: true, giver: 'laser', title: ['Laser Show', 'Lasershow'], sub: ['Light up the mirror ball', 'Die Discokugel zum Leuchten bringen'], reward: 2400, replay: true,
    intro: ["Hey! Tonight's park party needs its laser show, but my laser only hits that grey wall. Could you send the beam up to the mirror ball with your portals?", 'Hey! Die Party heute Abend im Park braucht ihre Lasershow, aber mein Laser trifft nur die graue Wand. Kannst du den Strahl mit deinen Portalen hoch zur Discokugel schicken?'],
    hint: ['The laser goes into one portal and comes out of the other. So: one portal on the white panel on the grey wall, on the side facing the laser. The other one high up on the white panel on the tower, which faces the mirror ball. The panels glow until a portal is on them.', 'Der Laser geht in das eine Portal hinein und kommt aus dem anderen heraus. Also: ein Portal auf die weiße Platte an der grauen Wand, auf der Seite zum Laser hin. Das andere oben auf die weiße Platte am Turm, die zur Discokugel zeigt. Die Platten leuchten, bis ein Portal drauf ist.'],
    thanks: ['Look at that ball sparkle! Best show in Palmera Bay. Here, that is for you.', 'Guck dir die Kugel an, wie sie funkelt! Beste Show in Palmera Bay. Hier, das ist für dich.'],
    steps: [['Talk to Lio on the west lawn of the park.', 'Sprich Lio auf der Westwiese im Park an.'],
      ['Portal 1 on the white panel on the grey wall, on the side facing the laser box.', 'Portal 1 auf die weiße Platte an der grauen Wand, auf der Seite zum Laserkasten hin.'],
      ['Portal 2 on the white panel high up on the tower, it faces the mirror ball.', 'Portal 2 auf die weiße Platte oben am Turm, sie zeigt zur Discokugel.'],
      ['The beam goes into one portal and out of the other one onto the receiver: the show starts.', 'Der Strahl geht ins eine Portal hinein und aus dem anderen auf den Empfänger: Die Show beginnt.']],
    setup() { mstate.okT = 0; },
    update(dt) {
      PJ.lamp.material.color.set('#ff3030');
      const end = beamTrace(PJ.emit, 1, 0, 0, PJ.segs), c = PJ.catch;
      const hit = !!end && end.x > c.min.x && end.x < c.max.x && end.y > c.min.y && end.y < c.max.y && end.z > c.min.z && end.z < c.max.z;
      if (hit && !(mstate.okT > 0)) { sfx.power(); sfx.button(); }
      PJ.ring.material.color.set(hit ? '#5dff8a' : '#ff5050');
      if (hit) {
        rallyFrame(0, null); rallyFrame(1, null);
        mstate.okT += dt; PJ.ball.rotation.y += dt * 4;
        if (Math.random() < dt * 6) burst(PJ.ball.position.clone().add(new Vector3((Math.random() - 0.5) * 2, (Math.random() - 0.3) * 1.5, (Math.random() - 0.5) * 2)), ['#ff3fb4', '#43e6ff', '#ffe066', '#7dff6a'][Math.floor(Math.random() * 4)], 10, 3, 0.5);
        if (mstate.okT > 2) return { done: true };
        return { text: L('The mirror ball is on! Enjoy the show for a moment.', 'Die Discokugel leuchtet! Genieß kurz die Show.'), goal: PJ.ball.position };
      }
      mstate.okT = 0;
      const a = onPanel(PJ.p1), b = onPanel(PJ.p2);
      rallyFrame(0, a ? null : PJ.p1); rallyFrame(1, b ? null : PJ.p2);   // leuchtende Rahmen an den Platten, solange dort ein Portal fehlt
      return { text: L(`The laser hits the <em>grey wall</em>. Put one portal on the panel there${a ? ' ✓' : ''} and the other one on the <em>high panel on the tower</em>${b ? ' ✓' : ''}, so the beam reaches the <em>mirror ball</em>.`,
        `Der Laser trifft die <em>graue Wand</em>. Ein Portal auf die Platte dort${a ? ' ✓' : ''}, das andere auf die <em>hohe Platte am Turm</em>${b ? ' ✓' : ''}, damit der Strahl die <em>Discokugel</em> erreicht.`), goal: !a ? PJ.p1.min.clone().add(PJ.p1.max).multiplyScalar(0.5) : PJ.ball.position };
    },
    cleanup() { for (const g of PJ.segs) g.visible = false; PJ.lamp.material.color.set('#401010'); PJ.ring.material.color.set('#ff5050'); rallyFrame(0, null); rallyFrame(1, null); } },
  { id: 'keys', side: true, giver: 'keys', title: ['Locked Out', 'Ausgesperrt'], sub: ["Luca's keys are in the shed", 'Lucas Schlüssel liegen im Schuppen'], reward: 1500, replay: true,
    intro: ['I locked myself out of my shed, and the keys are on the table inside. The door only opens from the inside. You have portals, right?', 'Ich hab mich aus meinem Schuppen ausgesperrt, und die Schlüssel liegen drinnen auf dem Tisch. Die Tür geht nur von innen auf. Du hast doch Portale, oder?'],
    hint: ['One portal on the white panel on the outside of the back wall, the other one through the window grille on the side onto the white panel inside. Walk into the portal on the back wall, grab the keys and open the door with the switch next to it. The panels glow until a portal is on them.', 'Ein Portal auf die weiße Platte außen an der Rückwand, das andere durchs Fenstergitter an der Seite auf die weiße Platte drinnen. Lauf in das Portal an der Rückwand, schnapp dir die Schlüssel und öffne die Tür mit dem Schalter daneben. Die Platten leuchten, bis ein Portal drauf ist.'],
    thanks: ['My keys! And the door is open again. You are a lifesaver. Here you go.', 'Meine Schlüssel! Und die Tür ist auch wieder offen. Du bist meine Rettung. Hier, bitte.'],
    steps: [['Talk to Luca in front of his wooden shed in the park.', 'Sprich Luca vor seinem Holzschuppen im Park an.'],
      ['Portal 1 on the white panel on the outside of the back wall.', 'Portal 1 auf die weiße Platte außen an der Rückwand.'],
      ['Portal 2 through the window grille on the side onto the white panel inside.', 'Portal 2 durchs Fenstergitter an der Seite auf die weiße Platte drinnen.'],
      ['Walk into the portal on the back wall and walk over the keys on the table.', 'Lauf in das Portal an der Rückwand und über die Schlüssel auf dem Tisch.'],
      ['Open the door with the switch next to it (or go back through the portal) and bring the keys to Luca.', 'Öffne die Tür mit dem Schalter daneben (oder geh durchs Portal zurück) und bring Luca die Schlüssel.']],
    setup() { mstate.has = false; PJ.open = false; PJ.keys.visible = true; PJ.keys.position.copy(PJ.keysAt); },
    update(dt) {
      const b = player.body.pos, h = giverPos('keys'), inside = b.x > -58 && b.x < -53 && b.z > 45 && b.z < 50;
      if (!mstate.has) {
        PJ.keys.rotation.y += dt * 1.5;
        if (b.distanceTo(_pjv.copy(PJ.keysAt).setY(b.y)) < 1.3 && Math.abs(b.y - PJ.keysAt.y) < 1.2) { mstate.has = true; PJ.keys.visible = false; sfx.pick(); toast(L('Got the keys!', 'Schlüssel geschnappt!')); }
        if (inside) { rallyFrame(0, null); rallyFrame(1, null); return { text: L('Grab the <em>keys</em> on the table.', 'Schnapp dir die <em>Schlüssel</em> auf dem Tisch.'), goal: PJ.keysAt }; }
        const a = onPanel(PJ.pOut), c = onPanel(PJ.pIn);
        rallyFrame(0, a ? null : PJ.pOut); rallyFrame(1, c ? null : PJ.pIn);
        return { text: L(`The keys are inside the <em>shed</em>. One portal on the panel on its <em>back wall</em>${a ? ' ✓' : ''}, the other one through the <em>window grille</em> onto the panel inside${c ? ' ✓' : ''}.`,
          `Die Schlüssel liegen im <em>Schuppen</em>. Ein Portal auf die Platte an der <em>Rückwand</em>${a ? ' ✓' : ''}, das andere durchs <em>Fenstergitter</em> auf die Platte drinnen${c ? ' ✓' : ''}.`), goal: !a ? PJ.pOut.min.clone().add(PJ.pOut.max).multiplyScalar(0.5) : PJ.keysAt };
      }
      rallyFrame(0, null); rallyFrame(1, null);
      if (b.distanceTo(_pjv.copy(h).setY(b.y)) < 2.6 && !inside) return { done: true };
      if (inside && !PJ.open) return { text: L(`Open the door with the <em>switch</em> next to it (${K('use')}), or go back through your portal.`, `Öffne die Tür mit dem <em>Schalter</em> daneben (${K('use')}) oder geh durch dein Portal zurück.`), goal: PJ.sw.pos };
      return { text: L('Bring the keys to <em>Luca</em> in front of the shed.', 'Bring die Schlüssel zu <em>Luca</em> vor dem Schuppen.'), goal: h };
    },
    cleanup() { PJ.open = true; PJ.keys.visible = false; PJ.keys.position.copy(PJ.keysAt); rallyFrame(0, null); rallyFrame(1, null); } }
];
const _pjv = new Vector3();
for (const m of PJ_MISSIONS) {
  const s = NPC_SPOTS.still.find(s => s[6] === m.giver);
  m.start = new Vector3(s[0], 0.15, s[1]); m.cp = { pos: new Vector3(s[0] - Math.sin(s[2]) * 1.5, 0.15, s[1] - Math.cos(s[2]) * 1.5), yaw: s[2] };
  SIDE_MISSIONS.push(m); MISSIONS.push(m);
}
