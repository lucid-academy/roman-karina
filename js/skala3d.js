/* Porównanie wielkości trzech teleskopów w 3D: modele NASA w prawdziwej skali obok człowieka.
   three.js i modele wczytują się dopiero przy tym kroku (ok. 10 MB). Działa przez serwer (GitHub Pages),
   przy otwarciu pliku z dysku przeglądarka blokuje wczytanie modeli i pokazuje się komunikat.
   SKALA3D.start(kontener, obszar), SKALA3D.stop(). */
(function () {
  "use strict";
  const SKRYPTY = ["lib/three/three.min.js", "lib/three/GLTFLoader.js", "lib/three/DRACOLoader.js", "lib/three/OrbitControls.js", "lib/three/RoomEnvironment.js"];
  // dlugosc: największy wymiar w metrach (dane NASA)
  const MODELE = [
    // obrot: [y, z] – najpierw wokół osi y, potem z (Hubble ma w pliku tubus pionowo)
    { id: "hubble", plik: "media/modele/hubble.glb", dlugosc: 13.2, nazwa: "Hubble", opis: "13,2 m długości · ok. 11 t", obrot: [Math.PI / 4, Math.PI / 2] },
    { id: "roman", plik: "media/modele/roman.glb", dlugosc: 12.7, nazwa: "Roman", opis: "12,7 m długości · ok. 8 t", obrot: [0, 0] },
    // w modelu Webba klapa stabilizująca wisi kilka metrów za osłoną – usuwamy ją, żeby nie zawyżała rozmiaru
    { id: "webb", plik: "media/modele/webb.glb", dlugosc: 21.2, nazwa: "Webb", opis: "osłona 21 × 14 m · ok. 6 t", obrot: [Math.PI, 0], usunX: -11 }
  ];
  const ODSTEP = 5;          // m między teleskopami
  const malyRuch = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let stan = "nic", kont = null, T = null, renderer, scena, kamera, sterowanie, raf = 0, aktywny = false, etykiety = [], bezczynnyOd = 0;

  const skrypt = (src) => new Promise((ok, zle) => {
    const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => zle(new Error("Brak pliku " + src));
    document.head.appendChild(s);
  });
  function komunikat(txt) {
    let k = kont.querySelector(".s3-komunikat");
    if (!k) { k = document.createElement("p"); k.className = "s3-komunikat"; kont.appendChild(k); }
    k.textContent = txt; k.hidden = !txt;
  }

  function czlowiek(THREE) {
    // prosta sylwetka 1,7 m, świecąca, żeby była widoczna obok dużych teleskopów
    const m = new THREE.MeshStandardMaterial({ color: 0x3de3f0, emissive: 0x1bb8c8, emissiveIntensity: 0.9, roughness: 0.6 });
    const g = new THREE.Group();
    const dodaj = (geo, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
    dodaj(new THREE.CylinderGeometry(0.07, 0.06, 0.82, 10), -0.1, 0.41, 0);
    dodaj(new THREE.CylinderGeometry(0.07, 0.06, 0.82, 10), 0.1, 0.41, 0);
    dodaj(new THREE.CylinderGeometry(0.2, 0.16, 0.62, 12), 0, 1.13, 0);
    dodaj(new THREE.CylinderGeometry(0.05, 0.045, 0.62, 8), -0.27, 1.12, 0).rotation.z = 0.12;
    dodaj(new THREE.CylinderGeometry(0.05, 0.045, 0.62, 8), 0.27, 1.12, 0).rotation.z = -0.12;
    dodaj(new THREE.SphereGeometry(0.13, 16, 12), 0, 1.57, 0);
    return g;
  }

  async function przygotuj() {
    stan = "laduje";
    komunikat("Wczytuję modele 3D…");
    for (const s of SKRYPTY) await skrypt(s);
    T = window.THREE;
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    renderer.domElement.className = "s3-plotno";
    kont.appendChild(renderer.domElement);
    scena = new T.Scene();
    const pmrem = new T.PMREMGenerator(renderer);
    scena.environment = pmrem.fromScene(new T.RoomEnvironment(), 0.04).texture;
    scena.add(new T.HemisphereLight(0xcfd8ff, 0x1a0f2e, 0.55));
    const slonce = new T.DirectionalLight(0xfff1dc, 1.5); slonce.position.set(-30, 40, 35); scena.add(slonce);
    kamera = new T.PerspectiveCamera(35, 1, 0.1, 800);

    const loader = new T.GLTFLoader();
    const draco = new T.DRACOLoader(); draco.setDecoderPath("lib/three/draco/"); draco.setDecoderConfig({ type: "wasm" });
    loader.setDRACOLoader(draco);
    let gotowe = 0;
    const obiekty = await Promise.all(MODELE.map((m) => new Promise((ok, zle) => loader.load(m.plik, (g) => { gotowe++; komunikat(`Wczytuję modele 3D… ${gotowe}/3`); ok(g.scene); }, undefined, zle))));

    // każdy model: najdłuższy wymiar w poziomie (oś x), prawdziwy rozmiar, stoi na podłodze
    let x = 0;
    const box = new T.Box3(), wym = new T.Vector3(), srodek = new T.Vector3();
    obiekty.forEach((o, i) => {
      const m = MODELE[i];
      if (m.usunX != null) {
        o.updateMatrixWorld(true);
        const doUsuniecia = [], c = new T.Vector3();
        o.traverse((n) => { if (n.isMesh) { new T.Box3().setFromObject(n).getCenter(c); if (c.x < m.usunX) doUsuniecia.push(n); } });
        doUsuniecia.forEach((n) => n.parent.remove(n));
      }
      const wewn = new T.Group(), g = new T.Group();
      wewn.add(o); wewn.rotation.y = m.obrot[0];
      const obr = new T.Group(); obr.add(wewn); obr.rotation.z = m.obrot[1];
      g.add(obr);
      box.setFromObject(g); box.getSize(wym);
      const s = m.dlugosc / Math.max(wym.x, wym.z); g.scale.setScalar(s);
      box.setFromObject(g); box.getSize(wym); box.getCenter(srodek);
      g.position.set(x + wym.x / 2 - srodek.x, -box.min.y, -srodek.z);
      scena.add(g);
      etykiety.push({ m, punkt: new T.Vector3(x + wym.x / 2, wym.y + 1.2, 0), el: null });
      x += wym.x + ODSTEP;
    });
    const szer = x - ODSTEP;
    // człowiek przed Hubble'em i Romanem
    const c = czlowiek(T); c.position.set(MODELE[0].dlugosc + ODSTEP / 2, 0, 4); scena.add(c);
    etykiety.push({ m: { nazwa: "człowiek", opis: "1,7 m" }, punkt: new T.Vector3(c.position.x, 2.6, 4), el: null, maly: true });
    // podłoga z siatką co 5 m
    const siatka = new T.GridHelper(Math.ceil(szer / 10) * 10 + 40, (Math.ceil(szer / 10) * 10 + 40) / 5, 0x7c3aed, 0x3b2370);
    siatka.position.set(szer / 2, 0, 0); siatka.material.transparent = true; siatka.material.opacity = 0.35; scena.add(siatka);

    sterowanie = new T.OrbitControls(kamera, renderer.domElement);
    sterowanie.target.set(szer / 2, 3.2, 0);
    sterowanie.enableDamping = true; sterowanie.dampingFactor = 0.08;
    sterowanie.minDistance = 12; sterowanie.maxDistance = 160; sterowanie.maxPolarAngle = Math.PI * 0.49;
    sterowanie.autoRotate = !malyRuch; sterowanie.autoRotateSpeed = 0.35;
    sterowanie.addEventListener("start", () => { sterowanie.autoRotate = false; bezczynnyOd = 0; });
    sterowanie.addEventListener("end", () => { bezczynnyOd = performance.now(); });
    kamera.userData.szer = szer;

    etykiety.forEach((e) => {
      e.el = document.createElement("div"); e.el.className = "s3-etykieta" + (e.maly ? " s3-maly" : "");
      e.el.innerHTML = `<b>${e.m.nazwa}</b><span>${e.m.opis}</span>`;
      kont.appendChild(e.el);
    });
    try { renderer.compile(scena, kamera); } catch (e) { /* kompilacja shaderów z wyprzedzeniem – nie jest konieczna */ }
    stan = "gotowe";
    komunikat("");
  }

  function dopasuj() {
    if (stan !== "gotowe") return;
    const w = Math.max(100, kont.clientWidth), h = Math.max(100, kont.clientHeight);
    renderer.setSize(w, h, false);
    kont.classList.toggle("s3-waski", w < 560);
    kamera.aspect = w / h; kamera.updateProjectionMatrix();
  }
  function ustawKamere() {
    // cała trójka mieści się w kadrze niezależnie od proporcji ekranu
    const szer = kamera.userData.szer, a = kamera.aspect, fov = kamera.fov * Math.PI / 180;
    const d = Math.max((szer * 0.6) / Math.tan(fov / 2) / a, 18 / Math.tan(fov / 2));
    kamera.position.set(szer / 2, d * 0.26, d);
    sterowanie.update();
  }
  function klatka() {
    if (!aktywny) { raf = 0; return; }
    if (!sterowanie.autoRotate && bezczynnyOd && performance.now() - bezczynnyOd > 6000 && !malyRuch) sterowanie.autoRotate = true;
    sterowanie.update();
    renderer.render(scena, kamera);
    const w = kont.clientWidth, h = kont.clientHeight, v = new T.Vector3();
    etykiety.forEach((e) => {
      v.copy(e.punkt).project(kamera);
      const widac = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
      e.el.style.opacity = widac ? "1" : "0";
      e.el.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px) translate(-50%, -100%)`;
    });
    raf = requestAnimationFrame(klatka);
  }

  // wczytanie z wyprzedzeniem (wcześniejsze kroki „Trzech teleskopów”), żeby model był gotowy, zanim się go pokaże
  let ladowanie = null, kameraUstawiona = false;
  function wczytaj(k) {
    if (stan !== "nic" || location.protocol === "file:") return ladowanie;
    kont = k;
    ladowanie = przygotuj().catch(() => { stan = "blad"; komunikat("Nie udało się wczytać modeli 3D. Sprawdź połączenie z internetem i odśwież stronę."); });
    return ladowanie;
  }
  async function start(k) {
    kont = k; aktywny = true;
    if (location.protocol === "file:") { stan = "blad"; komunikat("Modele 3D działają na stronie w internecie (GitHub Pages). Przy otwarciu z dysku przeglądarka ich nie wczytuje."); return; }
    if (stan === "nic") wczytaj(k);
    if (ladowanie) await ladowanie;
    if (stan !== "gotowe" || !aktywny) return;
    dopasuj();
    if (!kameraUstawiona) { ustawKamere(); kameraUstawiona = true; }
    if (!raf) raf = requestAnimationFrame(klatka);
  }
  function stop() { aktywny = false; cancelAnimationFrame(raf); raf = 0; }
  window.addEventListener("resize", () => { if (aktywny) dopasuj(); });
  new MutationObserver(() => { if (aktywny) setTimeout(dopasuj, 480); }).observe(document.body, { attributes: true, attributeFilter: ["class"] });

  window.SKALA3D = { start, stop, wczytaj };
})();
