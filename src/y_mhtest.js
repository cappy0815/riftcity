// ---------- Testfigur: Lina als MakeHuman-Modell (CC0), zum Vergleich mit den bisherigen Figuren ----------
// Steht im rechten Schaufenster der Boutique, noch ohne Animation; die Pumps sind selbst gebaut (keine freien in den Paketen)
const MHTEST = { root: null, pos: null, yaw: Math.PI };   // Platz: rechtes Schaufenster (gesetzt in buildMhTest)
function buildMhTest() {
  const Q = BOUT.box; MHTEST.pos = Q ? new Vector3(Q.x1 - 2.1, 0.45, Q.z0 + 0.7) : new Vector3(14.8, 0.15, 22.4);
  const url = (window.ASSET_URLS && window.ASSET_URLS['test/lina_makehuman.glb']) || 'assets/people/test/lina_makehuman.glb';
  const ld = new ADD.GLTFLoader(); ld.setMeshoptDecoder(ADD.MeshoptDecoder);
  ld.load(url, gl => {
    const m = gl.scene; m.position.copy(MHTEST.pos); m.rotation.y = MHTEST.yaw;
    m.traverse(o => {
      if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
      const mt = o.material, hairy = /bob|long|ponytail|short|braid|eyebrow|eyelash/.test(mt.name || '');
      mt.transparent = false; mt.depthWrite = true; mt.alphaTest = hairy ? 0.45 : 0;   // im Export alles „durchsichtig“: sonst schienen Augen und Zähne durchs Gesicht
    });
    scene.add(m); MHTEST.root = m;
  }, undefined, e => console.warn('MakeHuman-Testfigur', e));
  // Schild davor
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.34), new THREE.MeshBasicMaterial({ map: textTex(L('TEST · MakeHuman model', 'TEST · MakeHuman-Modell'), { w: 512, h: 192, size: 46, color: '#fff', bg: '#4a2a8a' }), toneMapped: false }));
  const f = new Vector3(Math.sin(MHTEST.yaw), 0, Math.cos(MHTEST.yaw));
  const r = new Vector3(Math.cos(MHTEST.yaw), 0, -Math.sin(MHTEST.yaw));   // Schild seitlich daneben (verdeckt die Schuhe nicht)
  sg.position.copy(MHTEST.pos).addScaledVector(r, 0.95).addScaledVector(f, 0.25).setY(MHTEST.pos.y + 0.95); sg.rotation.y = MHTEST.yaw; scene.add(sg);
  addBox(sg.position.x - 0.03, MHTEST.pos.y, sg.position.z - 0.03, sg.position.x + 0.03, MHTEST.pos.y + 0.78, sg.position.z + 0.03, 'metal', { col: '#2a2d34' });
  hotspot(MHTEST.pos.clone().setY(1.2), () => L('Test Lina (MakeHuman)', 'Test-Lina (MakeHuman)'), () => toast(L(
    'Test figure built with MakeHuman (free CC0 assets) to compare with today\'s characters. She only stands for now – no animations yet. The pumps are self-made.',
    'Testfigur aus MakeHuman (freie CC0-Teile) zum Vergleich mit den heutigen Figuren. Sie steht vorerst nur – Animationen fehlen noch. Die Pumps sind selbst gebaut.')));
}
