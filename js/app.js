/* Pokaz „Mgławica Karina oczami Teleskopu Romana” – Lucid Academy, 2026.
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
  let cur = 0, gotowe = false, lot = null, auto = null, ruchUzytkownika = false, dzwiekWlaczony = true, odblokowane = false;

  /* ---------- kamera ---------- */
  function wstawki() {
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
    const dur = czas || clamp(tr.S * 850, 900, 6500);
    const fe = opcje.ruch === "sinus" ? easeSinus : ease;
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
      etykieta(n.x, n.y + rC * 0.62, "Mgławica Karina (NGC 3372)<small>przybliżony zasięg</small>", "lewo", -40, 0);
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
    let liczba, n;
    if (ly >= 100) { n = Math.floor(ly / 10) * 10; liczba = "ok. " + n; }
    else if (ly >= 20) { n = Math.round(ly); liczba = String(n); }
    else { n = 1.5; liczba = ly.toFixed(1).replace(".", ","); }
    const t = `${liczba} ${latSwietlnych(n)}`;
    if (t !== ostatniLicznik) { $("#ll-wartosc").textContent = t; ostatniLicznik = t; }
  }

  /* ---------- panel ---------- */
  // twarde spacje: po jednoliterowych spójnikach i przyimkach oraz między liczbą a jednostką (bez „sierotek” na końcu wiersza)
  const typo = (s) => String(s).replace(/(^|[\s(„])([aiouwzAIOUWZ]) /g, "$1$2\u00A0").replace(/(\d) (?=[^\s\d])/g, "$1\u00A0").replace(/ (–) /g, "\u00A0$1 ");
  const esc = (s) => typo(String(s)).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  function nazwaModulu(id) { return (T.moduly.find((m) => m.id === id) || { nazwa: "" }).nazwa; }
  const krokPoId = (id) => KROKI.findIndex((s) => s.id === id);
  function panel(k) {
    let h = `<p class="modul">${esc(nazwaModulu(k.modul))}${k.nr ? " · punkt " + k.nr : ""}</p><h1>${esc(k.tytul)}</h1>`;
    if (k.podtytul) h += `<p class="podtytul">${esc(k.podtytul)}</p>`;
    if (k.hak) h += `<p class="hak">${esc(k.hak)}</p>`;
    if (k.lead) h += `<p class="lead">${esc(k.lead)}</p>`;
    if (k.liczba) h += `<div class="liczba"><b>${esc(k.liczba[0])}</b><span>${esc(k.liczba[1])}</span></div>`;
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
    if (k.dociekliwi) h += `<details class="dociekliwi"><summary>Dla dociekliwych</summary><p>${esc(k.dociekliwi)}</p></details>`;
    if (k.koniec) h += `<div class="qr-panel"><a class="qr" href="${T.adres}" target="_blank" rel="noopener">${qrSvg(T.adres)}</a><p>${esc(T.adres.replace("https://", ""))}</p></div>`;
    if (k.modul === "spacer") h += `<p class="uwaga">Kliknij numer na obrazie, aby przejść do punktu.</p>`;
    if (k.scena) h += `<p class="uwaga">Animacja jest schematem: rozmiary i czasy nie są w skali.</p>`;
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
    if (dzw.gra) dzwonek(dobrze ? 1318.51 : 659.25);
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
  /* ---------- scena „Życie gwiazd” (animacje w js/zycie.js) ---------- */
  function scena(k) {
    const wl = !!k.scena, pasek = $("#cykl-pasek");
    document.body.classList.toggle("scena", wl);
    if (wl) {
      const przewiniecie = pasek.scrollLeft;
      pasek.innerHTML = KROKI.map((s, i) => (s.scena ? `<button type="button" data-krok="${i}" class="${i === cur ? "aktywny" : ""}"><span class="nr">${esc(s.nrEtapu || String(s.etap + 1))}</span>${esc(s.krotki || s.tytul)}</button>` : "")).join("");
      pasek.hidden = false;
      pasek.scrollLeft = przewiniecie;
      pokazAktywny(pasek, pasek.querySelector(".aktywny"));
      if (window.ZYCIE) window.ZYCIE.start(k.etap);
    } else {
      if (window.ZYCIE) window.ZYCIE.stop();
      pasek.hidden = true;
    }
  }
  const NATEZENIE = { start: 0.4, spacer: 0.45, skala: 0.45, teleskopy: 0.6, gwiazdy: 0.55, koniec: 0.4 };
  const natezenieModulu = (k) => NATEZENIE[k.modul] || 0.45;
  function koniecKina(i) {
    if (cur !== i || !kino()) return;
    document.body.classList.remove("kino");
    dzwiekNatezenie(natezenieModulu(KROKI[i]), 8);
    setTimeout(() => { if (cur === i && !ruchUzytkownika) lec(KROKI[i].view, 2600, false, { ruch: "sinus" }); }, 900);
    setTimeout(() => { if (cur === i) document.body.classList.remove("z-licznikiem"); }, 7000);
  }
  function przerwijKino() {
    if (!kino()) return;
    document.body.classList.remove("kino");
    dzwiekNatezenie(natezenieModulu(KROKI[cur]), 4);
  }
  function specjalne(k) {
    const v = vp();
    v.maxZoomPixelRatio = k.piksel ? 4000 : 6;
    if (viewer.drawer && viewer.drawer.setImageSmoothingEnabled) viewer.drawer.setImageSmoothingEnabled(!k.piksel);
    if (k.modul === "teleskopy" || k.id === "mozaika") ["webb", "hubble"].forEach((n) => warstwy[n] && warstwy[n].setPreload(true));
  }
  function idz(i, opcje = {}) {
    if (!gotowe) return;
    i = clamp(i, 0, KROKI.length - 1);
    const poprzedni = KROKI[cur]; cur = i;
    const k = KROKI[i];
    ruchUzytkownika = false;
    const kinowy = !!k.kino && !opcje.natychmiast && !malyRuch;
    document.body.classList.toggle("kino", kinowy);
    document.body.classList.toggle("z-licznikiem", !!k.licznik);
    ostatniLicznik = "";
    scena(k);
    panel(k); odswiezNawigacje(); specjalne(k);
    const czasPrzenikania = k.przenikanie || (poprzedni && poprzedni.view.rot && k.view.rot ? 2600 : 1800);
    ustawWarstwy(k, opcje.natychmiast ? 1 : czasPrzenikania);
    nakladki(k);
    lec(k.view, k.czas, opcje.natychmiast, { ruch: k.ruch, opoznienie: k.opoznienie, poKoncu: kinowy ? () => koniecKina(i) : null });
    if (!opcje.bezAdresu) history.replaceState(null, "", "#k=" + k.id);
    dzwiek(true);
    if (kinowy) dzwiekNatezenie(1, ((k.czas || 30000) + (k.opoznienie || 0)) / 1000 * 0.8);
    else dzwiekNatezenie(natezenieModulu(k), 4);
    planujAuto();
  }
  const dalej = () => idz(cur + 1), wstecz = () => idz(cur - 1);

  /* ---------- automatyczna wycieczka (krok co ok. 25 s, dłuższe kroki dostają więcej czasu) ---------- */
  function zatrzymajAuto() { if (auto) { clearTimeout(auto); auto = null; $("#b-auto").setAttribute("aria-pressed", "false"); } }
  function planujAuto() {
    if (!auto) return;
    clearTimeout(auto);
    const k = KROKI[cur], czas = Math.max(25000, (k.czas || 0) + (k.opoznienie || 0) + 15000);
    auto = setTimeout(() => { if (cur >= KROKI.length - 1) zatrzymajAuto(); else dalej(); }, czas);
  }
  function przelaczAuto() {
    if (auto) { zatrzymajAuto(); return; }
    $("#b-auto").setAttribute("aria-pressed", "true");
    auto = -1; planujAuto();
  }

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

  /* ---------- dźwięk tła: ambient generowany na żywo w przeglądarce (Web Audio) ----------
     Warstwy: niski dron, powoli zmieniające się akordy (pad), ciche migotanie wysokich tonów, „wiatr” z filtrowanego
     szumu, rzadkie miękkie dzwonki. Wszystko przez długi pogłos. Natężenie (0–1) otwiera filtr i podnosi warstwy. */
  const AKORDY = [
    [110.00, 164.81, 196.00, 246.94, 329.63],   // A – E – G – H – E  (Am9)
    [87.31, 130.81, 164.81, 220.00, 261.63],    // F – C – E – A – C  (Fmaj7)
    [98.00, 146.83, 196.00, 246.94, 293.66],    // G – D – G – H – D  (G)
    [82.41, 123.47, 164.81, 196.00, 246.94]     // E – H – E – G – H  (Em)
  ];
  const DZWONKI = [659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51, 1567.98];   // pentatonika a-moll
  const dzw = { ctx: null, master: null, comp: null, pogl: null, padFiltr: null, padBus: null, blysk: null, dron: null, glosy: [], akord: 0, tAkord: 0, tPing: 0, gra: false, nat: 0.45, odblokowanoO: 0 };
  try { dzwiekWlaczony = localStorage.getItem("rk-dzwiek") !== "0"; } catch (e) { /* brak dostępu do pamięci przeglądarki */ }
  $("#b-dzwiek").setAttribute("aria-pressed", String(dzwiekWlaczony));

  function zbudujDzwiek() {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    let ctx; try { ctx = new C({ latencyHint: "playback" }); } catch (e) { ctx = new C(); }
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20; comp.knee.value = 18; comp.ratio.value = 3.5; comp.attack.value = 0.08; comp.release.value = 0.6;
    const master = ctx.createGain(); master.gain.value = 0;
    comp.connect(master); master.connect(ctx.destination);
    // pogłos: 7 s ciemnego ogona
    const n = Math.floor(ctx.sampleRate * 7), ir = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { lp = lp * 0.55 + (Math.random() * 2 - 1) * 0.45; d[i] = lp * Math.pow(1 - i / n, 3.2); } }
    const pogl = ctx.createConvolver(); pogl.buffer = ir;
    const mokry = ctx.createGain(); mokry.gain.value = 0.9; pogl.connect(mokry); mokry.connect(comp);
    const lfo = (f, gl, param) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; g.gain.value = gl; o.connect(g); g.connect(param); o.start(); };
    const panner = () => (ctx.createStereoPanner ? ctx.createStereoPanner() : null);

    // 1. dron: A i E w głębokim basie
    const dron = ctx.createGain(); dron.gain.value = 0.3; dron.connect(comp); dron.connect(pogl);
    [[55, "sine", 0.5], [82.41, "sine", 0.28], [110, "triangle", 0.12]].forEach(([f, typ, g], i) => {
      const o = ctx.createOscillator(); o.type = typ; o.frequency.value = f; o.detune.value = i === 1 ? 4 : i === 2 ? -4 : 0;
      const gn = ctx.createGain(); gn.gain.value = g; o.connect(gn); gn.connect(dron); o.start();
      lfo(0.021 + i * 0.013, g * 0.35, gn.gain);
    });
    // 2. akordy: pary rozstrojonych fal piłokształtnych przez filtr dolnoprzepustowy
    const padFiltr = ctx.createBiquadFilter(); padFiltr.type = "lowpass"; padFiltr.frequency.value = 900; padFiltr.Q.value = 0.6;
    lfo(0.037, 220, padFiltr.frequency);
    const padBus = ctx.createGain(); padBus.gain.value = 0.7; padFiltr.connect(padBus); padBus.connect(comp);
    const padMokry = ctx.createGain(); padMokry.gain.value = 0.8; padBus.connect(padMokry); padMokry.connect(pogl);
    const glosy = AKORDY[0].map((f, i) => {
      const g = ctx.createGain(); g.gain.value = 0.026;
      const oscs = [-7, 7].map((dt) => { const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.detune.value = dt + (i - 2) * 1.5; o.connect(g); o.start(); return o; });
      const p = panner();
      if (p) { p.pan.value = (i - 2) * 0.28; g.connect(p); p.connect(padFiltr); lfo(0.017 + i * 0.006, 0.25, p.pan); } else g.connect(padFiltr);
      lfo(0.045 + i * 0.011, 0.011, g.gain);
      return { oscs };
    });
    // 3. migotanie: wysokie, ciche tony tylko w pogłosie
    const blysk = ctx.createGain(); blysk.gain.value = 0.004; blysk.connect(pogl);
    [1760, 2637.02, 3520].forEach((f, i) => { const o = ctx.createOscillator(); o.frequency.value = f; const g = ctx.createGain(); g.gain.value = 0.5; o.connect(g); g.connect(blysk); o.start(); lfo(0.07 + i * 0.05, 0.5, g.gain); });
    // 4. „wiatr”: szum przez wolno wędrujący filtr pasmowy
    const nb = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const szum = ctx.createBufferSource(); szum.buffer = nb; szum.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 520; bp.Q.value = 1.1; lfo(0.019, 300, bp.frequency);
    const wiatr = ctx.createGain(); wiatr.gain.value = 0.018;
    const wp = panner();
    szum.connect(bp); bp.connect(wiatr);
    if (wp) { wiatr.connect(wp); wp.connect(pogl); wp.connect(comp); lfo(0.013, 0.6, wp.pan); } else { wiatr.connect(pogl); wiatr.connect(comp); }
    szum.start();
    Object.assign(dzw, { ctx, master, comp, pogl, padFiltr, padBus, blysk, dron, glosy });
    natezenieTeraz(dzw.nat, 0.1);
  }
  function natezenieTeraz(v, tc) {
    dzw.nat = clamp(v, 0, 1);
    if (!dzw.ctx) return;
    const t = dzw.ctx.currentTime, x = dzw.nat;
    dzw.padFiltr.frequency.setTargetAtTime(380 + 1900 * x, t, tc);
    dzw.padBus.gain.setTargetAtTime(0.45 + 0.55 * x, t, tc);
    dzw.blysk.gain.setTargetAtTime(0.002 + 0.012 * x, t, tc);
    dzw.dron.gain.setTargetAtTime(0.26 + 0.16 * x, t, tc);
  }
  // natężenie dochodzi do celu w ok. „sek” sekund
  function dzwiekNatezenie(v, sek) { natezenieTeraz(v, Math.max(0.05, sek / 3)); }
  function zmienAkord() {
    if (!dzw.ctx || !dzw.gra) return;
    dzw.akord = (dzw.akord + 1) % AKORDY.length;
    const t = dzw.ctx.currentTime, a = AKORDY[dzw.akord];
    dzw.glosy.forEach((g, i) => g.oscs.forEach((o) => o.frequency.setTargetAtTime(a[i], t, 2.8)));
  }
  function dzwonek(czest) {
    if (!dzw.ctx || !dzw.gra) return;
    const ctx = dzw.ctx, t = ctx.currentTime + 0.05, f = czest || DZWONKI[Math.floor(Math.random() * DZWONKI.length)];
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(czest ? 0.06 : 0.03 + Math.random() * 0.025, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 4.5);
    [[1, 1], [2.76, 0.25], [5.4, 0.08]].forEach(([m, a]) => { const o = ctx.createOscillator(); o.frequency.value = f * m; const ga = ctx.createGain(); ga.gain.value = a; o.connect(ga); ga.connect(g); o.start(t); o.stop(t + 4.8); });
    const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    const wyj = p || g;
    if (p) { p.pan.value = czest ? 0 : Math.random() * 1.4 - 0.7; g.connect(p); }
    wyj.connect(dzw.pogl);
    const suchy = ctx.createGain(); suchy.gain.value = 0.18; wyj.connect(suchy); suchy.connect(dzw.comp);
  }
  function planujDzwonek() {
    clearTimeout(dzw.tPing);
    if (!dzw.gra) return;
    const odstep = (9 - 5.5 * dzw.nat) * (0.6 + Math.random() * 0.8) * 1000;
    dzw.tPing = setTimeout(() => { dzwonek(); planujDzwonek(); }, odstep);
  }
  function dzwiek(chce) {
    const graj = chce && dzwiekWlaczony && odblokowane;
    if (graj && !dzw.ctx) zbudujDzwiek();
    if (!dzw.ctx) return;
    const t = dzw.ctx.currentTime, g = dzw.master.gain;
    if (graj && !dzw.gra) {
      dzw.ctx.resume();
      g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.38, t + 4);
      dzw.gra = true;
      clearInterval(dzw.tAkord); dzw.tAkord = setInterval(zmienAkord, 21000);
      planujDzwonek();
    } else if (!graj && dzw.gra) {
      g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + 1.5);
      dzw.gra = false; clearInterval(dzw.tAkord); clearTimeout(dzw.tPing);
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
  $("#b-ekran").addEventListener("click", pelnyEkran);
  // pierwsze kliknięcie w ♪ odblokowuje dźwięk i go nie wyłącza
  $("#b-dzwiek").addEventListener("click", () => { if (performance.now() - dzw.odblokowanoO < 800 && dzwiekWlaczony) return; przelaczDzwiek(); });
  $("#zaslona").addEventListener("click", () => { $("#zaslona").hidden = true; });
  document.querySelectorAll("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d) d.close(); }));
  // pytania „Zgadnij” i przyciski przejścia w panelu
  $("#panel-tresc").addEventListener("click", (e) => {
    const odp = e.target.closest(".quiz-odp button");
    if (odp) { odpowiedz(odp); return; }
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
    zegar(); setInterval(zegar, 5000);
    const schowaj = () => $("#ladowanie").classList.add("ukryte");
    if (warstwy.roman) warstwy.roman.addOnceHandler("fully-loaded-change", schowaj);
    setTimeout(schowaj, 5000);
  });
  viewer.addHandler("open-failed", () => { $("#ladowanie p").textContent = "Nie udało się wczytać obrazu. Sprawdź połączenie i odśwież stronę."; });
})();
