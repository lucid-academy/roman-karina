/* Scena „Życie gwiazd” – schematyczne animacje cyklu życia gwiazd (canvas 2D, bez bibliotek).
   Lucid Academy, 2026. Rozmiary i czasy nie są w skali. Sterowanie z js/app.js: ZYCIE.start(etap), ZYCIE.stop(). */
(function () {
  "use strict";
  const cv = document.getElementById("scena");
  if (!cv || !cv.getContext) { window.ZYCIE = { start() {}, stop() {} }; return; }
  const ctx = cv.getContext("2d");
  const malyRuch = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TAU = Math.PI * 2;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mix = (a, b, t) => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t));
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); };
  const fazy = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const gladko = (x) => x * x * (3 - 2 * x);

  const K = {
    biel: [255, 250, 240], niebieski: [170, 200, 255], blekit: [210, 225, 255], zolty: [255, 222, 150],
    pomarancz: [255, 165, 95], czerwony: [255, 92, 64], fiolet: [150, 90, 230], cyjan: [61, 227, 240],
    magenta: [240, 54, 159], pyl: [36, 22, 20], rdza: [95, 55, 40], tekst: [244, 240, 255], jasnyFiolet: [201, 166, 255]
  };
  const PIERWIASTKI = [["C", [255, 200, 120]], ["O", [120, 220, 255]], ["Si", [230, 160, 255]], ["Fe", [255, 120, 90]], ["N", [160, 255, 190]]];

  let W = 0, H = 0, raf = 0, aktywna = false, etap = -1, tE = 0, ostatni = 0, scena = null;
  let tlo = [];

  /* ---------- rysowanie: pomocnicze ---------- */
  function kolo(x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.4, r), 0, TAU); ctx.fill(); }
  function gwiazda(X, Y, r, kol, jasnosc = 1, kolce = 0) {
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(X, Y, 0, X, Y, r * 4);
    g.addColorStop(0, rgba(kol, 0.85 * jasnosc)); g.addColorStop(0.2, rgba(kol, 0.38 * jasnosc)); g.addColorStop(1, rgba(kol, 0));
    ctx.fillStyle = g; kolo(X, Y, r * 4);
    ctx.fillStyle = rgba(mix(kol, K.biel, 0.7), Math.min(1, jasnosc)); kolo(X, Y, r * 0.6);
    if (kolce > 0) {                       // 12 promieni, jak na zdjęciach Romana
      ctx.lineWidth = Math.max(1, r * 0.07);
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12 + 0.26, L = r * kolce, x2 = X + Math.cos(a) * L, y2 = Y + Math.sin(a) * L;
        const gr = ctx.createLinearGradient(X, Y, x2, y2);
        gr.addColorStop(0, rgba(kol, 0.5 * jasnosc)); gr.addColorStop(1, rgba(kol, 0));
        ctx.strokeStyle = gr; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(x2, y2); ctx.stroke();
      }
    }
    ctx.restore();
  }
  function poswiata(X, Y, r, kol, a) {
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(X, Y, 0, X, Y, r);
    g.addColorStop(0, rgba(kol, a)); g.addColorStop(1, rgba(kol, 0));
    ctx.fillStyle = g; kolo(X, Y, r); ctx.restore();
  }
  function rozmiarTekstu(R, k = 1) { return Math.round(clamp(R.s * 0.052 * k, 11, 19 * k)); }
  // etykieta: x, y w jednostkach sceny (promień = 1); opcje: pod (druga linia), a (krycie), align, od [x, y] (kreska do punktu)
  // zawija tekst na słowach, jeśli jest szerszy niż maks (przy bieżącej czcionce ctx.font)
  function linie(txt, maks) {
    if (!(maks > 0) || ctx.measureText(txt).width <= maks) return [txt];
    const wynik = []; let l = "";
    for (const sl of txt.split(" ")) {
      const proba = l ? l + " " + sl : sl;
      if (l && ctx.measureText(proba).width > maks) { wynik.push(l); l = sl; } else l = proba;
    }
    if (l) wynik.push(l);
    return wynik;
  }
  // etykieta mieści się w polu sceny: zawija się i przesuwa, zamiast wychodzić poza ekran; zwraca dolną krawędź (px)
  function etykieta(R, x, y, txt, o = {}) {
    let X = R.cx + x * R.s, Y = R.cy + y * R.s;
    const fs = rozmiarTekstu(R, o.duza ? 1.35 : 1), fsP = Math.round(fs * 0.8), a = o.a == null ? 1 : o.a;
    if (a <= 0.01) return Y;
    const align = o.align || "center", m = 6;
    const fGl = o.duza ? `800 ${fs}px "Bricolage Grotesque", "Archivo", system-ui, sans-serif` : `600 ${fs}px "JetBrains Mono", ui-monospace, monospace`;
    const fPod = `400 ${fsP}px "JetBrains Mono", ui-monospace, monospace`;
    const x0 = R.x0 == null ? 0 : R.x0, x1 = R.x1 == null ? W : R.x1, y0 = R.y0 == null ? 0 : R.y0, y1 = R.y1 == null ? H : R.y1;
    const wolne = align === "left" ? x1 - X - m : align === "right" ? X - x0 - m : x1 - x0 - 2 * m;
    const maks = Math.max(60, Math.min(wolne, o.maks || Infinity));
    ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = "source-over";
    ctx.font = fGl; const L1 = linie(txt, maks); let szer = Math.max(...L1.map((l) => ctx.measureText(l).width));
    let L2 = [];
    if (o.pod) { ctx.font = fPod; L2 = linie(o.pod, maks); szer = Math.max(szer, ...L2.map((l) => ctx.measureText(l).width)); }
    const lh = fs * 1.18, lhP = fsP * 1.3;
    const wys = (L1.length - 1) * lh + (L2.length ? fs * 1.25 + (L2.length - 1) * lhP : 0);
    if (o.kotwica === "dol") Y -= wys; else if (o.kotwica === "srodek") Y -= wys / 2;
    // w poziomie
    const lewa = align === "left" ? X : align === "right" ? X - szer : X - szer / 2;
    if (lewa < x0 + m) X += x0 + m - lewa; else if (lewa + szer > x1 - m) X -= lewa + szer - (x1 - m);
    // w pionie
    let gora = Y - fs * 0.8, dol = Y + wys + (L2.length ? fsP * 0.95 : fs * 0.8);
    if (gora < y0 + 2) { Y += y0 + 2 - gora; } else if (dol > y1 - 2) { Y -= dol - (y1 - 2); }
    gora = Y - fs * 0.8; dol = Y + wys + (L2.length ? fsP * 0.95 : fs * 0.8);
    if (o.od) {
      ctx.strokeStyle = "rgba(201,166,255,.65)"; ctx.lineWidth = 1;
      const PX = R.cx + o.od[0] * R.s, PY = R.cy + o.od[1] * R.s, boczna = align === "left" || align === "right";
      ctx.beginPath(); ctx.moveTo(PX, PY); ctx.lineTo(X, boczna ? Y : PY > Y ? dol : gora); ctx.stroke();
    }
    ctx.textAlign = align; ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0,0,0,.95)"; ctx.shadowBlur = 8;
    ctx.font = fGl; ctx.fillStyle = rgba(o.kolor || K.tekst, 1);
    L1.forEach((l, i) => ctx.fillText(l, X, Y + i * lh));
    if (L2.length) {
      ctx.font = fPod; ctx.fillStyle = rgba(K.jasnyFiolet, 1);
      const yp = Y + (L1.length - 1) * lh + fs * 1.25;
      L2.forEach((l, i) => ctx.fillText(l, X, yp + i * lhP));
    }
    ctx.restore();
    return dol;
  }

  /* ---------- tło: ciemne niebo z migoczącymi gwiazdami ---------- */
  function zbudujTlo() {
    tlo = [];
    for (let i = 0; i < 420; i++) tlo.push({ x: Math.random(), y: Math.random(), r: Math.random() < 0.07 ? rnd(1, 1.7) : rnd(0.3, 0.95), f: rnd(0.4, 2.2), p: rnd(0, TAU), k: Math.random() < 0.2 ? K.niebieski : Math.random() < 0.3 ? K.zolty : K.biel });
  }
  function rysujTlo(t) {
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    ctx.fillStyle = "#04020c"; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W * 0.32, H * 0.45, 0, W * 0.32, H * 0.45, Math.max(W, H) * 0.75);
    g.addColorStop(0, "rgba(70,30,120,.22)"); g.addColorStop(0.5, "rgba(25,12,60,.12)"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const s of tlo) { ctx.globalAlpha = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * s.f + s.p)); ctx.fillStyle = rgba(s.k, 1); kolo(s.x * W, s.y * H, s.r); }
    ctx.globalAlpha = 1;
  }

  /* ---------- etapy ---------- */
  const ETAPY = [];

  // 1. Zimny obłok
  ETAPY[0] = {
    init() {
      const centra = [[-0.3, -0.05, 0.5], [0.22, 0.16, 0.45], [0.05, -0.28, 0.36], [0.42, -0.22, 0.3], [-0.45, 0.3, 0.3], [0, 0.05, 0.35]];
      this.p = [];
      for (let i = 0; i < 700; i++) {
        const c = centra[i % centra.length], a = rnd(0, TAU), r = Math.pow(Math.random(), 0.75) * c[2];
        this.p.push({ x: c[0] + Math.cos(a) * r * 1.3, y: c[1] + Math.sin(a) * r * 0.9, r: rnd(0.025, 0.09), pyl: Math.random() < 0.6, a: rnd(0.05, 0.16), f: rnd(0, TAU), v: rnd(0.04, 0.12) });
      }
      this.ukryte = Array.from({ length: 9 }, () => ({ x: rnd(-0.5, 0.5), y: rnd(-0.3, 0.3), f: rnd(0, TAU) }));
      this.tloG = Array.from({ length: 320 }, () => ({ x: rnd(-1.3, 1.3), y: rnd(-0.95, 0.95), r: rnd(0.0015, 0.005), a: rnd(0.35, 1), k: Math.random() < 0.3 ? K.niebieski : K.biel }));
    },
    rysuj(R, t) {
      // jasna mgławica w tle: na niej ciemny pył widać jako sylwetkę
      poswiata(R.cx - 0.2 * R.s, R.cy - 0.12 * R.s, 1.15 * R.s, [205, 80, 175], 0.26);
      poswiata(R.cx + 0.4 * R.s, R.cy + 0.22 * R.s, 0.95 * R.s, [90, 125, 255], 0.24);
      poswiata(R.cx + 0.05 * R.s, R.cy, 0.65 * R.s, [255, 150, 120], 0.14);
      ctx.globalCompositeOperation = "lighter";
      for (const g of this.tloG) { ctx.globalAlpha = g.a; ctx.fillStyle = rgba(g.k, 1); kolo(R.cx + g.x * R.s, R.cy + g.y * R.s, Math.max(0.6, g.r * R.s)); }
      for (const q of this.p) { q.X = R.cx + (q.x + Math.sin(t * q.v + q.f) * 0.025) * R.s; q.Y = R.cy + (q.y + Math.cos(t * q.v * 0.8 + q.f) * 0.018) * R.s; }
      ctx.fillStyle = rgba(K.fiolet, 1);
      for (const q of this.p) if (!q.pyl) { ctx.globalAlpha = q.a * 0.45; kolo(q.X, q.Y, q.r * R.s); }
      ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = "rgb(16,9,13)";
      for (const q of this.p) if (q.pyl) { ctx.globalAlpha = Math.min(0.42, q.a * 2.2); kolo(q.X, q.Y, q.r * R.s * 1.15); }
      ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = rgba(K.czerwony, 1);   // gwiazdy schowane w pyle: tylko słabe czerwone punkty
      for (const u of this.ukryte) { ctx.globalAlpha = 0.35 + 0.2 * Math.sin(t + u.f); kolo(R.cx + u.x * R.s, R.cy + u.y * R.s, Math.max(1.2, R.s * 0.005)); }
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
      etykieta(R, 0, -0.82, "zimny obłok gazu i pyłu", { pod: "ok. −260 °C" });
      etykieta(R, 0.62, 0.62, "gęstsze miejsca zaczną się zapadać", { a: fazy(t, 2, 3.5), align: "center" });
    }
  };

  // 2. Zapadanie, dysk, dżety
  ETAPY[1] = {
    init() { this.p = []; for (let i = 0; i < 620; i++) this.p.push(this.nowa(true)); this.dz = []; },
    nowa(losowo) { return { r: losowo ? rnd(0.08, 0.95) : rnd(0.82, 0.98), th: rnd(0, TAU), z: rnd(-1, 1), s: rnd(0.005, 0.014), a: rnd(0.3, 0.8) }; },
    rysuj(R, t, dt) {
      const rdzen = Math.min(1, t / 5);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < this.p.length; i++) {
        const q = this.p[i];
        q.r -= (0.03 / Math.sqrt(q.r + 0.02)) * dt;
        q.th += (0.22 / Math.pow(q.r + 0.06, 1.15)) * dt;
        if (q.r < 0.05) { this.p[i] = this.nowa(false); continue; }
        const sfer = Math.min(1, q.r * 1.5), goraco = 1 - Math.min(1, q.r / 0.6);
        const x = Math.cos(q.th) * q.r, y = Math.sin(q.th) * q.r * (0.2 + 0.8 * sfer) + q.z * 0.05 * sfer;
        ctx.globalAlpha = q.a * (0.35 + 0.65 * goraco); ctx.fillStyle = rgba(mix(K.fiolet, K.pomarancz, goraco), 1);
        kolo(R.cx + x * R.s, R.cy + y * R.s, q.s * R.s * (1 + goraco));
      }
      if (t > 2.5 && !malyRuch) for (let k = 0; k < 3; k++) this.dz.push({ y: 0.05, v: rnd(0.25, 0.45), zn: Math.random() < 0.5 ? -1 : 1, x: rnd(-0.008, 0.008) });
      if (malyRuch && !this.dz.length) for (let k = 0; k < 160; k++) this.dz.push({ y: rnd(0.05, 0.8), v: 0, zn: k % 2 ? -1 : 1, x: rnd(-0.008, 0.008) });
      ctx.fillStyle = "rgb(150,235,255)";
      for (let i = this.dz.length - 1; i >= 0; i--) {
        const d = this.dz[i]; d.y += d.v * dt;
        const a = 1 - d.y / 0.85; if (a <= 0) { this.dz.splice(i, 1); continue; }
        ctx.globalAlpha = a * 0.75; kolo(R.cx + (d.x + d.x * d.y * 6) * R.s, R.cy + d.zn * d.y * R.s, Math.max(0.8, 0.006 * R.s));
      }
      ctx.globalAlpha = 1;
      ctx.save(); ctx.translate(R.cx, R.cy); ctx.scale(1, 0.2);          // poświata płaskiego dysku
      const gd = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.55 * R.s);
      gd.addColorStop(0, rgba(K.pomarancz, 0.38 * rdzen)); gd.addColorStop(1, rgba(K.pomarancz, 0));
      ctx.fillStyle = gd; kolo(0, 0, 0.55 * R.s); ctx.restore();
      ctx.globalCompositeOperation = "lighter";
      gwiazda(R.cx, R.cy, (0.018 + 0.03 * rdzen) * R.s, K.pomarancz, 0.6 + 0.4 * rdzen, 0);
      ctx.globalCompositeOperation = "source-over";
      etykieta(R, -0.55, 0.5, "dysk gazu i pyłu", { od: [-0.3, 0.08], a: fazy(t, 1.5, 2.5) });
      etykieta(R, 0.5, 0.2, "protogwiazda", { od: [0.06, 0.02], a: fazy(t, 3, 4) });
      etykieta(R, 0.33, -0.72, "dżet", { od: [0.02, -0.55], a: fazy(t, 4, 5) });
    }
  };

  // 3. Zapłon i bańka
  ETAPY[2] = {
    init() { this.w = []; this.sh = []; for (let i = 0; i < 460; i++) this.sh.push({ a: rnd(0, TAU), dr: rnd(-0.05, 0.05), s: rnd(0.008, 0.03), pyl: Math.random() < 0.45, f: rnd(0, TAU) }); },
    rysuj(R, t, dt) {
      const zap = 1.4, tb = Math.max(0, t - zap), Rb = 0.12 + 0.62 * (1 - Math.exp(-tb / 4));
      ctx.globalCompositeOperation = "lighter";
      if (t > zap) poswiata(R.cx, R.cy, Rb * R.s, [80, 140, 255], 0.3 * Math.min(1, tb / 2));
      if (t > zap && !malyRuch) for (let k = 0; k < 4; k++) this.w.push({ a: rnd(0, TAU), r: 0.05, v: rnd(0.15, 0.3) });
      ctx.fillStyle = "rgb(170,230,255)";
      for (let i = this.w.length - 1; i >= 0; i--) {
        const q = this.w[i]; q.r += q.v * dt; if (q.r > Rb) { this.w.splice(i, 1); continue; }
        ctx.globalAlpha = 0.5 * (1 - q.r / Rb); kolo(R.cx + Math.cos(q.a) * q.r * R.s, R.cy + Math.sin(q.a) * q.r * R.s, Math.max(0.6, 0.004 * R.s));
      }
      ctx.fillStyle = rgba(K.fiolet, 1);
      for (const q of this.sh) { if (q.pyl) continue; const r = Rb + q.dr + Math.sin(t * 0.6 + q.f) * 0.01; ctx.globalAlpha = 0.2; kolo(R.cx + Math.cos(q.a) * r * R.s, R.cy + Math.sin(q.a) * r * R.s, q.s * R.s); }
      ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = rgba(K.rdza, 1);
      for (const q of this.sh) { if (!q.pyl) continue; const r = Rb + q.dr + 0.03 + Math.sin(t * 0.6 + q.f) * 0.01; ctx.globalAlpha = 0.38; kolo(R.cx + Math.cos(q.a) * r * R.s, R.cy + Math.sin(q.a) * r * R.s, q.s * R.s * 1.2); }
      ctx.globalAlpha = 1;
      gwiazda(R.cx, R.cy, (t > zap ? 0.045 : 0.03) * R.s, K.blekit, t < zap ? 0.4 + 0.6 * t / zap : 1, t > zap ? 9 : 0);
      if (t > zap && t < zap + 1.8) poswiata(R.cx, R.cy, (0.1 + (t - zap) / 1.8 * 1.3) * R.s, K.biel, 0.7 * (1 - (t - zap) / 1.8));
      etykieta(R, 0, -0.14, "synteza: wodór → hel", { a: fazy(t, zap + 1, zap + 2) });
      etykieta(R, 0.36, 0.3, "wiatr i światło gwiazdy", { a: fazy(t, zap + 2.5, zap + 3.5) });
      etykieta(R, -0.62, -0.68, "bańka – jak Gum 31", { od: [-0.47, -0.5], a: fazy(t, zap + 4, zap + 5) });
    }
  };

  // 4. Gromada – rodzeństwo z jednego obłoku
  ETAPY[3] = {
    init() {
      const typy = [{ k: [160, 195, 255], r: [0.022, 0.032], n: 6, m: true }, { k: [220, 232, 255], r: [0.013, 0.019], n: 9 }, { k: [255, 236, 180], r: [0.009, 0.013], n: 13 }, { k: [255, 190, 120], r: [0.006, 0.01], n: 16 }];
      this.g = [];
      for (const ty of typy) for (let i = 0; i < ty.n; i++) { const a = rnd(0, TAU), r = Math.min(0.62, Math.abs(gauss()) * 0.3); this.g.push({ x: Math.cos(a) * r * 1.25, y: Math.sin(a) * r * 0.85, r: rnd(ty.r[0], ty.r[1]), k: ty.k, f: rnd(0, TAU), m: !!ty.m }); }
      this.duzy = this.g.find((s) => s.m); this.maly = this.g.filter((s) => !s.m && s.k[2] < 150).sort((a, b) => b.x - a.x)[0];
      this.mgla = Array.from({ length: 160 }, () => { const a = rnd(0, TAU); return { a, r: rnd(0.72, 0.98), s: rnd(0.02, 0.06), f: rnd(0, TAU) }; });
    },
    rysuj(R, t) {
      ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = rgba(K.rdza, 1);
      for (const m of this.mgla) { ctx.globalAlpha = 0.18; kolo(R.cx + Math.cos(m.a + Math.sin(t * 0.1 + m.f) * 0.02) * m.r * R.s * 1.15, R.cy + Math.sin(m.a) * m.r * R.s * 0.85, m.s * R.s); }
      ctx.globalAlpha = 1;
      for (const s of this.g) gwiazda(R.cx + s.x * R.s, R.cy + s.y * R.s, s.r * R.s, s.k, 0.8 + 0.2 * Math.sin(t * 2 + s.f), s.m ? 7 : 0);
      etykieta(R, 0, -0.84, "rodzeństwo z jednego obłoku");
      if (this.duzy) etykieta(R, this.duzy.x < 0 ? -0.7 : 0.7, this.duzy.y - 0.28, "masywna: niebieska, gorąca", { od: [this.duzy.x, this.duzy.y], a: fazy(t, 1, 2) });
      if (this.maly) etykieta(R, 0.62, 0.66, "mała: pomarańczowa, chłodniejsza", { od: [this.maly.x, this.maly.y], a: fazy(t, 2.5, 3.5) });
    }
  };

  // 5. Masa: dwie gwiazdy, dwa zegary
  ETAPY[4] = {
    init() { this.oz = []; },
    rysuj(R, t) {
      const cykl = 17, tc = malyRuch ? 12 : t % cykl, T = Math.min(12, tc * 1.6);   // mln lat
      const nr = Math.floor(t / cykl); if (nr !== this.nr) { this.nr = nr; this.oz = []; }
      if (this.rx == null || this.rxS !== R.s || this.rxW !== R.x1 - R.x0) {
        const fs = rozmiarTekstu(R); ctx.save();
        ctx.font = `600 ${fs}px "JetBrains Mono", ui-monospace, monospace`;
        let sz = Math.max(ctx.measureText("zużyte paliwo: 0,00 %").width, ctx.measureText("koniec po ok. 10 mln lat").width, ctx.measureText("20 × masa Słońca").width);
        ctx.font = `400 ${Math.round(fs * 0.8)}px "JetBrains Mono", ui-monospace, monospace`;
        sz = Math.max(sz, ctx.measureText("paliwa na ok. 10 mld lat").width); ctx.restore();
        const pol = (R.x1 - R.x0) / 2;
        this.rx = Math.max(0.48 * R.s, Math.min(sz / 2 + 16, pol - sz / 2 - 6)) / R.s; this.rxS = R.s; this.rxW = R.x1 - R.x0;
      }
      const L = [-this.rx, 0.02], P = [this.rx, 0.02];
      // mała gwiazda – jak Słońce
      gwiazda(R.cx + L[0] * R.s, R.cy + L[1] * R.s, 0.05 * R.s, K.zolty, 1, 0);
      // masywna gwiazda: pod koniec puchnie i czerwienieje, przy 10 mln lat wybucha
      const pal = clamp(1 - T / 10, 0, 1), puch = fazy(T, 8, 10);
      if (T < 10) gwiazda(R.cx + P[0] * R.s, R.cy + P[1] * R.s, (0.09 + 0.08 * puch) * R.s, mix(K.blekit, K.czerwony, puch), 1, 6 * (1 - puch));
      else {
        const k = tc - 10 / 1.6;                     // sekundy od wybuchu
        if (!this.oz.length && !malyRuch) for (let i = 0; i < 260; i++) { const a = rnd(0, TAU), v = rnd(0.1, 0.5); this.oz.push({ a, v, k: Math.random() < 0.5 ? K.pomarancz : Math.random() < 0.5 ? K.magenta : K.cyjan }); }
        ctx.globalCompositeOperation = "lighter";
        for (const o of this.oz) { const r = o.v * Math.min(k, 3); ctx.globalAlpha = Math.max(0, 0.8 - k * 0.22); ctx.fillStyle = rgba(o.k, 1); kolo(R.cx + (P[0] + Math.cos(o.a) * r) * R.s, R.cy + (P[1] + Math.sin(o.a) * r) * R.s, Math.max(0.8, 0.006 * R.s)); }
        ctx.globalAlpha = 1;
        if (k < 1.2) poswiata(R.cx + P[0] * R.s, R.cy + P[1] * R.s, (0.1 + k * 0.6) * R.s, K.biel, 0.9 * (1 - k / 1.2));
        gwiazda(R.cx + P[0] * R.s, R.cy + P[1] * R.s, 0.012 * R.s, K.cyjan, 0.9, 0);
        ctx.globalCompositeOperation = "source-over";
      }
      // paski paliwa
      const pasek = (c, f, kol) => {
        const x = R.cx + (c[0] - 0.24) * R.s, y = R.cy + (c[1] + 0.33) * R.s, w = 0.48 * R.s, h = Math.max(6, 0.035 * R.s);
        ctx.globalAlpha = 1; ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = rgba(kol, 0.9); ctx.fillRect(x, y, w * f, h);
        ctx.strokeStyle = "rgba(201,166,255,.5)"; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, h);
      };
      pasek(L, 1 - T / 10000, K.zolty); pasek(P, pal, K.blekit);
      etykieta(R, L[0], L[1] - 0.26, "jak Słońce", { pod: "paliwa na ok. 10 mld lat" });
      etykieta(R, P[0], P[1] - 0.3, "20 × masa Słońca", { pod: "paliwa na ok. 10 mln lat" });
      etykieta(R, L[0], L[1] + 0.48, "zużyte paliwo: " + (T / 100).toFixed(2).replace(".", ",") + " %", { a: 1 });
      etykieta(R, P[0], P[1] + 0.48, T < 10 ? "zużyte paliwo: " + Math.round((1 - pal) * 100) + " %" : "koniec po ok. 10 mln lat", { kolor: T < 10 ? K.tekst : K.cyjan });
      etykieta(R, 0, -0.74, "czas: " + T.toFixed(1).replace(".", ",") + " mln lat", { duza: true });
    }
  };

  // 6a. Koniec gwiazdy takiej jak Słońce
  ETAPY[5] = {
    init() { this.pierscienie = [{ k: K.cyjan, d: 0 }, { k: K.magenta, d: 0.6 }, { k: K.fiolet, d: 1.2 }]; },
    rysuj(R, t) {
      const cykl = 16, tc = malyRuch ? 11 : t % cykl;
      const rosnie = gladko(fazy(tc, 3.5, 8)), odrzut = fazy(tc, 8.2, 14), zanik = fazy(tc, 14.5, 16);
      const orb = [[0.13, "Merkury", 3.2], [0.2, "Wenus", 2.2], [0.3, "Ziemia", 1.6]];
      const rGw = 0.05 + 0.24 * rosnie;
      ctx.lineWidth = 1;
      orb.forEach(([r, n, w], i) => {
        ctx.strokeStyle = "rgba(201,166,255,.22)"; ctx.beginPath(); ctx.ellipse(R.cx, R.cy, r * R.s, r * R.s * 0.9, 0, 0, TAU); ctx.stroke();
        const pochl = rGw > r * 0.97 && tc > 3.5;
        if (!pochl || i === 2) { const a = t * w * 0.3 + i * 2; ctx.fillStyle = i === 2 ? "rgb(110,170,255)" : "rgb(200,190,180)"; ctx.globalAlpha = pochl ? 0.3 : 0.9; kolo(R.cx + Math.cos(a) * r * R.s, R.cy + Math.sin(a) * r * R.s * 0.9, Math.max(1.5, 0.008 * R.s)); ctx.globalAlpha = 1; }
      });
      if (tc < 8.2) {
        gwiazda(R.cx, R.cy, rGw * R.s, mix(K.zolty, K.czerwony, rosnie), 0.9, 0);
        if (rosnie > 0.05) { ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = "rgba(120,30,20,.35)"; for (let i = 0; i < 7; i++) { const a = i * 0.9 + t * 0.15; kolo(R.cx + Math.cos(a) * rGw * 0.45 * R.s, R.cy + Math.sin(a * 1.3) * rGw * 0.35 * R.s, rGw * 0.18 * R.s * rosnie); } }
      } else {
        ctx.globalCompositeOperation = "lighter"; ctx.lineWidth = Math.max(2, 0.018 * R.s);
        for (const p of this.pierscienie) {
          const f = clamp(odrzut - p.d * 0.08, 0, 1), r = (0.29 + f * 0.6) * R.s;
          ctx.strokeStyle = rgba(p.k, 0.55 * (1 - zanik) * (0.4 + 0.6 * (1 - f * 0.5)));
          ctx.beginPath(); ctx.ellipse(R.cx, R.cy, r, r * 0.88, 0.3, 0, TAU); ctx.stroke();
          poswiata(R.cx, R.cy, r, p.k, 0.05 * (1 - zanik));
        }
        gwiazda(R.cx, R.cy, 0.014 * R.s, K.blekit, 1, 0);
        ctx.globalCompositeOperation = "source-over";
      }
      etykieta(R, 0, -0.82, tc < 3.5 ? "Słońce dziś" : tc < 8.2 ? "czerwony olbrzym" : "mgławica planetarna", { duza: true, pod: tc < 3.5 ? "za ok. 5 mld lat…" : tc < 8.2 ? "ok. 200 × większy niż dziś (rysunek nie w skali)" : "odrzucone zewnętrzne warstwy" });
      if (tc > 9) etykieta(R, 0.48, 0.5, "biały karzeł", { pod: "wielkości Ziemi", od: [0.02, 0.02], a: fazy(tc, 9, 10) * (1 - zanik) });
    }
  };

  // 6b. Koniec masywnej gwiazdy: nadolbrzym, supernowa, pulsar
  ETAPY[6] = {
    init() { this.oz = []; },
    rysuj(R, t) {
      const cykl = 18, tc = malyRuch ? 11 : t % cykl;
      const nr = Math.floor(t / cykl); if (nr !== this.nr) { this.nr = nr; this.oz = []; }
      const puch = gladko(fazy(tc, 3, 7)), zap = fazy(tc, 7, 7.35), wyb = tc - 7.35;
      if (tc < 7.35) {
        const r = (0.07 + 0.25 * puch) * (1 - 0.95 * zap);
        gwiazda(R.cx, R.cy, r * R.s, mix(K.blekit, K.czerwony, puch), 1, 6 * (1 - puch));
      } else {
        if (!this.oz.length) for (let i = 0; i < (malyRuch ? 220 : 480); i++) { const a = rnd(0, TAU); this.oz.push({ a, v: rnd(0.12, 0.42), k: [K.pomarancz, K.magenta, K.cyjan, K.biel][i % 4], e: i < 10 ? PIERWIASTKI[i % PIERWIASTKI.length] : null }); }
        const k = Math.min(wyb, 6);
        ctx.globalCompositeOperation = "lighter";
        ctx.lineWidth = Math.max(2, 0.012 * R.s); ctx.strokeStyle = rgba(K.cyjan, Math.max(0, 0.7 - k * 0.13));
        ctx.beginPath(); ctx.arc(R.cx, R.cy, Math.min(1.25, 0.05 + k * 0.32) * R.s, 0, TAU); ctx.stroke();
        for (const o of this.oz) {
          const r = o.v * k * (1 - k * 0.04); ctx.globalAlpha = Math.max(0, 0.9 - k * 0.12); ctx.fillStyle = rgba(o.k, 1);
          const X = R.cx + Math.cos(o.a) * r * R.s, Y = R.cy + Math.sin(o.a) * r * R.s;
          kolo(X, Y, Math.max(0.9, 0.006 * R.s));
          if (o.e && k > 0.6) { ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = Math.max(0, 1 - k * 0.15); ctx.font = `700 ${rozmiarTekstu(R)}px "JetBrains Mono", monospace`; ctx.textAlign = "center"; ctx.fillStyle = rgba(o.e[1], 1); ctx.fillText(o.e[0], X, Y - 10); ctx.globalCompositeOperation = "lighter"; }
        }
        ctx.globalAlpha = 1;
        if (wyb < 1.6) poswiata(R.cx, R.cy, (0.2 + wyb * 1.2) * R.s, K.biel, 0.95 * (1 - wyb / 1.6));
        // pulsar: gwiazda neutronowa z dwiema wirującymi wiązkami
        if (wyb > 1.4) {
          const a = t * 2.4, dl = 0.9 * R.s, sz = 0.06, al = fazy(wyb, 1.4, 2.4);
          for (const zn of [0, Math.PI]) {
            const g = ctx.createLinearGradient(R.cx, R.cy, R.cx + Math.cos(a + zn) * dl, R.cy + Math.sin(a + zn) * dl);
            g.addColorStop(0, rgba(K.cyjan, 0.55 * al)); g.addColorStop(1, rgba(K.cyjan, 0));
            ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(R.cx, R.cy);
            ctx.lineTo(R.cx + Math.cos(a + zn - sz) * dl, R.cy + Math.sin(a + zn - sz) * dl); ctx.lineTo(R.cx + Math.cos(a + zn + sz) * dl, R.cy + Math.sin(a + zn + sz) * dl); ctx.closePath(); ctx.fill();
          }
          gwiazda(R.cx, R.cy, 0.012 * R.s, K.blekit, al, 0);
        }
        ctx.globalCompositeOperation = "source-over";
      }
      const tytul = tc < 3 ? "masywna gwiazda" : tc < 7.35 ? "czerwony nadolbrzym" : wyb < 2.4 ? "supernowa!" : "gwiazda neutronowa";
      const pod = tc < 3 ? "co najmniej 8 razy cięższa od Słońca" : tc < 7.35 ? "puchnie, gdy kończy się paliwo" : wyb < 2.4 ? "wybuch jaśniejszy niż miliardy Słońc" : "ok. 20 km średnicy – wiruje jak latarnia morska";
      etykieta(R, 0, -0.84, tytul, { duza: true, pod });
      if (wyb > 1) etykieta(R, -0.62, 0.66, "rozlatują się nowe pierwiastki", { a: fazy(wyb, 1, 2) * Math.max(0, 1 - (wyb - 5) / 3) });
    }
  };

  // 7. Gwiezdny obieg
  ETAPY[7] = {
    init() { this.p = Array.from({ length: 140 }, (_, i) => ({ f: Math.random(), v: rnd(0.035, 0.06), d: rnd(-0.035, 0.035), k: PIERWIASTKI[i % PIERWIASTKI.length][1] })); },
    rysuj(R, t, dt) {
      const r0 = 0.6, n = 6, wezly = ["obłok", "protogwiazda", "gwiazda", "olbrzym", "mgławica / supernowa", "gaz z nowymi pierwiastkami"];
      const poz = (f) => { const a = -Math.PI / 2 + f * TAU; return [R.cx + Math.cos(a) * r0 * R.s * 1.15, R.cy + Math.sin(a) * r0 * R.s]; };
      // tor
      ctx.strokeStyle = "rgba(201,166,255,.28)"; ctx.lineWidth = Math.max(1.5, 0.006 * R.s);
      ctx.beginPath(); ctx.ellipse(R.cx, R.cy, r0 * R.s * 1.15, r0 * R.s, 0, 0, TAU); ctx.stroke();
      // strzałki między węzłami
      for (let i = 0; i < n; i++) {
        const [x, y] = poz((i + 0.5) / n), [x2, y2] = poz((i + 0.53) / n), a = Math.atan2(y2 - y, x2 - x), s = Math.max(6, 0.025 * R.s);
        ctx.fillStyle = "rgba(201,166,255,.7)"; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * s, y + Math.sin(a) * s); ctx.lineTo(x + Math.cos(a + 2.5) * s, y + Math.sin(a + 2.5) * s); ctx.lineTo(x + Math.cos(a - 2.5) * s, y + Math.sin(a - 2.5) * s); ctx.closePath(); ctx.fill();
      }
      // strumień pierwiastków
      ctx.globalCompositeOperation = "lighter";
      for (const q of this.p) { q.f = (q.f + q.v * dt) % 1; const a = -Math.PI / 2 + q.f * TAU; ctx.globalAlpha = 0.75; ctx.fillStyle = rgba(q.k, 1); kolo(R.cx + Math.cos(a) * (r0 + q.d) * R.s * 1.15, R.cy + Math.sin(a) * (r0 + q.d) * R.s, Math.max(1, 0.006 * R.s)); }
      ctx.globalAlpha = 1;
      // ikony węzłów
      for (let i = 0; i < n; i++) {
        const [x, y] = poz(i / n), s = 0.07 * R.s;
        ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = "rgba(12,7,32,.85)"; ctx.strokeStyle = "rgba(168,85,247,.6)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, s * 1.15, 0, TAU); ctx.fill(); ctx.stroke();
        if (i === 0) { ctx.fillStyle = rgba(K.rdza, 0.9); for (let j = 0; j < 5; j++) kolo(x + Math.cos(j * 1.3) * s * 0.4, y + Math.sin(j * 1.7) * s * 0.3, s * 0.35); }
        else if (i === 1) { ctx.strokeStyle = rgba(K.pomarancz, 0.8); ctx.beginPath(); ctx.ellipse(x, y, s * 0.8, s * 0.22, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = rgba(K.cyjan, 0.9); ctx.beginPath(); ctx.moveTo(x, y - s * 0.95); ctx.lineTo(x, y + s * 0.95); ctx.stroke(); gwiazda(x, y, s * 0.18, K.pomarancz, 1, 0); }
        else if (i === 2) gwiazda(x, y, s * 0.3, K.zolty, 1, 3);
        else if (i === 3) gwiazda(x, y, s * 0.6, K.czerwony, 0.7, 0);
        else if (i === 4) { ctx.strokeStyle = rgba(K.cyjan, 0.8); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, s * 0.6, 0, TAU); ctx.stroke(); for (let j = 0; j < 8; j++) { const a = j * TAU / 8; ctx.strokeStyle = rgba(K.magenta, 0.8); ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * s * 0.75, y + Math.sin(a) * s * 0.75); ctx.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); ctx.stroke(); } }
        else { PIERWIASTKI.forEach((e, j) => { ctx.fillStyle = rgba(e[1], 1); kolo(x + Math.cos(j * 1.25) * s * 0.45, y + Math.sin(j * 1.25) * s * 0.45, s * 0.16); }); }
        const [lx, ly] = poz(i / n), na = ly < R.cy - 0.45 * R.s ? -1 : ly > R.cy + 0.45 * R.s ? 1 : 0;
        const lewo = lx < R.cx - 0.1 * R.s, prawo = lx > R.cx + 0.1 * R.s;
        etykieta(R, (lx - R.cx) / R.s + (prawo ? 0.1 : lewo ? -0.1 : 0), (ly - R.cy) / R.s + (na ? na * 0.15 : 0), wezly[i], { align: na ? "center" : prawo ? "left" : "right", kotwica: na < 0 ? "dol" : na > 0 ? "gora" : "srodek" });
      }
      // kropka obiegu
      const [px, py] = poz((t / 14) % 1);
      gwiazda(px, py, 0.012 * R.s, K.cyjan, 1, 0);
      ctx.globalCompositeOperation = "source-over";
      const maksSr = 2 * (r0 * 1.15 - 0.13) * R.s, ciasno = rozmiarTekstu(R) > R.s * 0.06;
      const d = etykieta(R, 0, ciasno ? -0.14 : -0.05, "pierwiastki z gwiazd", { duza: true, maks: maksSr });
      etykieta(R, 0, Math.max(0.09, (d - R.cy + rozmiarTekstu(R) * 0.95) / R.s), "→ nowe gwiazdy, planety i ludzie", { maks: maksSr });
    }
  };

  /* ---------- pętla ---------- */
  function obszar() {
    const mobile = window.matchMedia("(max-width: 820px), (max-aspect-ratio: 4/5)").matches;
    const schowany = document.body.classList.contains("panel-schowany");
    const gora = document.querySelector(".gora").getBoundingClientRect().bottom;
    const dol = document.querySelector(".dol").getBoundingClientRect().top;
    const pas = document.getElementById("cykl-pasek").getBoundingClientRect();
    const p = document.getElementById("panel").getBoundingClientRect();
    let x = 0, y, w, h;
    if (mobile) { y = Math.max(gora, pas.bottom) + 4; w = W; h = (schowany ? dol : p.top) - y; }
    else { y = gora; w = schowany ? W : p.left; h = (pas.height ? pas.top - 8 : dol) - y; }
    w = Math.max(160, w); h = Math.max(140, h);
    return { cx: x + w / 2, cy: y + h / 2, s: Math.min(w * 0.46, h * 0.46), x0: x, x1: x + w, y0: y, y1: y + h };
  }
  function rozmiar() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function klatka(now) {
    const dt = Math.min(0.05, ostatni ? (now - ostatni) / 1000 : 0.016);
    ostatni = now; tE += dt;
    rysujRaz(dt);
    if (aktywna && !malyRuch) raf = requestAnimationFrame(klatka); else raf = 0;
  }
  const STOP_KLATKA = [5, 8, 9, 3, 12, 11, 11, 3];
  function rysujRaz(dt) {
    if (!scena) return;
    const R = obszar(), t = malyRuch ? STOP_KLATKA[etap] : tE;
    rysujTlo(t);
    ctx.save(); scena.rysuj(R, t, malyRuch ? 0 : dt); ctx.restore();
    if (!malyRuch && tE < 0.7) { ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1 - tE / 0.7; ctx.fillStyle = "#04020c"; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  }
  function start(n) {
    n = clamp(n | 0, 0, ETAPY.length - 1);
    if (!W) { rozmiar(); zbudujTlo(); }
    if (n !== etap || !aktywna) { etap = n; tE = 0; scena = ETAPY[n]; scena.init(); }
    aktywna = true; ostatni = 0;
    if (malyRuch) { rysujRaz(0); return; }
    if (!raf) raf = requestAnimationFrame(klatka);
  }
  function stop() { aktywna = false; if (raf) cancelAnimationFrame(raf); raf = 0; etap = -1; }
  window.addEventListener("resize", () => { if (!W) return; rozmiar(); if (aktywna && malyRuch) rysujRaz(0); });
  document.addEventListener("visibilitychange", () => { ostatni = 0; });
  window.ZYCIE = { start, stop };
})();
