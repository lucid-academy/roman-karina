/* Pokaz „Mgławica Carina oczami Teleskopu Romana” – Lucid Academy, 2026.
   Współrzędne obrazu: piksele pełnego kadru NASA (FW × FH). Świat OpenSeadragon: piksele / FW. */
(function () {
  "use strict";
  const OSD = window.OpenSeadragon, G = window.GEOM, T = window.TRESC;
  const FW = G.FW, FH = G.FH, KROKI = T.kroki;
  const LY_PER_PX = G.arcsecPerPx / 206264.806 * G.distanceLy;      // lata świetlne na piksel
  const AU_PER_LY = 63241.08;
  const $ = (s) => document.querySelector(s);
  const NS = "http://www.w3.org/2000/svg";
  const malyRuch = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeSinus = (t) => 0.5 - 0.5 * Math.cos(Math.PI * t);          // łagodny start i koniec (powolny odjazd)
  const kino = () => document.body.classList.contains("kino");

  /* ---------- przeglądarka obrazu ---------- */
  const dzi = (url, w, h) => ({ Image: { xmlns: "http://schemas.microsoft.com/deepzoom/2008", Url: url, Format: "webp", Overlap: "1", TileSize: "510", Size: { Width: String(w), Height: String(h) } } });
  const L = G.layers;
  const viewer = OSD({
    element: $("#osd"),
    showNavigationControl: false,
    drawer: "canvas",
    crossOriginPolicy: false,
    tileSources: [
      { tileSource: { type: "image", url: "kafle/miniatura.jpg", buildPyramid: false }, x: 0, y: 0, width: 1 },
      { tileSource: dzi("kafle/roman_files/", G.CW, G.CH), x: L.roman.x, y: L.roman.y, width: L.roman.width },
      { tileSource: dzi("kafle/webb_files/", 14575, 8441), x: L.webb.x, y: L.webb.y, width: L.webb.width, degrees: L.webb.degrees, opacity: 0 },
      { tileSource: dzi("kafle/hubble_files/", 7757, 3041), x: L.hubble.x, y: L.hubble.y, width: L.hubble.width, degrees: L.hubble.degrees, opacity: 0 }
    ],
    visibilityRatio: 0.1,
    minZoomImageRatio: 0.35,
    maxZoomPixelRatio: 6,
    animationTime: 1.0,
    springStiffness: 6.5,
    blendTime: 0.25,
    gestureSettingsMouse: { clickToZoom: false, dblClickToZoom: true, scrollToZoom: true, flickEnabled: true },
    gestureSettingsTouch: { pinchRotate: false, flickEnabled: true },
    gestureSettingsPen: { clickToZoom: false },
    zoomPerScroll: 1.35,
    preserveImageSizeOnResize: true
  });
  const vp = () => viewer.viewport;
  const warstwy = {};          // thumb, roman, webb, hubble -> TiledImage

  /* ---------- stan ---------- */
  let cur = 0, gotowe = false, lot = null, auto = null, ruchUzytkownika = false, dzwiekWlaczony = true, odblokowane = false, ostatniLot = 0;

  /* ---------- kamera ---------- */
  function wstawki() {
    if (document.body.classList.contains("wstep")) return { l: 0, r: 0, t: 0, b: 0 };   // wstęp: cały ekran, bez panelu
    const mobile = window.matchMedia("(max-width: 820px), (max-aspect-ratio: 4/5)").matches;
    const schowany = document.body.classList.contains("panel-schowany") || kino();
    const gora = $(".gora").getBoundingClientRect().height, dol = $(".dol").getBoundingClientRect().height;
    const p = $("#panel").getBoundingClientRect();
    if (mobile) return { l: 0, r: 0, t: gora, b: schowany ? dol + 40 : window.innerHeight - p.top };
    return { l: 0, r: schowany ? 0 : p.width, t: gora * 0.75, b: dol * 0.75 };
  }
  // widok kroku -> parametry świata (środek, szerokość widoczna, obrót) z uwzględnieniem panelu
  function parametry(v) {
    const W = window.innerWidth, H = window.innerHeight, ins = wstawki();
    const fw = Math.max(80, W - ins.l - ins.r), fh = Math.max(80, H - ins.t - ins.b);
    const sw = v.w, sh = v.h || v.w * 0.58;
    const k = Math.min(fw / sw, fh / sh);                    // piksele ekranu na piksel obrazu
    const rot = v.rot || 0, a = rot * Math.PI / 180;
    const dx = W / 2 - (ins.l + fw / 2), dy = H / 2 - (ins.t + fh / 2);
    const ox = (dx * Math.cos(a) + dy * Math.sin(a)) / k, oy = (-dx * Math.sin(a) + dy * Math.cos(a)) / k;
    return { cx: (v.x + ox) / FW, cy: (v.y + oy) / FW, w: W / k / FW, rot };
  }
  // płynne przybliżanie i przesuwanie (van Wijk i Nuij, jak d3.interpolateZoom)
  function trasa(p0, p1) {
    const rho = Math.SQRT2, rho2 = 2, rho4 = 4;
    const [ux0, uy0, w0] = p0, [ux1, uy1, w1] = p1, dx = ux1 - ux0, dy = uy1 - uy0, d2 = dx * dx + dy * dy;
    if (d2 < 1e-14) {
      const S = Math.log(w1 / w0) / rho;
      return { S: Math.abs(S), f: (t) => [ux0 + t * dx, uy0 + t * dy, w0 * Math.exp(rho * t * S)] };
    }
    const d1 = Math.sqrt(d2);
    const b0 = (w1 * w1 - w0 * w0 + rho4 * d2) / (2 * w0 * rho2 * d1), b1 = (w1 * w1 - w0 * w0 - rho4 * d2) / (2 * w1 * rho2 * d1);
    const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1), S = (r1 - r0) / rho;
    return { S: Math.abs(S), f: (t) => { const s = t * S, c0 = Math.cosh(r0), u = w0 / (rho2 * d1) * (c0 * Math.tanh(rho * s + r0) - Math.sinh(r0)); return [ux0 + u * dx, uy0 + u * dy, w0 * c0 / Math.cosh(rho * s + r0)]; } };
  }
  function ustaw(cx, cy, w, rot) {
    const v = vp();
    v.setRotation(rot, true);
    v.zoomTo(1 / w, null, true);
    v.panTo(new OSD.Point(cx, cy), true);
  }
  function przerwijLot() { if (lot) { cancelAnimationFrame(lot.raf); lot = null; } }
  // opcje: ruch ("sinus" – łagodniejszy), opoznienie (ms przed startem), poKoncu (wywołane po dolocie)
  function lec(view, czas, natychmiast, opcje = {}) {
    przerwijLot();
    const cel = parametry(view), v = vp();
    const c0 = v.getCenter(true), w0 = 1 / v.getZoom(true), r0 = v.getRotation(true);
    let r1 = cel.rot; while (r1 - r0 > 180) r1 -= 360; while (r1 - r0 < -180) r1 += 360;
    if (natychmiast || malyRuch) { ustaw(cel.cx, cel.cy, cel.w, r1); if (opcje.poKoncu) opcje.poKoncu(); return; }
    const tr = trasa([c0.x, c0.y, w0], [cel.cx, cel.cy, cel.w]);
    // bez podanego czasu: lot zależny od odległości, wolniejszy i łagodny (bez „przeskoku” w połowie drogi)
    const dur = czas || clamp(tr.S * 2400, 3600, 14000);
    ostatniLot = natychmiast ? 0 : dur;
    const fe = opcje.ruch === "sinus" || !czas ? easeSinus : ease;
    const t0 = performance.now() + (opcje.opoznienie || 0);
    lot = { raf: 0, poKoncu: opcje.poKoncu || null };
    const krok = (now) => {
      const t = clamp((now - t0) / dur, 0, 1), e = fe(t), [x, y, w] = tr.f(e);
      ustaw(x, y, w, r0 + (r1 - r0) * e);
      if (t < 1) lot.raf = requestAnimationFrame(krok);
      else { const cb = lot.poKoncu; lot = null; if (cb) cb(); }
    };
    lot.raf = requestAnimationFrame(krok);
  }

  /* ---------- warstwy (przenikanie) ---------- */
  const przenikania = {};
  function krycie(nazwa, cel, czas) {
    const it = warstwy[nazwa]; if (!it) return;
    if (przenikania[nazwa]) cancelAnimationFrame(przenikania[nazwa]);
    const start = it.getOpacity(), t0 = performance.now(), dur = malyRuch ? 1 : czas;
    if (Math.abs(start - cel) < 0.001) return;
    const krok = (now) => {
      const t = clamp((now - t0) / dur, 0, 1); it.setOpacity(start + (cel - start) * ease(t));
      if (t < 1) przenikania[nazwa] = requestAnimationFrame(krok); else delete przenikania[nazwa];
    };
    przenikania[nazwa] = requestAnimationFrame(krok);
  }
  function ustawWarstwy(k, czas) {
    const w = k.warstwy || { roman: 1 };
    const roman = w.roman ? 1 : 0;
    krycie("thumb", roman, czas); krycie("roman", roman, czas);
    krycie("webb", w.webb || 0, czas); krycie("hubble", w.hubble || 0, czas);
  }

  /* ---------- nakładki (SVG + etykiety HTML) ---------- */
  const svg = $("#warstwa"), etk = $("#etykiety");
  let ksztalty = [];   // {el, typ, dane}
  function svgEl(tag, attrs, rodzic) { const e = document.createElementNS(NS, tag); for (const a in attrs) e.setAttribute(a, attrs[a]); (rodzic || svg).appendChild(e); return e; }
  function wielokat(pts, styl, zamkniety = true) { const el = svgEl(zamkniety ? "polygon" : "polyline", styl); ksztalty.push({ el, typ: "poly", pts }); return el; }
  function okrag(c, r, styl) { const el = svgEl("circle", styl); ksztalty.push({ el, typ: "circle", c, r }); return el; }
  function prostokat(x0, y0, x1, y1, styl) { return wielokat([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], styl); }
  function etykieta(x, y, html, kl, dx = 0, dy = 0) { const el = document.createElement("div"); el.className = "etk " + (kl || "").split(" ").filter(Boolean).map((c) => "etk-" + c).join(" "); el.innerHTML = html; etk.appendChild(el); ksztalty.push({ el, typ: "html", p: [x, y], dx, dy }); return el; }
  function maska(dziury, styl) { const el = svgEl("path", Object.assign({ "fill-rule": "evenodd" }, styl)); ksztalty.push({ el, typ: "maska", dziury }); return el; }
  const scr = (x, y) => { const p = vp().pixelFromPoint(new OSD.Point(x / FW, y / FW), true); return [p.x, p.y]; };
  function skalaEkranu() { const a = scr(0, 0), b = scr(1000, 0); return Math.hypot(b[0] - a[0], b[1] - a[1]) / 1000; }

  function rysuj() {
    if (!gotowe) return;
    const k = skalaEkranu();
    for (const s of ksztalty) {
      if (s.typ === "poly") s.el.setAttribute("points", s.pts.map((p) => scr(p[0], p[1]).map((v) => v.toFixed(1)).join(",")).join(" "));
      else if (s.typ === "circle") { const c = scr(s.c[0], s.c[1]); s.el.setAttribute("cx", c[0].toFixed(1)); s.el.setAttribute("cy", c[1].toFixed(1)); s.el.setAttribute("r", Math.max(0, s.r * k).toFixed(2)); }
      else if (s.typ === "html") { const c = scr(s.p[0], s.p[1]); s.el.style.left = (c[0] + s.dx) + "px"; s.el.style.top = (c[1] + s.dy) + "px"; }
      else if (s.typ === "maska") {
        const W = window.innerWidth, H = window.innerHeight;
        let d = `M-10,-10H${W + 10}V${H + 10}H-10Z`;
        for (const h of s.dziury) d += "M" + h.map((p) => scr(p[0], p[1]).map((v) => v.toFixed(1)).join(",")).join("L") + "Z";
        s.el.setAttribute("d", d);
      }
    }
    podzialka(k);
    if (document.body.classList.contains("z-licznikiem")) licznikLy(k);
  }

  const KOL = { roman: "#C9A6FF", webb: "#3DE3F0", hubble: "#F791CA", jasny: "#F4F0FF", zolty: "#FFD54A", blekit: "#7AA2FF" };
  const linia = (kolor, grubosc = 2, kreski) => Object.assign({ fill: "none", stroke: kolor, "stroke-width": grubosc, "vector-effect": "non-scaling-stroke", "stroke-linejoin": "round" }, kreski ? { "stroke-dasharray": kreski } : {});
  const srodekWebba = (() => { const f = G.footprints.webb; return [f.reduce((a, p) => a + p[0], 0) / 4, f.reduce((a, p) => a + p[1], 0) / 4]; })();

  function nakladki(kr) {
    svg.innerHTML = ""; etk.innerHTML = ""; ksztalty = [];
    // znaczniki punktów spaceru
    if (kr.modul === "spacer" || kr.modul === "start") {
      KROKI.forEach((p, i) => {
        if (p.modul !== "spacer" || i === cur) return;
        const b = document.createElement("button");
        b.type = "button"; b.className = "znacznik" + (i === cur ? " aktywny" : ""); b.textContent = p.nr;
        b.title = p.tytul; b.setAttribute("aria-label", `Punkt ${p.nr}: ${p.tytul}`);
        b.addEventListener("click", (e) => { e.stopPropagation(); zatrzymajAuto(); idz(i); });
        etk.appendChild(b); ksztalty.push({ el: b, typ: "html", p: p.punkt, dx: 0, dy: 0 });
      });
    }
    if (kr.obrysWebb) {
      wielokat(G.footprints.webb, linia(KOL.webb, 2, "7 6"));
      const f = G.footprints.webb, g = f.reduce((a, p) => (p[1] > a[1] ? p : a), f[0]);
      etykieta(g[0], g[1], "zdjęcie Webba, 2022", "", 0, 16);
    }
    if (kr.kwadrat) {
      const [x, y] = kr.punkt;
      prostokat(x - 500, y - 500, x + 500, y + 500, linia(KOL.webb, 2));
      etykieta(x, y - 500, "1000 × 1000 pikseli ≈ 4 × 4 lata świetlne", "gora", 0, -8);
    }
    if (kr.id === "ksiezyc") {
      const d = 0.518 * 3600 / G.arcsecPerPx, cx = FW / 2, cy = FH / 2;
      for (let i = -1; i <= 1; i++) okrag([cx + i * d, cy], d / 2, Object.assign(linia(KOL.jasny, 2), { fill: "rgba(244,240,255,.07)" }));
      etykieta(cx, cy, "tarcza Księżyca w pełni<small>ok. 0,52° – w skali obrazu</small>", "duza");
      prostokat(0, 0, FW, FH, linia(KOL.webb, 1.5, "4 6"));
      etykieta(FW / 2, FH, "szerokość obrazu ≈ 1,4°", "", 0, 16);
    }
    if (kr.piksel) {
      const [x, y] = kr.piksel, au = G.arcsecPerPx / 206264.806 * G.distanceLy * AU_PER_LY;
      const sun = [x + 0.15, y + 0.5], voy = [sun[0] + 173.1 / au, sun[1]];
      for (let i = -4; i <= 5; i++) { wielokat([[x + i, y - 4], [x + i, y + 5]], linia("rgba(244,240,255,.35)", 1), false); wielokat([[x - 4, y + i], [x + 5, y + i]], linia("rgba(244,240,255,.35)", 1), false); }
      prostokat(x, y, x + 1, y + 1, linia(KOL.webb, 3));
      etykieta(x + 0.5, y, `1 piksel ≈ ${Math.round(au)} j.a.`, "gora duza", 0, -10);
      okrag(sun, 30.07 / au, linia(KOL.blekit, 2));
      okrag(sun, 0.012, { fill: KOL.zolty });
      wielokat([sun, voy], linia(KOL.jasny, 1.5, "5 5"), false);
      okrag(voy, 0.008, { fill: KOL.jasny });
      etykieta(sun[0], sun[1], "Słońce", "lewo", 12, 22);
      etykieta(sun[0], sun[1] - 30.07 / au, "orbita Neptuna", "gora", 0, -6);
      etykieta(voy[0], voy[1], "Voyager 1<small>1 doba świetlna od Ziemi</small>", "", 0, 30);
    }
    if (kr.id === "pola") {
      const [cx, cy] = srodekWebba, box = (w, h, dx = 0) => [cx + dx - w / 2, cy - h / 2, cx + dx + w / 2, cy + h / 2];
      const px = (as) => as / G.arcsecPerPx;
      const det = box(4099, 4099); prostokat(...det, linia(KOL.roman, 2.5)); etykieta(det[0], det[1], "Roman: 1 z 18 detektorów", "lewo", 4, -12);
      const acs = box(px(202), px(202)); prostokat(...acs, linia(KOL.hubble, 2)); etykieta(acs[0], acs[1], "Hubble ACS", "lewo", 4, -12);
      const ir = box(px(136), px(123)); prostokat(...ir, linia(KOL.hubble, 2, "3 3")); etykieta(ir[0], ir[3], "Hubble WFC3/IR", "lewo", 4, 12);
      const m1 = box(px(132), px(132), -px(88)), m2 = box(px(132), px(132), px(88));
      prostokat(...m1, linia(KOL.webb, 2)); prostokat(...m2, linia(KOL.webb, 2)); etykieta(m2[2], m2[1], "Webb NIRCam", "lewo", 6, -12);
      wielokat(G.footprints.webb, linia(KOL.webb, 1.5, "7 6"));
      const f = G.footprints.webb, g = f.reduce((a, p) => (p[1] > a[1] ? p : a), f[0]);
      etykieta(g[0], g[1], "całe zdjęcie Webba (4 ujęcia)", "", 0, 16);
    }
    if (kr.id === "detektory" || kr.id === "mozaika") {
      const d = G.detectors.map((b) => [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]]);
      if (kr.id === "detektory") maska(d, { fill: "rgba(0,0,0,.62)" });
      d.forEach((q) => wielokat(q, linia(KOL.roman, kr.id === "detektory" ? 2 : 1, kr.id === "detektory" ? null : "3 5")));
      const top = Math.min(...G.detectors.map((b) => b[1]));
      const sx = G.detectors.reduce((a, b) => a + b[0] + b[2], 0) / (2 * G.detectors.length);
      if (kr.id === "detektory") etykieta(sx, top, "jedno ujęcie: 18 detektorów", "gora", 0, -8);
    }
    if (kr.id === "mozaika") {
      wielokat(G.coverage, linia(KOL.webb, 2.5));
      [1 / 6, 1 / 2, 5 / 6].forEach((f, i) => etykieta(FW * f, FH * 0.08, `ujęcie ${i + 1}`, "duza"));
    }
    if (kr.eta) {
      const e = G.sky.etacar, n = G.sky.ngc3372, rC = 3600 / G.arcsecPerPx;
      okrag([n.x, n.y], rC, linia(KOL.blekit, 1.5, "6 8"));
      etykieta(n.x, n.y + rC * 0.62, "Mgławica Carina (NGC 3372)<small>przybliżony zasięg</small>", "lewo", -40, 0);
      okrag([n.x, n.y], 260, { fill: KOL.blekit });
      etykieta(n.x, n.y, "środek mgławicy", "", 0, 22);
      okrag([e.x, e.y], 420, { fill: KOL.zolty });
      etykieta(e.x, e.y, "Eta Carinae", "duza", 0, -26);
      prostokat(0, 0, FW, FH, linia(KOL.jasny, 1.5));
      etykieta(FW / 2, FH, "obraz Romana", "", 0, 16);
      kompas([FW * 0.12, FH * 0.2]);
    }
    rysuj();
  }
  // strzałki północy i wschodu z macierzy WCS (y w FITS rośnie w górę)
  function kompas(p) {
    const cd = G.wcs.cd, det = cd[0][0] * cd[1][1] - cd[0][1] * cd[1][0];
    const inv = (xi, eta) => [(cd[1][1] * xi - cd[0][1] * eta) / det, (-cd[1][0] * xi + cd[0][0] * eta) / det];
    const kier = (v) => { const x = v[0], y = -v[1], n = Math.hypot(x, y); return [x / n, y / n]; };
    const N = kier(inv(0, 1)), E = kier(inv(1, 0)), len = 2600;
    wielokat([p, [p[0] + N[0] * len, p[1] + N[1] * len]], linia(KOL.webb, 2.5), false);
    wielokat([p, [p[0] + E[0] * len, p[1] + E[1] * len]], linia(KOL.jasny, 2.5), false);
    etykieta(p[0] + N[0] * len * 1.25, p[1] + N[1] * len * 1.25, "N", "duza");
    etykieta(p[0] + E[0] * len * 1.25, p[1] + E[1] * len * 1.25, "E", "duza");
  }

  /* ---------- podziałka ---------- */
  function latSwietlnych(n) {
    if (n === 1) return "rok świetlny";
    if (!Number.isInteger(n)) return "roku świetlnego";
    const d = n % 10, s = n % 100;
    return d >= 2 && d <= 4 && !(s >= 12 && s <= 14) ? "lata świetlne" : "lat świetlnych";
  }
  function podzialka(k) {
    const lyNaPxEkranu = LY_PER_PX / k, cel = 130 * lyNaPxEkranu;
    const okragla = (v) => { const p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return (m >= 5 ? 5 : m >= 2 ? 2 : 1) * p; };
    let tekst, dl;
    if (cel >= 0.5) { const v = okragla(cel); dl = v / lyNaPxEkranu; tekst = `${String(v).replace(".", ",")} ${latSwietlnych(v)}`; }
    else { const au = okragla(cel * AU_PER_LY); dl = au / AU_PER_LY / lyNaPxEkranu; tekst = `${au.toLocaleString("pl-PL")} j.a.`; }
    $("#podzialka-pasek").style.width = dl.toFixed(0) + "px";
    $("#podzialka-tekst").textContent = tekst;
  }
  // duży licznik szerokości widoku (w trybie kinowym): rośnie razem z oddalaniem, najwyżej do szerokości obrazu
  let ostatniLicznik = "";
  function licznikLy(k) {
    const ly = Math.min(window.innerWidth / k, FW) * LY_PER_PX;
    if (ly < 0.05) {                                       // Układ Słoneczny: szerokość w jednostkach astronomicznych
      const au = ly * AU_PER_LY, t = (au >= 100 ? "ok. " + Math.round(au / 10) * 10 : String(Math.round(au))).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0") + " j.a.";
      if (t !== ostatniLicznik) { $("#ll-wartosc").textContent = t; ostatniLicznik = t; }
      return;
    }
    let liczba, n;
    if (ly >= 100) { n = Math.floor(ly / 10) * 10; liczba = "ok. " + n; }
    else if (ly >= 20) { n = Math.round(ly); liczba = String(n); }
    else { n = 1.5; liczba = ly.toFixed(1).replace(".", ","); }
    const t = `${liczba} ${latSwietlnych(n)}`;
    if (t !== ostatniLicznik) { $("#ll-wartosc").textContent = t; ostatniLicznik = t; }
  }

  /* ---------- Układ Słoneczny w pikselu: rysunek przyklejony do obrazu, widoczny przez cały odjazd ---------- */
  const uklad = $("#uklad"), uctx = uklad.getContext("2d");
  // nazwa, półoś [j.a.], kolor, promień rysunku [px], okres [dni], kąt startowy
  const PLANETY = [["Merkury", 0.387, "#b8b0a3", 2, 88, 2.1], ["Wenus", 0.723, "#f0d6a0", 2.8, 225, 4.0], ["Ziemia", 1, "#5fa8ff", 3, 365, 2.6], ["Mars", 1.524, "#e2734a", 2.4, 687, 5.0],
    ["Jowisz", 5.203, "#e8bf8c", 6, 4333, 0.75], ["Saturn", 9.537, "#f0dba0", 5, 10759, 2.0], ["Uran", 19.19, "#9fe3ee", 3.8, 30687, 3.5], ["Neptun", 30.07, "#6585ff", 3.8, 60190, 5.8]];
  let ukladKrok = null, ukladRaf = 0, ukladT0 = 0, ukladGladkie = null;
  const PAS_KUIPERA = (() => { let z = 7; const los = () => (z = (z * 16807) % 2147483647) / 2147483647; return Array.from({ length: 700 }, () => [31 + 19 * Math.pow(los(), 0.8), los() * Math.PI * 2]); })();
  function unapis(txt, x, y, o = {}) {
    const fs = o.fs || 13;
    uctx.font = `${o.duzy ? "800" : "600"} ${fs}px ${o.duzy ? '"Bricolage Grotesque", "Archivo", system-ui, sans-serif' : '"JetBrains Mono", ui-monospace, monospace'}`;
    uctx.textAlign = o.align || "center"; uctx.textBaseline = "middle";
    if (o.tlo) {
      const w1 = uctx.measureText(txt).width; let w2 = 0;
      if (o.pod) { const f = uctx.font; uctx.font = `400 ${Math.round(fs * 0.86)}px "JetBrains Mono", ui-monospace, monospace`; w2 = uctx.measureText(o.pod).width; uctx.font = f; }
      const sz = Math.max(w1, w2) + 16, wys = (o.pod ? fs * 2.3 : fs * 1.1) + 10;
      uctx.fillStyle = "rgba(8,5,22,.72)"; uctx.beginPath();
      if (uctx.roundRect) uctx.roundRect(x - sz / 2, y - fs * 0.55 - 5, sz, wys, 7); else uctx.rect(x - sz / 2, y - fs * 0.55 - 5, sz, wys);
      uctx.fill();
    }
    uctx.shadowColor = "rgba(0,0,0,.95)"; uctx.shadowBlur = 6;
    uctx.fillStyle = o.kolor || "#F4F0FF"; uctx.fillText(txt, x, y);
    if (o.pod) { uctx.font = `400 ${Math.round(fs * 0.86)}px "JetBrains Mono", ui-monospace, monospace`; uctx.fillStyle = "#C9A6FF"; uctx.fillText(o.pod, x, y + fs * 1.3); }
    uctx.shadowBlur = 0;
  }
  function rysujUklad() {
    const W = window.innerWidth, H = window.innerHeight, d = window.devicePixelRatio || 1;
    if (uklad.width !== Math.round(W * d) || uklad.height !== Math.round(H * d)) { uklad.width = Math.round(W * d); uklad.height = Math.round(H * d); }
    uctx.setTransform(d, 0, 0, d, 0, 0); uctx.clearRect(0, 0, W, H);
    const kr = ukladKrok;
    if (!kr || !gotowe) return;
    const k = skalaEkranu();                                         // piksele ekranu na piksel obrazu
    const gl = k < 4;                                                // wygładzanie obrazu dopiero po oddaleniu
    if (gl !== ukladGladkie && viewer.drawer && viewer.drawer.setImageSmoothingEnabled) { viewer.drawer.setImageSmoothingEnabled(gl); ukladGladkie = gl; }
    const [x, y] = kr.uklad, au = G.arcsecPerPx / 206264.806 * G.distanceLy * AU_PER_LY;   // j.a. na piksel obrazu (ok. 256)
    const sun = [x + 0.15, y + 0.5], S = scr(sun[0], sun[1]), pxAU = k / au;
    const lg = Math.log, t = (performance.now() - ukladT0) / 1000;
    // na początku czarne tło kosmosu zamiast jednolitego koloru piksela
    const kw = k / W;                                                 // ile szerokości ekranu ma jeden piksel obrazu
    const welon = clamp((lg(kw) - lg(0.015)) / (lg(0.6) - lg(0.015)), 0, 1);
    if (welon > 0) { uctx.fillStyle = `rgba(2,1,8,${(0.97 * Math.pow(welon, 0.8)).toFixed(3)})`; uctx.fillRect(0, 0, W, H); }
    // piksel obrazu i jego sąsiedzi
    const aPiks = clamp((0.8 - kw) / 0.25, 0, 1) * clamp((k - 14) / 30, 0, 1);
    if (aPiks > 0) {
      uctx.globalAlpha = aPiks;
      const a0 = scr(x, y), a1 = scr(x + 1, y + 1);
      uctx.strokeStyle = "rgba(244,240,255,.28)"; uctx.lineWidth = 1;
      uctx.beginPath();
      for (let i = -6; i <= 7; i++) {
        const p = scr(x + i, y - 6), q = scr(x + i, y + 7), r = scr(x - 6, y + i), s2 = scr(x + 7, y + i);
        uctx.moveTo(p[0], p[1]); uctx.lineTo(q[0], q[1]); uctx.moveTo(r[0], r[1]); uctx.lineTo(s2[0], s2[1]);
      }
      uctx.stroke();
      uctx.strokeStyle = "#3DE3F0"; uctx.lineWidth = 2.5; uctx.strokeRect(a0[0], a0[1], a1[0] - a0[0], a1[1] - a0[1]);
      if (k > 70) unapis(`1 piksel tego zdjęcia ≈ ${Math.round(au)} j.a.`, clamp((a0[0] + a1[0]) / 2, 130, W - 130), Math.max(a0[1] - 16, 40), { kolor: "#3DE3F0", fs: 14, tlo: true });
      uctx.globalAlpha = 1;
    }
    // Układ Słoneczny
    const rNep = 30.07 * pxAU, rDuzy = Math.min(W, H) * 0.3, skala = Math.min(1, rNep / rDuzy), aU = clamp((rNep - 4) / 26, 0, 1);
    if (aU > 0) {
      uctx.globalAlpha = aU;
      // Pas Kuipera
      if (rNep > 40) {
        uctx.fillStyle = "rgba(201,186,255,.5)";
        for (const [r0, k0] of PAS_KUIPERA) { const r = r0 * pxAU, kk = k0 + (malyRuch ? 0 : t * 0.004); uctx.fillRect(S[0] + Math.cos(kk) * r, S[1] + Math.sin(kk) * r, 1.2, 1.2); }
      }
      PLANETY.forEach(([nazwa, a, kol, r, okres, k0]) => {
        const ro = a * pxAU;
        if (ro < 1.2) return;
        uctx.strokeStyle = "rgba(122,162,255,.38)"; uctx.lineWidth = 1; uctx.beginPath(); uctx.arc(S[0], S[1], ro, 0, Math.PI * 2); uctx.stroke();
        const kat = k0 + (malyRuch ? 0 : t * 2 * Math.PI * 18 / okres), px = S[0] + Math.cos(kat) * ro, py = S[1] + Math.sin(kat) * ro;
        const rp = Math.max(0.9, r * skala);
        uctx.fillStyle = kol; uctx.beginPath(); uctx.arc(px, py, rp, 0, Math.PI * 2); uctx.fill();
        if (nazwa === "Saturn" && rp > 2.5) { uctx.strokeStyle = "rgba(240,219,160,.8)"; uctx.lineWidth = 1; uctx.beginPath(); uctx.ellipse(px, py, rp * 2, rp * 0.7, -0.4, 0, Math.PI * 2); uctx.stroke(); }
        if (rNep > rDuzy * 0.6 && ["Ziemia", "Jowisz", "Saturn", "Uran", "Neptun"].includes(nazwa)) unapis(nazwa, px, py + rp + 12, { fs: 13, kolor: "#dfe6ff" });
      });
      // Słońce
      const rs = Math.max(2.2, 5 * skala), g = uctx.createRadialGradient(S[0], S[1], 0, S[0], S[1], rs * 5);
      g.addColorStop(0, "rgba(255,236,170,1)"); g.addColorStop(0.25, "rgba(255,200,90,.55)"); g.addColorStop(1, "rgba(255,170,60,0)");
      uctx.fillStyle = g; uctx.beginPath(); uctx.arc(S[0], S[1], rs * 5, 0, Math.PI * 2); uctx.fill();
      uctx.fillStyle = "#fff6d8"; uctx.beginPath(); uctx.arc(S[0], S[1], rs, 0, Math.PI * 2); uctx.fill();
      if (rNep > rDuzy * 0.6) unapis("Słońce", S[0], S[1] - rs * 5 - 6, { fs: 12, kolor: "#FFD27A" });
      if (rNep > rDuzy * 0.42) unapis("orbita Neptuna", S[0], S[1] - rNep - 12, { fs: 12, kolor: "#9db6ff" });
      // Voyager 1: najdalszy wysłany przez ludzi obiekt (ok. 173 j.a., doba świetlna)
      const rv = 173.1 * pxAU;
      if (rv < W * 1.5 && rv > 30) {
        const vx = S[0] + rv * Math.cos(-0.35), vy = S[1] + rv * Math.sin(-0.35);
        uctx.setLineDash([5, 5]); uctx.strokeStyle = "rgba(244,240,255,.55)"; uctx.beginPath(); uctx.moveTo(S[0], S[1]); uctx.lineTo(vx, vy); uctx.stroke(); uctx.setLineDash([]);
        uctx.fillStyle = "#F4F0FF"; uctx.beginPath(); uctx.arc(vx, vy, 2.2, 0, Math.PI * 2); uctx.fill();
        if (rv > 70) unapis("Voyager 1", vx, vy - 14, { fs: 12, pod: "1 doba świetlna od Ziemi" });
      }
      uctx.globalAlpha = 1;
    }
    // stały znacznik: Układ Słoneczny jest za mały, żeby go zobaczyć, ale wiadomo, gdzie jest
    const aZn = clamp((48 - rNep) / 30, 0, 1);
    if (aZn > 0) {
      uctx.globalAlpha = aZn;
      const r = Math.max(13, rNep * 1.35), puls = malyRuch ? 0.5 : (t * 0.7) % 1;
      uctx.strokeStyle = "rgba(0,0,0,.6)"; uctx.lineWidth = 5;
      uctx.beginPath(); uctx.arc(S[0], S[1], r, 0, Math.PI * 2); uctx.stroke();
      uctx.strokeStyle = "#3DE3F0"; uctx.lineWidth = 2.5;
      uctx.beginPath(); uctx.arc(S[0], S[1], r, 0, Math.PI * 2); uctx.stroke();
      uctx.globalAlpha = aZn * (1 - puls); uctx.beginPath(); uctx.arc(S[0], S[1], r + puls * 22, 0, Math.PI * 2); uctx.stroke();
      uctx.globalAlpha = aZn;
      uctx.fillStyle = "#FFD27A"; uctx.beginPath(); uctx.arc(S[0], S[1], 2, 0, Math.PI * 2); uctx.fill();
      const podSpodem = aPiks > 0.05;                                 // gdy widać obrys piksela, podpis idzie pod kółko
      unapis("Układ Słoneczny", S[0], podSpodem ? S[1] + r + 22 : S[1] - r - 34, { fs: 15, kolor: "#3DE3F0", pod: k > 0.6 ? "do orbity Neptuna" : "tu zmieściłby się cały", tlo: true });
      uctx.globalAlpha = 1;
    }
  }
  function petlaUkladu() { rysujUklad(); ukladRaf = ukladKrok ? requestAnimationFrame(petlaUkladu) : 0; }
  function ustawUklad(k) {
    ukladKrok = k.uklad ? k : null; ukladGladkie = null;
    if (ukladKrok) { ukladT0 = performance.now(); if (!ukladRaf) ukladRaf = requestAnimationFrame(petlaUkladu); }
    else { cancelAnimationFrame(ukladRaf); ukladRaf = 0; rysujUklad(); }
  }

  /* ---------- panel ---------- */
  // twarde spacje: po jednoliterowych spójnikach i przyimkach oraz między liczbą a jednostką (bez „sierotek” na końcu wiersza)
  const typo = (s) => String(s).replace(/(^|[\s(„])([aiouwzAIOUWZ]) /g, "$1$2\u00A0").replace(/(\d) (?=[^\s\d])/g, "$1\u00A0").replace(/ (–) /g, "\u00A0$1 ");
  const esc = (s) => typo(String(s)).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  function nazwaModulu(id) { return (T.moduly.find((m) => m.id === id) || { nazwa: "" }).nazwa; }
  const krokPoId = (id) => KROKI.findIndex((s) => s.id === id);
  /* ---------- kanały kolorów: filtr SVG (feColorMatrix) nałożony na cały obraz ---------- */
  const KANALY_ROMAN = { r: ["czerwony", "F158 · F184 · F213"], g: ["zielony", "F106 · F129"], b: ["niebieski", "F062 · F087"] };
  const kan = { r: true, g: true, b: true, szary: false, aktywne: false };
  function ustawKanaly() {
    const osd = $("#osd"), pelny = kan.r && kan.g && kan.b && !kan.szary;
    document.body.classList.toggle("filtr-kanalow", kan.aktywne && !pelny);
    if (!kan.aktywne || pelny) { osd.style.filter = ""; return; }
    const c = ["r", "g", "b"], ile = c.filter((x) => kan[x]).length || 1, zaden = !c.some((x) => kan[x]);
    const wiersze = zaden ? [0, 1, 2].map(() => "0.3333 0.3333 0.3333 0 0") : kan.szary
      ? [0, 1, 2].map(() => c.map((x) => (kan[x] ? (1 / ile).toFixed(4) : "0")).concat(["0", "0"]).join(" "))
      : c.map((x, i) => [0, 1, 2].map((j) => (j === i && kan[x] ? "1" : "0")).concat(["0", "0"]).join(" "));
    $("#kanaly-m").setAttribute("values", wiersze.concat(["0 0 0 1 0"]).join("  "));
    osd.style.filter = "url(#kanaly)";
  }
  function kanalyKrok(k) {
    kan.aktywne = !!k.kanaly;
    const st = (k.kanaly && k.kanaly.start) || { r: 1, g: 1, b: 1, szary: 0 };
    kan.r = !!st.r; kan.g = !!st.g; kan.b = !!st.b; kan.szary = !!st.szary;
    ustawKanaly();
  }
  function przelacznikKanalow(k) {
    const E = k.kanaly.etykiety || KANALY_ROMAN;
    return `<div class="kanaly" role="group" aria-label="Kanały kolorów">${["r", "g", "b"].map((c) => `<button type="button" class="kanal kanal-${c}" data-kanal="${c}" aria-pressed="${kan[c]}"><b>${esc(E[c][0])}</b><small>${esc(E[c][1])}</small></button>`).join("")}<button type="button" class="kanal-szary" data-szary aria-pressed="${kan.szary}">czarno-biało, jak surowe zdjęcie</button><p class="kanaly-uwaga" hidden>Bez filtrów detektor rejestruje całe światło naraz i nie wie, jakiego było koloru – obraz jest czarno-biały.</p></div>`;
  }
  function odswiezPrzelacznik() {
    document.querySelectorAll("#panel-tresc [data-kanal]").forEach((b) => b.setAttribute("aria-pressed", String(kan[b.dataset.kanal])));
    const sz = $("#panel-tresc [data-szary]"); if (sz) sz.setAttribute("aria-pressed", String(kan.szary));
    const uw = $("#panel-tresc .kanaly-uwaga"); if (uw) uw.hidden = ["r", "g", "b"].some((x) => kan[x]);
  }
  // pasek widma: zakres widzialny i pasma filtrów (µm)
  const PASMA = {
    roman: [[0.48, 0.76, "b", "F062"], [0.76, 0.98, "b", "F087"], [0.93, 1.19, "g", "F106"], [1.13, 1.45, "g", "F129"], [1.38, 1.77, "r", "F158"], [1.68, 2.00, "r", "F184"], [1.95, 2.30, "r", "F213"]],
    hubble: [[0.4995, 0.5045, "b", "tlen"], [0.6545, 0.6615, "g", "wodór"], [0.6695, 0.6765, "r", "siarka"]]
  };
  function widmo(rodzaj) {
    const W = 320, x0 = 8, x1 = 312, od = 0.38, doo = 2.4, X = (um) => x0 + (um - od) / (doo - od) * (x1 - x0);
    const kol = { r: "#FF5A6A", g: "#4BE3A0", b: "#5AA0FF" };
    const pasma = PASMA[rodzaj];
    let s = `<svg class="widmo" viewBox="0 0 ${W} 74" role="img" aria-label="${rodzaj === "roman" ? "Pasma siedmiu filtrów Romana na tle zakresu światła widzialnego" : "Trzy wąskie filtry Hubble'a w zakresie światła widzialnego"}">`;
    s += `<defs><linearGradient id="tecza-${rodzaj}" x1="0" x2="1"><stop offset="0" stop-color="#7b3cff"/><stop offset=".22" stop-color="#2f6bff"/><stop offset=".4" stop-color="#22d0a0"/><stop offset=".58" stop-color="#e8e83a"/><stop offset=".78" stop-color="#ff8a2a"/><stop offset="1" stop-color="#e0283a"/></linearGradient></defs>`;
    s += `<rect x="${X(0.38)}" y="30" width="${X(0.75) - X(0.38)}" height="10" fill="url(#tecza-${rodzaj})" rx="2"/>`;
    s += `<rect x="${X(0.75)}" y="30" width="${X(2.4) - X(0.75)}" height="10" fill="rgba(168,85,247,.18)" rx="2"/>`;
    s += `<text x="${(X(0.38) + X(0.75)) / 2}" y="25" class="w-op">widzimy</text><text x="${(X(0.75) + X(2.4)) / 2}" y="25" class="w-op">podczerwień – nie widzimy</text>`;
    pasma.forEach(([a, b, c, n], i) => {
      const xa = X(a), xb = Math.max(X(b), xa + 2.2), y = rodzaj === "roman" ? 44 + (i % 2) * 9 : 44;
      s += `<rect x="${xa}" y="${y}" width="${xb - xa}" height="7" fill="${kol[c]}" rx="1.5" opacity=".9"/>`;
      if (rodzaj === "roman" || i === 0) s += `<text x="${(xa + xb) / 2}" y="${rodzaj === "roman" ? 70 - (i % 2 ? 0 : 0) : 62}" class="w-n${i % 2 && rodzaj === "roman" ? " w-n2" : ""}">${n}</text>`;
    });
    if (rodzaj === "hubble") s += `<text x="${X(0.68) + 6}" y="62" class="w-n w-l">wodór · siarka</text>`;
    [0.5, 1, 1.5, 2].forEach((u) => { s += `<line x1="${X(u)}" x2="${X(u)}" y1="10" y2="14" stroke="rgba(244,240,255,.4)"/><text x="${X(u)}" y="8" class="w-t">${String(u).replace(".", ",")} µm</text>`; });
    return s + `</svg>`;
  }

  function panel(k) {
    let h = `<p class="modul">${esc(nazwaModulu(k.modul))}${k.nr ? " · punkt " + k.nr : ""}</p><h1>${esc(k.tytul)}</h1>`;
    if (k.podtytul) h += `<p class="podtytul">${esc(k.podtytul)}</p>`;
    if (k.hak) h += `<p class="hak">${esc(k.hak)}</p>`;
    if (k.lead) h += `<p class="lead">${esc(k.lead)}</p>`;
    if (k.liczba) h += `<div class="liczba"><b>${esc(k.liczba[0])}</b><span>${esc(k.liczba[1])}</span></div>`;
    if (k.os) h += `<ol class="os">${k.os.map(([kiedy, co]) => `<li><b>${esc(kiedy)}</b><span>${esc(co)}</span></li>`).join("")}</ol>`;
    if (k.kroki) h += `<ol class="kroki-lista">${k.kroki.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>`;
    if (k.widmo) h += widmo(k.widmo);
    if (k.kanaly) h += przelacznikKanalow(k);
    if (k.fakty) h += `<div class="fakty">${k.fakty.map((f) => `<div class="fakt"><b>${esc(f[0])}</b><span>${esc(f[1])}</span></div>`).join("")}</div>`;
    (k.sekcje || []).forEach((s) => { h += `<section class="sekcja"><h2>${esc(s.p)}</h2><p>${esc(s.t)}</p></section>`; });
    if (k.pytanie) {
      const q = k.pytanie;
      h += `<div class="quiz"><span class="quiz-znak">Zgadnij</span><p class="quiz-p">${esc(q.p)}</p><div class="quiz-odp">${q.odp.map((o, i) => `<button type="button" data-odp="${i}">${esc(o)}</button>`).join("")}</div><p class="quiz-wyj" hidden></p></div>`;
    }
    const przejscia = [];
    if (k.zobacz && krokPoId(k.zobacz) >= 0) przejscia.push([k.zobacz, "Zobacz to na zdjęciu Romana"]);
    if (k.etapZycia && krokPoId(k.etapZycia) >= 0) przejscia.push([k.etapZycia, "Który to etap życia gwiazdy?"]);
    if (przejscia.length) h += `<div class="przejdz">${przejscia.map(([id, t]) => `<button type="button" data-idz="${id}">${esc(t)} <span class="str">→</span></button>`).join("")}</div>`;
    if (k.linki) h += `<div class="przejdz">${k.linki.map(([u, t]) => `<a class="link-zewn" href="${u}" target="_blank" rel="noopener">${esc(t)} <span class="str">↗</span></a>`).join("")}</div>`;
    if (k.dociekliwi) h += `<details class="dociekliwi"><summary>Dla dociekliwych</summary><p>${esc(k.dociekliwi)}</p></details>`;
    if (k.id === "start") h += `<p class="przejdz"><button type="button" data-wstep>▶ Obejrzyj wstęp jeszcze raz</button></p>`;
    if (k.koniec) h += `<div class="qr-panel"><a class="qr" href="${T.adres}" target="_blank" rel="noopener">${qrSvg(T.adres)}</a><p>${esc(T.adres.replace("https://", ""))}</p></div>`;
    if (k.modul === "spacer") h += `<p class="uwaga">Kliknij numer na obrazie, aby przejść do punktu.</p>`;
    if (k.scena === "cykl") h += `<p class="uwaga">Animacja jest schematem: rozmiary i czasy nie są w skali.</p>`;
    if (k.uwaga) h += `<p class="uwaga">${esc(k.uwaga)}</p>`;
    $("#panel-tresc").innerHTML = h;
    $("#panel-tresc").scrollTop = 0;
  }
  function odpowiedz(b) {
    const q = KROKI[cur].pytanie; if (!q) return;
    const box = b.closest(".quiz"); if (box.classList.contains("odpowiedziane")) return;
    const i = Number(b.dataset.odp), dobrze = i === q.ok;
    box.classList.add("odpowiedziane");
    box.querySelectorAll(".quiz-odp button").forEach((x) => { x.disabled = true; if (Number(x.dataset.odp) === q.ok) x.classList.add("dobrze"); });
    if (!dobrze) b.classList.add("zle");
    const w = box.querySelector(".quiz-wyj");
    w.innerHTML = `<b>${dobrze ? "Dobrze!" : "Nie tym razem."}</b> ${esc(q.wyj)}`;
    w.hidden = false;
    if (w.scrollIntoView) w.scrollIntoView({ block: "nearest", behavior: malyRuch ? "auto" : "smooth" });
    sygnal(dobrze);
  }

  /* ---------- nawigacja ---------- */
  function zakladki() {
    const nav = $("#zakladki");
    nav.innerHTML = "";
    T.moduly.forEach((m) => {
      if (m.ukryta) return;
      const b = document.createElement("button");
      b.type = "button"; b.className = "zakladka"; b.dataset.modul = m.id;
      b.innerHTML = `<span class="pelna">${esc(m.nazwa)}</span><span class="krotka">${esc(m.krotka || m.nazwa)}</span>`;
      b.addEventListener("click", () => { zatrzymajAuto(); idz(KROKI.findIndex((k) => k.modul === m.id)); });
      nav.appendChild(b);
    });
  }
  function odswiezNawigacje() {
    const k = KROKI[cur];
    document.querySelectorAll(".zakladka").forEach((b) => b.classList.toggle("aktywna", b.dataset.modul === k.modul));
    pokazAktywny($("#zakladki"), $(".zakladka.aktywna"));
    $("#nr").textContent = `${cur + 1} / ${KROKI.length}`;
    $("#b-wstecz").disabled = cur === 0;
    $("#b-dalej").disabled = cur === KROKI.length - 1;
    const n = $("#napis"); n.textContent = k.etykieta || ""; n.classList.toggle("widoczny", !!k.etykieta);
  }
  // na wąskim ekranie pasek przewija się tak, żeby aktywny przycisk był widoczny
  function pokazAktywny(kont, el) {
    if (!kont || !el || kont.scrollWidth <= kont.clientWidth + 1) return;
    const cel = kont.scrollLeft + (el.getBoundingClientRect().left - kont.getBoundingClientRect().left) - (kont.clientWidth - el.offsetWidth) / 2;
    kont.scrollTo({ left: Math.max(0, cel), behavior: malyRuch ? "auto" : "smooth" });
  }
  /* ---------- sceny zamiast obrazu: „Życie gwiazd” (js/zycie.js) i „Trzy teleskopy” (js/teleskopy.js) ---------- */
  function scena(k) {
    const typ = k.scena || "", pasek = $("#cykl-pasek");
    document.body.classList.toggle("scena", !!typ);
    document.body.classList.toggle("scena-cykl", typ === "cykl");
    document.body.classList.toggle("scena-teleskop", typ === "teleskop" || typ === "makro" || typ === "widmo");
    if (typ) {
      const przewiniecie = pasek.dataset.typ === typ ? pasek.scrollLeft : 0;
      pasek.dataset.typ = typ;
      pasek.setAttribute("aria-label", typ === "cykl" ? "Etapy życia gwiazdy" : typ === "makro" ? "Skala makro" : typ === "widmo" ? "Światło i widmo" : "Trzy teleskopy");
      pasek.innerHTML = KROKI.map((s, i) => (s.scena === typ ? `<button type="button" data-krok="${i}" class="${i === cur ? "aktywny" : ""}">${s.nrEtapu || Number.isFinite(s.etap) ? `<span class="nr">${esc(s.nrEtapu || String(s.etap + 1))}</span>` : ""}${esc(s.krotki || s.tytul)}</button>` : "")).join("");
      pasek.hidden = false;
      pasek.scrollLeft = przewiniecie;
      pokazAktywny(pasek, pasek.querySelector(".aktywny"));
    } else pasek.hidden = true;
    if (window.ZYCIE) { if (typ === "cykl") window.ZYCIE.start(k.etap); else window.ZYCIE.stop(); }
    if (window.TELESKOPY) { if (typ === "teleskop" || typ === "makro") window.TELESKOPY.pokaz(k); else window.TELESKOPY.schowaj(); }
    if (window.WIDMO) { if (typ === "widmo") window.WIDMO.pokaz(k); else window.WIDMO.schowaj(); }
  }
  const NATEZENIE = { start: 0.4, spacer: 0.45, skala: 0.45, kolory: 0.45, widmo: 0.45, teleskopy: 0.6, trzy: 0.5, gwiazdy: 0.55, jak: 0.4, koniec: 0.4 };
  const natezenieModulu = (k) => NATEZENIE[k.modul] || 0.45;
  function koniecKina(i) {
    if (cur !== i || !kino()) return;
    document.body.classList.remove("kino");
    dzwiekNatezenie(natezenieModulu(KROKI[i]), 8);
    setTimeout(() => { if (cur === i && !ruchUzytkownika) lec(widokKroku(KROKI[i]), 2600, false, { ruch: "sinus" }); }, 900);
    setTimeout(() => { if (cur === i) document.body.classList.remove("z-licznikiem"); }, 7000);
  }
  function przerwijKino() {
    if (!kino()) return;
    document.body.classList.remove("kino");
    dzwiekNatezenie(natezenieModulu(KROKI[cur]), 4);
  }
  function specjalne(k) {
    const v = vp();
    const duzePrzyblizenie = k.piksel || k.uklad;
    v.maxZoomPixelRatio = duzePrzyblizenie ? 5000 : 6;
    if (viewer.drawer && viewer.drawer.setImageSmoothingEnabled) viewer.drawer.setImageSmoothingEnabled(!duzePrzyblizenie);
    if (k.modul === "teleskopy" || k.id === "mozaika") ["webb", "hubble"].forEach((n) => warstwy[n] && warstwy[n].setPreload(true));
  }
  let timerSceny = 0;
  // widok kroku; na ekranie pionowym krok może podać własną szerokość (np. Układ Słoneczny wypełnia wąski ekran)
  const pionowy = () => window.innerHeight > window.innerWidth * 1.2;
  const widokKroku = (k) => (k.pion && pionowy() ? Object.assign({}, k.view, k.pion) : k.view);
  function idz(i, opcje = {}) {
    if (!gotowe) return;
    i = clamp(i, 0, KROKI.length - 1);
    const poprzedni = KROKI[cur]; cur = i;
    const k = KROKI[i];
    ruchUzytkownika = false;
    if (k.modul === "skala" && window.TELESKOPY && window.TELESKOPY.wczytajMapy) window.TELESKOPY.wczytajMapy();
    const kinowy = !!k.kino && !opcje.natychmiast && !malyRuch;
    document.body.classList.toggle("kino", kinowy);
    document.body.classList.toggle("z-licznikiem", !!k.licznik);
    ostatniLicznik = "";
    scena(k);
    kanalyKrok(k); panel(k); odswiezNawigacje(); specjalne(k);
    const czasPrzenikania = k.przenikanie || (poprzedni && poprzedni.view.rot && k.view.rot ? 2600 : 1800);
    nakladki(k);
    clearTimeout(timerSceny);
    if (k.scena) {
      // scena zasłania cały obraz: kamera i warstwy przestawiają się od razu, a obraz pod spodem się nie rysuje
      const zaScena = () => { if (cur !== i) return; if (lot) { cancelAnimationFrame(lot.raf); lot = null; } ustawWarstwy(k, 1); lec(k.view, 0, true); document.body.classList.add("scena-pelna"); };
      if (opcje.natychmiast || document.body.classList.contains("scena-pelna")) zaScena(); else timerSceny = setTimeout(zaScena, 750);
    } else {
      document.body.classList.remove("scena-pelna");
      ustawWarstwy(k, opcje.natychmiast ? 1 : czasPrzenikania);
      if (k.odWidoku && !opcje.natychmiast && !malyRuch) {                         // ujęcie startowe (np. Układ Słoneczny), potem odjazd
        const start = Object.assign({}, k.odWidoku, { w: k.odWidoku.w * (pionowy() ? 0.55 : 1) });
        const c = vp().getCenter(true), szer = FW / vp().getZoom(true);             // obecna szerokość widoku w pikselach obrazu
        const blisko = szer < start.w * 3 && Math.hypot(c.x * FW - start.x, c.y * FW - start.y) < start.w * 2;
        if (!blisko) lec(start, 0, true);
      }
      lec(widokKroku(k), k.czas, opcje.natychmiast, { ruch: k.ruch, opoznienie: k.opoznienie, poKoncu: kinowy ? () => koniecKina(i) : null });
    }
    ustawUklad(k);
    if (!opcje.bezAdresu) history.replaceState(null, "", "#k=" + k.id);
    dzwiek(true);
    if (kinowy) dzwiekNatezenie(1, ((k.czas || 30000) + (k.opoznienie || 0)) / 1000 * 0.8);
    else dzwiekNatezenie(natezenieModulu(k), 4);
    planujAuto();
  }
  const dalej = () => idz(cur + 1), wstecz = () => idz(cur - 1);

  /* ---------- pokaz automatyczny: kolejne kroki same, w tempie czytania ---------- */
  function czasCzytania(k) {
    const tekst = [k.hak, k.lead, k.pytanie && k.pytanie.p].concat((k.sekcje || []).map((x) => x.t), (k.os || []).map((x) => x[1]), k.kroki || []).filter(Boolean).join(" ");
    const slowa = tekst.split(/\s+/).filter(Boolean).length;
    return clamp(6000 + slowa * 380, 14000, 45000);           // ok. 160 słów na minutę
  }
  function pasekAuto(ms) {
    const p = $("#b-auto .auto-pasek"); if (!p) return;
    p.style.transition = "none"; p.style.transform = "scaleX(0)";
    if (ms > 0) { void p.offsetWidth; p.style.transition = `transform ${ms}ms linear`; p.style.transform = "scaleX(1)"; }
  }
  function zatrzymajAuto() {
    if (!auto) return;
    clearTimeout(auto); auto = null;
    $("#b-auto").setAttribute("aria-pressed", "false"); pasekAuto(0);
  }
  function planujAuto(ms) {
    if (!auto) return;
    clearTimeout(auto);
    const k = KROKI[cur];
    const czas = ms || (k.kino ? (k.czas || 0) + (k.opoznienie || 0) + 12000 : czasCzytania(k) + Math.min(ostatniLot * 0.6, 7000) + (k.widok === "wideo" ? 4000 : 0));
    pasekAuto(czas);
    auto = setTimeout(() => { if (cur >= KROKI.length - 1) zatrzymajAuto(); else dalej(); }, czas);
  }
  function przelaczAuto() {
    if (auto) { zatrzymajAuto(); return; }
    $("#b-auto").setAttribute("aria-pressed", "true");
    auto = -1; planujAuto(2500);           // pierwszy krok po chwili, żeby było widać, że pokaz ruszył
  }

  /* ---------- filmowy wstęp: Hubble 2008 → Webb 2022 → Roman 2026, potem powolne oddalenie ---------- */
  const wstep = { aktywny: false, brama: false, timery: [] };
  const czekaj = (ms) => new Promise((ok, zle) => {
    const t = setTimeout(() => (wstep.aktywny ? ok() : zle(new Error("pominięto"))), ms);
    wstep.timery.push(t);
  });
  async function napisWstepu(rok, tekst, ms, styl) {
    const el = $("#wstep-tekst");
    el.className = "wstep-tekst" + (styl ? " " + styl : "");
    el.innerHTML = (rok ? `<span class="wstep-rok">${esc(rok)}</span>` : "") + `<span class="wstep-zdanie">${esc(tekst)}</span>`;
    void el.offsetWidth; el.classList.add("widoczny");
    await czekaj(ms);
    el.classList.remove("widoczny");
    await czekaj(1000);
  }
  function zaslonaWstepu(widoczna, ms) {
    const z = $("#wstep-zaslona");
    z.style.transition = `opacity ${ms}ms ease`; z.style.opacity = widoczna ? "1" : "0";
  }
  // na ekranie pionowym (telefon) kadry wstępu są ciaśniejsze, żeby zdjęcie nie było cienkim paskiem
  function kadrWstepu(w, f = 1) {
    const g = f * (window.innerHeight > window.innerWidth * 1.2 ? 0.6 : 1);
    return Object.assign({}, w, { w: w.w * g, h: w.h ? w.h * g : undefined });
  }
  function pokazBrame() {
    wstep.aktywny = true; wstep.brama = true;
    document.body.classList.add("wstep", "wstep-czeka");
    $("#wstep").hidden = false;
    zaslonaWstepu(true, 0);
    ustawWarstwy({ warstwy: { hubble: 1 } }, 0);
    ["webb", "roman"].forEach((n) => { if (warstwy[n] && warstwy[n].setPreload) warstwy[n].setPreload(true); });
    const hub = KROKI[krokPoId("hubble")].view;
    lec(kadrWstepu(hub, 0.8), 0, true);
    setTimeout(() => $("#wstep-start").focus(), 50);
  }
  async function grajWstep() {
    const brama = wstep.brama;
    if (!brama) pokazBrame();
    wstep.brama = false;
    document.body.classList.remove("wstep-czeka");
    zatrzymajAuto(); przerwijKino();
    odblokuj(); dzwiek(true); dzwiekNatezenie(0.3, 3);
    const v = (id) => KROKI[krokPoId(id)].view, hub = v("hubble"), webb = v("webb"), cale = KROKI[0].view;
    try {
      await czekaj(700);
      setTimeout(() => { if (wstep.aktywny) { zaslonaWstepu(false, 4500); lec(kadrWstepu(hub), 12000, false, { ruch: "sinus" }); } }, 1300);
      await napisWstepu("2008", "Kosmiczny Teleskop Hubble'a fotografuje fragment Mgławicy Carina.", 5600);
      await napisWstepu("", "Widać obłoki gazu i pyłu. W ich wnętrzu rodzą się gwiazdy.", 5200);
      ustawWarstwy({ warstwy: { webb: 1 } }, 5200); lec(kadrWstepu(webb), 7000, false, { ruch: "sinus" });
      await napisWstepu("2022", "To samo miejsce fotografuje Teleskop Jamesa Webba. Widzi w podczerwieni, która lepiej przenika przez pył.", 6800);
      lec(kadrWstepu(webb, 0.88), 20000, false, { ruch: "sinus" });          // powolne zbliżanie trwa też przy pojawieniu się Romana
      await napisWstepu("", "Pojawiają się gwiazdy, których wcześniej nie było widać.", 5200);
      ustawWarstwy({ warstwy: { roman: 1 } }, 6500);
      await napisWstepu("7 grudnia 2026", "NASA pokazuje pierwsze zdjęcia nowego teleskopu: Nancy Grace Roman.", 6800);
      await napisWstepu("", "Na pierwszy rzut oka – podobne zdjęcie.", 3800);
      await napisWstepu("", "Ale to tylko jego mały wycinek.", 3400);
      ostatniLicznik = ""; document.body.classList.add("z-licznikiem");
      dzwiekNatezenie(1, 32);
      lec(cale, 42000, false, { ruch: "sinus" });
      await czekaj(9000);
      await napisWstepu("", "Jednym ujęciem Roman obejmuje ok. 100 razy więcej nieba niż Hubble.", 6200);
      await czekaj(4500);
      await napisWstepu("", "Cały obraz ma ponad miliard pikseli.", 5600);
      await czekaj(11500);
      document.body.classList.remove("z-licznikiem");
      await napisWstepu("Mgławica Carina · ok. 7600 lat świetlnych od Ziemi", "Carina Nebula", 5600, "tytul");
      await napisWstepu("", "Co jeszcze kryje to zdjęcie?", 4400);
      koniecWstepu();
    } catch (e) { /* wstęp pominięty */ }
  }
  function koniecWstepu() {
    if (!wstep.aktywny) return;
    wstep.aktywny = false; wstep.brama = false;
    wstep.timery.forEach(clearTimeout); wstep.timery = [];
    przerwijLot();
    document.body.classList.remove("wstep", "wstep-czeka", "z-licznikiem");
    $("#wstep-tekst").classList.remove("widoczny");
    zaslonaWstepu(false, 600);
    setTimeout(() => { if (!wstep.aktywny) $("#wstep").hidden = true; }, 700);
    ruchUzytkownika = false;
    idz(0, { natychmiast: false });
  }
  $("#wstep-start").addEventListener("click", grajWstep);
  $("#wstep-pomin").addEventListener("click", koniecWstepu);

  /* ---------- udostępnianie ---------- */
  function qrSvg(url) { const q = window.qrcode(0, "M"); q.addData(url); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
  function biezacyAdres() {
    const k = KROKI[cur];
    if (!ruchUzytkownika) return T.adres + "#k=" + k.id;
    const v = vp(), c = v.getCenter(true), w = 1 / v.getZoom(true);
    const ins = wstawki(), W = window.innerWidth;
    const fw = W - ins.l - ins.r, kk = W / (w * FW);   // piksele ekranu na piksel obrazu
    const rot = v.getRotation(true);
    return T.adres + `#k=${k.id}&v=${Math.round(c.x * FW)},${Math.round(c.y * FW)},${Math.max(1, Math.round(fw / kk))}` + (Math.abs(rot) > 0.1 ? "," + rot.toFixed(1) : "");
  }
  function udostepnij() {
    const url = biezacyAdres();
    $("#link-pole").value = url; $("#kopiuj-info").textContent = "";
    const a = $("#qr-link"); a.href = url; a.innerHTML = qrSvg(url);
    $("#d-udostepnij").showModal();
  }
  function kopiuj() {
    const pole = $("#link-pole"), ok = () => { $("#kopiuj-info").textContent = "Skopiowano."; };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(pole.value).then(ok, () => { pole.select(); document.execCommand("copy"); ok(); });
    else { pole.select(); document.execCommand("copy"); ok(); }
  }

  /* ---------- dźwięk tła: generowany na żywo w przeglądarce (silnik w js/ambient.js) ---------- */
  const GLOSNOSC = 1.15;
  const dzw = { ctx: null, master: null, silnik: null, gra: false, nat: 0.45, tPlan: 0, tUspij: 0, odblokowanoO: 0 };
  try { dzwiekWlaczony = localStorage.getItem("rk-dzwiek") !== "0"; } catch (e) { /* brak dostępu do pamięci przeglądarki */ }
  $("#b-dzwiek").setAttribute("aria-pressed", String(dzwiekWlaczony));

  function zbudujDzwiek() {
    const C = window.AudioContext || window.webkitAudioContext; if (!C || !window.AMBIENT) return;
    let ctx; try { ctx = new C({ latencyHint: "playback" }); } catch (e) { ctx = new C(); }
    const master = ctx.createGain(); master.gain.value = 0;
    // ogranicznik na wyjściu: nawet gdy nałoży się kilka nut, dźwięk nie przesteruje
    const lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -4; lim.knee.value = 2; lim.ratio.value = 16; lim.attack.value = 0.003; lim.release.value = 0.4;
    master.connect(lim); lim.connect(ctx.destination);
    Object.assign(dzw, { ctx, master, silnik: window.AMBIENT.utworz(ctx, master) });
    dzw.silnik.natezenie(dzw.nat, 0.1);
  }
  function natezenieTeraz(v, tc) { dzw.nat = clamp(v, 0, 1); if (dzw.silnik) dzw.silnik.natezenie(dzw.nat, tc); }
  // natężenie dochodzi do celu w ok. „sek” sekund
  function dzwiekNatezenie(v, sek) { natezenieTeraz(v, Math.max(0.05, sek / 3)); }
  function sygnal(dobrze) { if (dzw.silnik && dzw.gra) dzw.silnik.sygnal(dobrze); }
  // nuty rozpisywane z 4-sekundowym wyprzedzeniem, co sekundę
  function planuj() { if (dzw.ctx && dzw.gra) dzw.silnik.zaplanuj(dzw.ctx.currentTime, dzw.ctx.currentTime + 4); }
  function dzwiek(chce) {
    const graj = chce && dzwiekWlaczony && odblokowane;
    if (graj && !dzw.ctx) zbudujDzwiek();
    if (!dzw.ctx) return;
    const t = dzw.ctx.currentTime, g = dzw.master.gain;
    if (graj && !dzw.gra) {
      clearTimeout(dzw.tUspij);
      dzw.ctx.resume();
      g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(GLOSNOSC, t + 5);
      dzw.gra = true;
      dzw.silnik.wznow(t);
      planuj(); clearInterval(dzw.tPlan); dzw.tPlan = setInterval(planuj, 1000);
    } else if (!graj && dzw.gra) {
      g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + 1.5);
      dzw.gra = false; clearInterval(dzw.tPlan);
      dzw.tUspij = setTimeout(() => { if (!dzw.gra && dzw.ctx) dzw.ctx.suspend(); }, 2500);
    }
  }
  function przelaczDzwiek() {
    dzwiekWlaczony = !dzwiekWlaczony;
    try { localStorage.setItem("rk-dzwiek", dzwiekWlaczony ? "1" : "0"); } catch (e) { /* bez zapamiętywania */ }
    $("#b-dzwiek").setAttribute("aria-pressed", String(dzwiekWlaczony));
    dzwiek(true);
  }
  function odblokuj() {
    if (odblokowane) return;
    odblokowane = true; dzw.odblokowanoO = performance.now();
    dzwiek(true);
  }

  /* ---------- pozostałe sterowanie ---------- */
  function przelaczPanel() {
    document.body.classList.toggle("panel-schowany");
    const schowany = document.body.classList.contains("panel-schowany");
    document.body.classList.toggle("panel-otwarty", !schowany);
    $("#b-zwin").setAttribute("aria-expanded", String(!schowany));
    if (!ruchUzytkownika && !kino()) setTimeout(() => lec(KROKI[cur].view, 700), 60);
  }
  function pelnyEkran() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  }
  function zegar() { const d = new Date(); $("#zegar").textContent = d.toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" }); }

  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (wstep.aktywny) {
      if (e.key === "Escape") { e.preventDefault(); koniecWstepu(); }
      else if (wstep.brama && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); grajWstep(); }
      else if (/^(Arrow|Page| $|Enter|Home|End)/.test(e.key)) e.preventDefault();
      return;
    }
    const otwarte = document.querySelector("dialog[open]");
    if (otwarte) return;                                   // Escape zamyka okno sam
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const zaslona = $("#zaslona");
    const map = {
      ArrowRight: dalej, PageDown: dalej, " ": dalej, Enter: dalej, ArrowDown: dalej,
      ArrowLeft: wstecz, PageUp: wstecz, Backspace: wstecz, ArrowUp: wstecz,
      Home: () => idz(0), End: () => idz(KROKI.length - 1),
      b: () => { zaslona.hidden = !zaslona.hidden; }, B: () => { zaslona.hidden = !zaslona.hidden; }, ".": () => { zaslona.hidden = !zaslona.hidden; },
      f: pelnyEkran, F: pelnyEkran, t: przelaczPanel, T: przelaczPanel, m: przelaczDzwiek, M: przelaczDzwiek, q: udostepnij, Q: udostepnij
    };
    const fn = map[e.key];
    if (!fn) return;
    if (e.key === "Enter" && e.target && e.target.tagName === "BUTTON") return;   // Enter na przycisku działa jak klik
    e.preventDefault(); e.stopPropagation();
    if (fn !== przelaczPanel && fn !== przelaczDzwiek) zatrzymajAuto();
    const swiezo = !odblokowane;
    odblokuj();
    if (!zaslona.hidden && fn !== map.b) { zaslona.hidden = true; return; }
    if (fn === przelaczDzwiek && swiezo && dzwiekWlaczony) return;   // pierwsze M tylko włącza dźwięk
    fn();
  }, true);
  window.addEventListener("pointerdown", odblokuj, { once: false, passive: true });
  $("#b-dalej").addEventListener("click", () => { zatrzymajAuto(); dalej(); });
  $("#b-wstecz").addEventListener("click", () => { zatrzymajAuto(); wstecz(); });
  $("#b-auto").addEventListener("click", przelaczAuto);
  $("#b-zwin").addEventListener("click", przelaczPanel);
  $("#b-udostepnij").addEventListener("click", udostepnij);
  $("#b-kopiuj").addEventListener("click", kopiuj);
  $("#b-info").addEventListener("click", () => $("#d-info").showModal());
  // „Od początku”: powrót do ekranu startowego ze wstępem
  $("#b-od-poczatku").addEventListener("click", () => {
    if (wstep.aktywny) return;
    zatrzymajAuto(); przerwijKino();
    document.querySelectorAll("dialog[open]").forEach((d) => d.close());
    idz(0, { natychmiast: true, bezAdresu: true });
    history.replaceState(null, "", location.pathname + location.search);
    dzwiekNatezenie(0.3, 2);
    pokazBrame();
  });
  $("#b-ekran").addEventListener("click", pelnyEkran);
  // pierwsze kliknięcie w ♪ odblokowuje dźwięk i go nie wyłącza
  $("#b-dzwiek").addEventListener("click", () => { if (performance.now() - dzw.odblokowanoO < 800 && dzwiekWlaczony) return; przelaczDzwiek(); });
  $("#zaslona").addEventListener("click", () => { $("#zaslona").hidden = true; });
  document.querySelectorAll("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d) d.close(); }));
  // pytania „Zgadnij” i przyciski przejścia w panelu
  $("#panel-tresc").addEventListener("click", (e) => {
    const odp = e.target.closest(".quiz-odp button");
    if (odp) { odpowiedz(odp); return; }
    if (e.target.closest("[data-wstep]")) { grajWstep(); return; }
    const kb = e.target.closest("[data-kanal]");
    if (kb) {
      const c = kb.dataset.kanal;
      kan[c] = !kan[c];                                     // wszystkie wyłączone = obraz bez filtrów (czarno-biały)
      ustawKanaly(); odswiezPrzelacznik(); zatrzymajAuto(); return;
    }
    if (e.target.closest("[data-szary]")) { kan.szary = !kan.szary; ustawKanaly(); odswiezPrzelacznik(); zatrzymajAuto(); return; }
    const p = e.target.closest("[data-idz]");
    if (p) { zatrzymajAuto(); const i = krokPoId(p.dataset.idz); if (i >= 0) idz(i); }
  });
  $("#cykl-pasek").addEventListener("click", (e) => { const b = e.target.closest("button[data-krok]"); if (b) { zatrzymajAuto(); idz(Number(b.dataset.krok)); } });

  // ruch użytkownika przerywa lot, tryb kinowy i automat
  ["canvas-press", "canvas-scroll", "canvas-pinch", "canvas-drag"].forEach((ev) => viewer.addHandler(ev, () => { przerwijLot(); przerwijKino(); zatrzymajAuto(); ruchUzytkownika = true; }));
  viewer.addHandler("canvas-key", (e) => { if (!/Equal|Minus|NumpadAdd|NumpadSubtract/.test(e.originalEvent.code || "")) e.preventDefaultAction = true; });
  viewer.addHandler("update-viewport", rysuj);
  let resizeT = 0;
  window.addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(() => { if (!ruchUzytkownika) { przerwijKino(); lec(KROKI[cur].view, 0, true); } rysuj(); }, 120); });
  window.addEventListener("hashchange", () => czytajAdres(false));

  /* ---------- adres (#k=krok, opcjonalnie &v=x,y,w[,obrót]) ---------- */
  function czytajAdres(natychmiast) {
    const h = new URLSearchParams(location.hash.replace(/^#/, ""));
    let i = KROKI.findIndex((k) => k.id === h.get("k"));
    if (i < 0) i = 0;
    if (i !== cur || natychmiast) idz(i, { natychmiast, bezAdresu: true });
    const v = (h.get("v") || "").split(",").map(Number);
    if (v.length >= 3 && v.slice(0, 3).every(Number.isFinite)) {
      lec({ x: v[0], y: v[1], w: Math.max(1, v[2]), rot: Number.isFinite(v[3]) ? v[3] : 0 }, 0, natychmiast);
      ruchUzytkownika = true;
    }
  }

  /* ---------- start ---------- */
  viewer.addHandler("open", () => {
    for (let i = 0; i < viewer.world.getItemCount(); i++) {
      const it = viewer.world.getItemAt(i), src = it.source, url = (src && (src.tilesUrl || src.url)) || "";
      const nazwa = /roman_files/.test(url) ? "roman" : /webb_files/.test(url) ? "webb" : /hubble_files/.test(url) ? "hubble" : "thumb";
      warstwy[nazwa] = it;
    }
    gotowe = true;
    zakladki();
    document.body.classList.add("panel-otwarty");
    czytajAdres(true);
    if (!/(^|[#&])(k|v)=/.test(location.hash)) pokazBrame();
    zegar(); setInterval(zegar, 5000);
    const schowaj = () => $("#ladowanie").classList.add("ukryte");
    if (warstwy.roman) warstwy.roman.addOnceHandler("fully-loaded-change", schowaj);
    setTimeout(schowaj, 5000);
  });
  viewer.addHandler("open-failed", () => { $("#ladowanie p").textContent = "Nie udało się wczytać obrazu. Sprawdź połączenie i odśwież stronę."; });
})();
