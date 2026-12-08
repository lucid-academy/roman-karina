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
    const schowany = document.body.classList.contains("panel-schowany");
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
  function lec(view, czas, natychmiast) {
    przerwijLot();
    const cel = parametry(view), v = vp();
    const c0 = v.getCenter(true), w0 = 1 / v.getZoom(true), r0 = v.getRotation(true);
    let r1 = cel.rot; while (r1 - r0 > 180) r1 -= 360; while (r1 - r0 < -180) r1 += 360;
    if (natychmiast || malyRuch) { ustaw(cel.cx, cel.cy, cel.w, r1); return; }
    const tr = trasa([c0.x, c0.y, w0], [cel.cx, cel.cy, cel.w]);
    const dur = czas || clamp(tr.S * 850, 900, 6500);
    const t0 = performance.now();
    lot = { raf: 0 };
    const krok = (now) => {
      const t = clamp((now - t0) / dur, 0, 1), e = ease(t), [x, y, w] = tr.f(e);
      ustaw(x, y, w, r0 + (r1 - r0) * e);
      if (t < 1) lot.raf = requestAnimationFrame(krok); else lot = null;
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

  /* ---------- panel ---------- */
  // twarde spacje: po jednoliterowych spójnikach i przyimkach oraz między liczbą a jednostką (bez „sierotek” na końcu wiersza)
  const typo = (s) => String(s).replace(/(^|[\s(„])([aiouwzAIOUWZ]) /g, "$1$2\u00A0").replace(/(\d) (?=[^\s\d])/g, "$1\u00A0").replace(/ (–) /g, "\u00A0$1 ");
  const esc = (s) => typo(String(s)).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  function nazwaModulu(id) { return (T.moduly.find((m) => m.id === id) || { nazwa: "" }).nazwa; }
  function panel(k) {
    let h = `<p class="modul">${esc(nazwaModulu(k.modul))}${k.nr ? " · punkt " + k.nr : ""}</p><h1>${esc(k.tytul)}</h1>`;
    if (k.podtytul) h += `<p class="podtytul">${esc(k.podtytul)}</p>`;
    if (k.lead) h += `<p class="lead">${esc(k.lead)}</p>`;
    if (k.fakty) h += `<div class="fakty">${k.fakty.map((f) => `<div class="fakt"><b>${esc(f[0])}</b><span>${esc(f[1])}</span></div>`).join("")}</div>`;
    (k.sekcje || []).forEach((s) => { h += `<section class="sekcja"><h2>${esc(s.p)}</h2><p>${esc(s.t)}</p></section>`; });
    if (k.dociekliwi) h += `<details class="dociekliwi"><summary>Dla dociekliwych</summary><p>${esc(k.dociekliwi)}</p></details>`;
    if (k.koniec) h += `<div class="qr-panel"><a class="qr" href="${T.adres}" target="_blank" rel="noopener">${qrSvg(T.adres)}</a><p>${esc(T.adres.replace("https://", ""))}</p></div>`;
    if (k.modul === "spacer") h += `<p class="uwaga">Kliknij numer na obrazie, aby przejść do punktu.</p>`;
    $("#panel-tresc").innerHTML = h;
    $("#panel-tresc").scrollTop = 0;
  }

  /* ---------- nawigacja ---------- */
  function zakladki() {
    const nav = $("#zakladki");
    nav.innerHTML = "";
    T.moduly.forEach((m) => {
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
    $("#nr").textContent = `${cur + 1} / ${KROKI.length}`;
    $("#b-wstecz").disabled = cur === 0;
    $("#b-dalej").disabled = cur === KROKI.length - 1;
    $("#b-dzwiek").hidden = k.modul !== "teleskopy";
    const n = $("#napis"); n.textContent = k.etykieta || ""; n.classList.toggle("widoczny", !!k.etykieta);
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
    panel(k); odswiezNawigacje(); specjalne(k);
    const czasPrzenikania = poprzedni && poprzedni.view.rot && k.view.rot ? 2600 : 1800;
    ustawWarstwy(k, opcje.natychmiast ? 1 : czasPrzenikania);
    nakladki(k);
    lec(k.view, k.czas, opcje.natychmiast);
    if (!opcje.bezAdresu) history.replaceState(null, "", "#k=" + k.id);
    dzwiek(k.modul === "teleskopy" && !k.koniec);
  }
  const dalej = () => idz(cur + 1), wstecz = () => idz(cur - 1);

  /* ---------- automatyczna wycieczka ---------- */
  function zatrzymajAuto() { if (auto) { clearInterval(auto); auto = null; $("#b-auto").setAttribute("aria-pressed", "false"); } }
  function przelaczAuto() {
    if (auto) { zatrzymajAuto(); return; }
    $("#b-auto").setAttribute("aria-pressed", "true");
    auto = setInterval(() => { if (cur >= KROKI.length - 1) zatrzymajAuto(); else dalej(); }, 25000);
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

  /* ---------- dźwięk tła (generowany w przeglądarce) ---------- */
  const dzw = { ctx: null, glosnosc: null, gra: false };
  function zbudujDzwiek() {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const ctx = new C(), out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
    const len = ctx.sampleRate * 4, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const ch = ir.getChannelData(c); for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4); }
    const pogl = ctx.createConvolver(); pogl.buffer = ir;
    const mokry = ctx.createGain(); mokry.gain.value = 0.6; pogl.connect(mokry); mokry.connect(out);
    const suchy = ctx.createGain(); suchy.gain.value = 0.45; suchy.connect(out);
    const filtr = ctx.createBiquadFilter(); filtr.type = "lowpass"; filtr.frequency.value = 900; filtr.Q.value = 0.5;
    filtr.connect(suchy); filtr.connect(pogl);
    const lfo = ctx.createOscillator(), lfoG = ctx.createGain(); lfo.frequency.value = 0.05; lfoG.gain.value = 380; lfo.connect(lfoG); lfoG.connect(filtr.frequency); lfo.start();
    [[110, "sine", 0.26], [164.81, "sine", 0.17], [220, "triangle", 0.07], [329.63, "sine", 0.05], [440, "sine", 0.02]].forEach(([f, typ, g], i) => {
      const o = ctx.createOscillator(); o.type = typ; o.frequency.value = f; o.detune.value = i % 2 ? 5 : -5;
      const gn = ctx.createGain(); gn.gain.value = g;
      const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 0.031 + i * 0.019; lg.gain.value = g * 0.5; l.connect(lg); lg.connect(gn.gain); l.start();
      o.connect(gn); gn.connect(filtr); o.start();
    });
    const nb = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const szum = ctx.createBufferSource(); szum.buffer = nb; szum.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 2600; bp.Q.value = 0.7;
    const sg = ctx.createGain(); sg.gain.value = 0.01; szum.connect(bp); bp.connect(sg); sg.connect(pogl); szum.start();
    dzw.ctx = ctx; dzw.glosnosc = out;
  }
  function dzwiek(chce) {
    const graj = chce && dzwiekWlaczony && odblokowane;
    if (graj && !dzw.ctx) zbudujDzwiek();
    if (!dzw.ctx) return;
    const t = dzw.ctx.currentTime, g = dzw.glosnosc.gain;
    if (graj) { dzw.ctx.resume(); g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.16, t + 3); }
    else { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + 1.5); }
    dzw.gra = graj;
  }
  function przelaczDzwiek() {
    dzwiekWlaczony = !dzwiekWlaczony;
    $("#b-dzwiek").setAttribute("aria-pressed", String(dzwiekWlaczony));
    dzwiek(KROKI[cur].modul === "teleskopy" && !KROKI[cur].koniec);
  }
  function odblokuj() {
    if (odblokowane) return;
    odblokowane = true;
    dzwiek(KROKI[cur].modul === "teleskopy" && !KROKI[cur].koniec);
  }

  /* ---------- pozostałe sterowanie ---------- */
  function przelaczPanel() {
    document.body.classList.toggle("panel-schowany");
    const schowany = document.body.classList.contains("panel-schowany");
    document.body.classList.toggle("panel-otwarty", !schowany);
    $("#b-zwin").setAttribute("aria-expanded", String(!schowany));
    if (!ruchUzytkownika) setTimeout(() => lec(KROKI[cur].view, 700), 60);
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
    odblokuj();
    if (!zaslona.hidden && fn !== map.b) { zaslona.hidden = true; return; }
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
  $("#b-dzwiek").addEventListener("click", przelaczDzwiek);
  $("#zaslona").addEventListener("click", () => { $("#zaslona").hidden = true; });
  document.querySelectorAll("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d) d.close(); }));

  // ruch użytkownika przerywa lot i wyłącza automat
  ["canvas-press", "canvas-scroll", "canvas-pinch", "canvas-drag"].forEach((ev) => viewer.addHandler(ev, () => { przerwijLot(); zatrzymajAuto(); ruchUzytkownika = true; }));
  viewer.addHandler("canvas-key", (e) => { if (!/Equal|Minus|NumpadAdd|NumpadSubtract/.test(e.originalEvent.code || "")) e.preventDefaultAction = true; });
  viewer.addHandler("update-viewport", rysuj);
  let resizeT = 0;
  window.addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(() => { if (!ruchUzytkownika) lec(KROKI[cur].view, 0, true); rysuj(); }, 120); });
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
