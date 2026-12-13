/* Scena „Życie gwiazd” – schematyczne animacje cyklu życia gwiazd (canvas 2D, bez bibliotek).
   Lucid Academy, 2026. Rozmiary i czasy nie są w skali. Sterowanie z js/app.js: ZYCIE.start(etap), ZYCIE.stop(). */
(function () {
  "use strict";
  const cv = document.getElementById("scena");
  if (!cv || !cv.getContext) { window.ZYCIE = { start() {}, stop() {} }; return; }
  const ctx = cv.getContext("2d");
  const ruch = window.matchMedia("(prefers-reduced-motion: reduce)");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mix = (a, b, t) => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t));
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const fazy = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const gladko = (x) => x * x * (3 - 2 * x);

  const K = {
    biel: [255, 250, 240], niebieski: [170, 200, 255], blekit: [210, 225, 255], zolty: [255, 222, 150],
    pomarancz: [255, 165, 95], czerwony: [255, 92, 64], fiolet: [150, 90, 230], cyjan: [61, 227, 240],
    magenta: [240, 54, 159], pyl: [36, 22, 20], rdza: [95, 55, 40], tekst: [244, 240, 255], jasnyFiolet: [201, 166, 255]
  };
  const PIERWIASTKI = [["C", [255, 200, 120]], ["O", [120, 220, 255]], ["Si", [230, 160, 255]], ["Fe", [255, 120, 90]], ["N", [160, 255, 190]]];

  let W = 0, H = 0, raf = 0, etap = -1, czas = 0, ostatni = 0;
  let niebo, scena, poprzedniObszar;
  const STOP_KLATKA = [5, 8, 9, 4, 12, 11, 11, 3];
  const { cos, sin, sqrt, abs, exp, PI } = Math;
  const przejscie = (t, a, b) => gladko(fazy(t, a, b));
  const jednostka = (x) => clamp(x, 0, 1);
  const niebieskieTlo = [12, 7, 32];

  // Stały układ także po ponownym wejściu, obrocie telefonu i zatrzymaniu ruchu.
  function generator(ziarno) {
    return (a = 0, b = 1) => {
      ziarno = (Math.imul(1664525, ziarno) + 1013904223) >>> 0;
      return a + (b - a) * ziarno / 4294967296;
    };
  }
  function bufor(w, h = w) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    return c.getContext("2d");
  }
  function kolo(x, y, r, kolor, a = 1, c = ctx) {
    c.fillStyle = rgba(kolor, a);
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  function obraz(img, x, y, rx, ry = rx, a = 1, c = ctx) {
    const alfa = c.globalAlpha;
    c.globalAlpha *= jednostka(a);
    c.drawImage(img, x - rx, y - ry, 2 * rx, 2 * ry);
    c.globalAlpha = alfa;
  }

  /* ---------- światło: małe, wielokrotnie używane bufory ---------- */
  const blaski = new Map();
  function blask(x, y, r, kolor, a, ry = r, c = ctx) {
    if (!blaski.has(kolor)) {
      const b = bufor(128), g = b.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, rgba(kolor, 1));
      g.addColorStop(0.26, rgba(kolor, 0.53));
      g.addColorStop(0.62, rgba(kolor, 0.13));
      g.addColorStop(1, rgba(kolor, 0));
      b.fillStyle = g; b.fillRect(0, 0, 128, 128);
      blaski.set(kolor, b.canvas);
    }
    obraz(blaski.get(kolor), x, y, r, ry, a, c);
  }
  function gwiazda(x, y, r, kolor, a = 1, kolce = 0, c = ctx) {
    c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha *= a;
    blask(x, y, r * 12, kolor, 0.32, r * 12, c);
    blask(x, y, r * 4.5, kolor, 0.86, r * 4.5, c);
    if (kolce) { // 12 promieni dyfrakcyjnych, jak na zdjęciach Romana
      c.translate(x, y); c.rotate(0.26);
      for (let i = 0; i < 6; i++) {
        blask(0, 0, r * kolce * (i % 2 ? 0.62 : 1), kolor, 0.86, r * 0.16, c);
        c.rotate(PI / 6);
      }
      x = y = 0;
    }
    kolo(x, y, r, kolor, 0.94, c);
    kolo(x, y, r * 0.66, K.biel, 1, c);
    c.restore();
  }

  function zbudujNiebo() {
    // Całe dalekie pole gwiazd to jedno kopiowanie na klatkę.
    const los = generator(37), m = Math.min(1, 1800 / W);
    const c = bufor(Math.round(W * m), Math.round(H * m));
    c.scale(m, m);
    c.fillStyle = "#04020c"; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = "lighter";
    blask(W * 0.36, H * 0.46, W * 0.8, K.fiolet, 0.1, H * 0.84, c);
    const n = Math.min(2200, Math.round(W * H / 740));
    for (let i = 0; i < n; i++) {
      const x = los(0, W), y = los(0, H), r = 0.38 + los() ** 5 * 0.89;
      const kolor = [K.blekit, K.zolty, K.biel, K.niebieski][i % 4];
      if (i % 43 === 0) gwiazda(x, y, r, kolor, 0.68, i % 3 ? 0 : 11, c);
      else kolo(x, y, r, kolor, los(0.18, 0.72), c);
    }
    return c.canvas;
  }

  /* ---------- struktura gazu i pyłu, liczona tylko przy wejściu w etap ---------- */
  const losSzum = generator(317);
  const siatka = Float32Array.from({ length: 256 * 256 }, () => losSzum(-1, 1));
  function szum(x, y) {
    const i = Math.floor(x), j = Math.floor(y);
    const u = gladko(x - i), v = gladko(y - j);
    const a = i & 255, b = (i + 1) & 255, p = (j & 255) << 8, q = ((j + 1) & 255) << 8;
    return (1 - v) * (siatka[p + a] * (1 - u) + siatka[p + b] * u)
      + v * (siatka[q + a] * (1 - u) + siatka[q + b] * u);
  }
  function wlokna(x, y) {
    let v = 0, a = 0.52;
    for (let i = 0; i < 6; i++) {
      v += a * szum(x, y);
      const u = x * 1.65 + y * 1.28;
      y = y * 1.65 - x * 1.28 + 9; x = u; a *= 0.58;
    }
    return v;
  }
  // Lokalne współrzędne od −1 do 1. Kolor to suma światła z trzech składowych.
  function tekstura(w, h, piksel) {
    const c = bufor(w, h), img = c.createImageData(w, h), dane = img.data;
    let i = 0;
    function kolor(a, fa, b, fb, d, fd, alfa = 1) {
      for (let k = 0; k < 3; k++) dane[i + k] = a[k] * fa + b[k] * fb + d[k] * fd;
      dane[i + 3] = 255 * alfa;
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++, i += 4) piksel((2 * x + 1) / w - 1, (2 * y + 1) / h - 1, kolor);
    }
    c.putImageData(img, 0, 0);
    return c.canvas;
  }

  function oblok(n, ciemny) {
    return tekstura(n, Math.round(n * 0.65), (x, y, kolor) => {
      const r = x * x + y * y, brzeg = przejscie(r, 1, 0.32);
      if (!brzeg) return;
      const u = x + 0.092 * szum(4 * x + 12, 3 * y);
      const v = y + x * 0.42 + 0.13 * sin(x * 6) + 0.11 * szum(5 * x, 4 * y);
      const pyl = wlokna(5 * u, 6 * v);
      const gaz = wlokna(11 * x + 1.8 * pyl, 10 * y + x * 6 + 2.4 * pyl);
      const z = abs(v + 0.23 * pyl) + 0.37 * x * x - 0.29 * gaz - 0.08 * pyl;
      const k = ciemny ? przejscie(z, 0.38, 0.135) : 0;
      const jasny = 0.23 + 0.79 * abs(gaz) + 0.32 * pyl;
      const nitki = exp(-19 * abs(z - 0.28)) * (0.38 + abs(gaz));
      const swiatlo = (jasny + nitki) * (1 - k) * (ciemny ? 1 : przejscie(r, 0.03, 0.5));
      const cieplo = przejscie(u - v * 0.35, 0.56, -0.5);
      kolor(K.magenta, swiatlo * cieplo, K.niebieski, swiatlo * (1 - cieplo),
        K.rdza, k * (0.12 + 0.46 * abs(gaz)) + nitki * 0.8, brzeg * Math.max(k, 0.9 * swiatlo));
    });
  }

  // W bańce gaz zbiera się na brzegu, w mgławicy planetarnej w kilku warstwach.
  function powloka(n, planetarna) {
    return tekstura(n, n, (x, y, kolor) => {
      const r = sqrt(x * x + y * y);
      if (r >= 1) return;
      const s = wlokna(5 * x + 7, 5 * y), gaz = wlokna(12 * x + s, 12 * y - s);
      const d = r + (planetarna ? 0.05 : 0.16) * s + 0.032 * gaz;
      const jasnosc = (0.59 + 0.68 * gaz + 0.53 * s) * przejscie(r, 1, 0.82);
      const luk = (promien, ostrosc) => exp(-ostrosc * abs(d - promien));
      if (planetarna) {
        const pasma = 0.42 + abs(sin(53 * d + 6 * gaz));
        kolor(K.cyjan, (luk(0.52, 16) + 0.22 * luk(0.37, 4)) * jasnosc * pasma,
          K.fiolet, jasnosc * (luk(0.64, 8) + luk(0.86, 44)),
          K.magenta, jasnosc * (luk(0.73, 16) + 0.48 * luk(0.79, 45)) * pasma);
      } else {
        kolor(K.cyjan, jasnosc * (0.28 * luk(0.54, 3) + luk(0.715, 35)),
          K.fiolet, jasnosc * (0.34 * luk(0.68, 6) + 0.81 * luk(0.75, 12)),
          K.pomarancz, jasnosc * (luk(0.8, 24) + luk(0.83, 68) + 0.4 * luk(0.88, 31)));
      }
    });
  }

  function dysk(n) {
    return tekstura(n, Math.round(n / 2), (x, y, kolor) => {
      const r = sqrt(x * x + y * y);
      if (r >= 1) return;
      const a = Math.atan2(y, x) + 6 * r;
      const s = wlokna(3 * cos(a), 30 * r + sin(a));
      const pas = 0.74 + 0.35 * sin(4 * a + r * 9 + s) + 0.74 * s;
      const f = przejscie(r, 1, 0.42) * pas * (0.74 - 0.43 * exp(-4 * r));
      kolor(K.fiolet, r * f * 1.12, K.pomarancz, f * (1 - r) * 1.28, K.zolty, f * exp(-6 * r));
    });
  }

  function szczatki(n) {
    return tekstura(n, n, (x, y, kolor) => {
      const r = sqrt(x * x + y * y);
      if (r > 1 || r < 0.06) return;
      // Krótkie włókna wydłużone wzdłuż kierunku wyrzutu.
      const u = x / r, v = y / r;
      const s = wlokna(u * 6 + r, v * 6 + 4 * r);
      const gaz = wlokna(u * 22 + s + 0.65 * szum(x * 13, y * 15), v * 22 + r * 9);
      const d = r - 0.23 * s - 0.1 * gaz;
      const a = przejscie(r, 1, 0.75) * przejscie(r, 0.06, 0.37);
      const w = a * (0.22 + 1.39 * abs(gaz)) * exp(-4 * abs(d - 0.54));
      kolor(K.pomarancz, w * (0.7 + s), K.magenta, w * (0.6 - gaz),
        K.cyjan, w * (0.38 - s) + a * exp(-58 * abs(r + s * 0.05 - 0.81)));
    });
  }

  function granulacja(n) {
    return tekstura(n, n, (x, y, kolor) => {
      const r2 = x * x + y * y;
      if (r2 > 1) return;
      const z = sqrt(1 - r2), f = 1.6 - 0.65 * z;
      const p = wlokna(8 * x * f, 8 * y * f);
      const q = wlokna(32 * x * f + 2 * p, 32 * y * f - 2 * p);
      kolor(K.rdza, 0.5, K.pyl, 0.5, K.czerwony, 0, 0.11 + 0.46 * q + 0.27 * p + 0.32 * abs(q));
    });
  }

  // Tarcza z pociemnieniem brzegowym. Ciepło barwy zmienia się wraz z puchnięciem.
  function tarcza(x, y, r, typ, t, puch = 0) {
    const brzeg = mix(typ, K.czerwony, puch);
    const srodek = mix(K.biel, K.pomarancz, puch);
    ctx.save(); ctx.translate(x, y);
    ctx.globalCompositeOperation = "lighter";
    blask(0, 0, r * 3.6, typ, 0.35 * (1 - puch));
    blask(0, 0, r * 3.6, K.czerwony, 0.42 * puch);
    blask(0, 0, r * 1.82, typ, 0.78 * (1 - puch));
    blask(0, 0, r * 1.82, K.czerwony, 0.85 * puch);
    ctx.rotate(t * 0.047);
    ctx.strokeStyle = rgba(brzeg, 0.44); ctx.lineWidth = r * 0.012;
    ctx.beginPath();
    for (let j = 0; j < 36; j++) {
      const a = j * TAU / 36, h = r * (1.04 + 0.12 * sin(j * 24 + t * 0.7) ** 4);
      ctx.moveTo(r * cos(a), r * sin(a));
      ctx.quadraticCurveTo(h * cos(a + 0.11), h * sin(a + 0.11), r * cos(a + 0.16), r * sin(a + 0.16));
    }
    ctx.stroke();
    ctx.globalCompositeOperation = "source-over";
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, rgba(srodek, 1)); g.addColorStop(0.82, rgba(mix(srodek, brzeg, 0.54), 1));
    g.addColorStop(0.98, rgba(brzeg, 1)); g.addColorStop(1, rgba(srodek, 1));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    obraz(scena.powierzchnia, 0, 0, r, r, 0.43 + 0.42 * puch);
    ctx.restore();
  }

  /* ---------- napisy: położenie w promieniach sceny, pomiar w pikselach CSS ---------- */
  function linie(txt, maks) {
    if (!txt) return [];
    if (ctx.measureText(txt).width <= maks) return [txt];
    const wynik = []; let l = "";
    for (const sl of txt.split(" ")) {
      const proba = l ? l + " " + sl : sl;
      if (l && ctx.measureText(proba).width > maks) { wynik.push(l); l = sl; } else l = proba;
    }
    wynik.push(l);
    return wynik;
  }
  function etykieta(R, x, y, txt, o = {}) {
    const { s, w, h } = R;
    if (o.a <= 0.01) return;
    const fs = o.duza ? clamp(s * 0.092, 16, 36) : clamp(s * 0.055, 12, 21);
    const fp = Math.max(10, Math.round(clamp(s * 0.047, 10, 18)));
    const font = o.duza ? `800 ${fs}px "Bricolage Grotesque", system-ui, sans-serif`
      : `600 ${fs}px "JetBrains Mono", monospace`;
    const drugi = `500 ${fp}px "JetBrains Mono", monospace`;
    const maks = Math.min(w - 16, o.maks || Infinity);
    ctx.save(); ctx.scale(1 / s, 1 / s);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha *= o.a == null ? 1 : jednostka(o.a);
    ctx.font = font;
    const duze = linie(txt, maks);
    let szer = Math.max(...duze.map(l => ctx.measureText(l).width));
    ctx.font = drugi;
    const male = linie(o.pod, maks);
    szer = Math.min(maks, Math.max(szer, ...male.map(l => ctx.measureText(l).width)));
    const wys = fs * 1.24 * duze.length + (male.length ? 3 + fp * 1.3 * male.length : 0);
    const X = clamp(x * s, (szer - w) / 2 + 8, (w - szer) / 2 - 8);
    const Y = clamp(y * s, (wys - h) / 2 + 4, (h - wys) / 2 - 4);
    if (o.od) {
      const px = o.od[0] * s, py = o.od[1] * s;
      const koniec = Y + Math.sign(py - Y) * (wys / 2 + 4);
      const k = o.kolor || K.jasnyFiolet;
      ctx.lineWidth = 1; ctx.strokeStyle = rgba(k, 0.78);
      ctx.beginPath(); ctx.moveTo(px, py);
      ctx.lineTo(X, koniec); ctx.stroke();
      kolo(px, py, 2.2, k);
    }
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(3, fs * 0.24); ctx.strokeStyle = "rgba(4,2,12,.88)";
    let gora = Y - wys / 2;
    function wiersze(tekst, czcionka, interlinia, kolor) {
      ctx.font = czcionka; ctx.fillStyle = rgba(kolor, 1);
      for (const l of tekst) {
        ctx.strokeText(l, X, gora + interlinia / 2, maks);
        ctx.fillText(l, X, gora + interlinia / 2, maks);
        gora += interlinia;
      }
    }
    wiersze(duze, font, fs * 1.24, o.kolor || K.tekst);
    gora += 3;
    wiersze(male, drugi, fp * 1.3, o.podKolor || K.jasnyFiolet);
    ctx.restore();
  }

  /* ---------- etapy ---------- */
  function zimnyOblok(R, t) {
    const ruchPylu = 0.022 * sin(t * 0.27);
    const rx = Math.min(1.59, R.w * 0.55 / R.s);
    ctx.save(); ctx.translate(ruchPylu, 0.015 * cos(t * 0.18));
    ctx.globalCompositeOperation = "lighter";
    blask(-0.49, -0.06, 1.13, K.magenta, 0.32, 0.79);
    blask(0.53, -0.03, 1.09, K.fiolet, 0.45, 0.92);
    ctx.globalCompositeOperation = "source-over";
    obraz(scena.gaz, 0, 0, rx, 0.94);
    for (const p of scena.punkty) {
      const x = p.x * rx, y = -p.x * 0.44 - 0.11 * sin(6 * p.x) + 0.13 * p.z;
      gwiazda(x, y, 0.004 + p.f * 0.003, K.czerwony, 0.28 + 0.14 * sin(t * 0.72 + p.a));
    }
    ctx.restore();
    etykieta(R, 0, -0.86, "zimny obłok gazu i pyłu", { duza: true, pod: "ok. −260 °C" });
    etykieta(R, 0, 0.84, "gęstsze miejsca zaczną się zapadać", { a: fazy(t, 2, 3.5) });
  }

  function protogwiazda(R, t) {
    const rdzen = przejscie(t, 0, 5), plaski = 0.55 - 0.32 * przejscie(t, 0, 3);
    const dzet = przejscie(t, 2.5, 4.7);
    ctx.save(); ctx.rotate(-0.21); ctx.globalCompositeOperation = "lighter";
    blask(0, 0, 1.32, K.fiolet, 0.32, 0.8);
    ctx.save(); ctx.scale(1, plaski); ctx.rotate(t * 0.26);
    obraz(scena.dysk, 0, 0, 1.25, 1.25, 0.54 + 0.46 * rdzen);
    ctx.restore();
    for (const p of scena.punkty) {
      // Gaz szybciej krąży i opada bliżej środka. Wysokość maleje wraz z promieniem.
      const f = (p.f + t * p.v * 0.063) % 1;
      const r = (1 - f) ** 0.68, a = p.a - 2.2 * Math.log(r + 0.05);
      const y = r * sin(a) * plaski + p.z * r * r * (0.48 - rdzen * 0.15);
      kolo(cos(a) * r * 1.2, y, p.s, r < 0.56 ? K.zolty : K.jasnyFiolet, 0.74 * sin(PI * f));
    }
    blask(0, 0, 0.73, K.pomarancz, 0.29, 0.12);
    if (dzet) {
      for (const znak of [-1, 1]) {
        ctx.save(); ctx.scale(1, znak * dzet);
        blask(0, 0.48, 0.095, K.cyjan, 0.6, 0.48);
        blask(0, 0.41, 0.029, K.blekit, 0.9, 0.43);
        for (let i = 0; i < 32; i++) {
          const p = scena.punkty[i], y = (t * 0.43 * p.v + p.f) % 1;
          blask(p.z * (0.007 + 0.035 * y), y, 0.013 + 0.02 * y, K.cyjan, 0.85 * (1 - y), 0.06);
        }
        ctx.restore();
      }
    }
    const r = 0.022 + 0.04 * rdzen;
    blask(0, 0, r * 2.5, K.pomarancz, 0.68);
    ctx.globalCompositeOperation = "source-over";
    kolo(0, 0, r, K.pomarancz);
    kolo(0, 0, r * 0.92, K.zolty);
    blask(0, 0, r, K.biel, 1);
    ctx.restore();
    etykieta(R, -0.78, 0.68, "dysk gazu i pyłu", { od: [-0.62, 0.26], a: fazy(t, 1.5, 2.5) });
    etykieta(R, 0.79, 0.38, "protogwiazda", { od: [0.05, 0.05], a: fazy(t, 3, 4), kolor: K.zolty });
    etykieta(R, 0.4, -0.76, "dżet", { od: [-0.13, -0.61], a: fazy(t, 4, 5), kolor: K.cyjan });
  }

  function zaplon(R, t) {
    const wiek = Math.max(0, t - 1.4), swieci = przejscie(t, 0, 1.65);
    const r = 0.18 + 0.82 * (1 - exp(-wiek / 3.2));
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    blask(0, 0, 1.26, K.fiolet, 0.21);
    obraz(scena.gaz, 0, 0, r * 1.16, r, 0.5 + 0.5 * swieci);
    blask(0, 0, r * 0.8, K.niebieski, 0.24);
    for (const p of scena.punkty) {
      const f = (p.f + wiek * p.v * 0.34) % 1, d = (0.055 + f * 0.67) * r;
      const x = cos(p.a) * 1.16, y = sin(p.a);
      ctx.strokeStyle = rgba(K.blekit, 0.57 * (1 - f) * swieci);
      ctx.lineWidth = p.s * 0.6;
      ctx.beginPath(); ctx.moveTo(x * d, y * d);
      ctx.lineTo(x * (d + 0.037), y * (d + 0.037)); ctx.stroke();
    }
    const blysk = przejscie(t, 1, 1.65) * przejscie(t, 3.5, 1.65);
    blask(0, 0, 0.64 + 0.44 * blysk, K.niebieski, 0.26 + 0.58 * blysk);
    gwiazda(0, 0, 0.023 + 0.014 * swieci, K.niebieski, 0.42 + 0.58 * swieci, 13 * swieci);
    ctx.restore();
    etykieta(R, 0, -0.93, "synteza: wodór → hel", { duza: true, a: fazy(t, 2.4, 3.4) });
    etykieta(R, 0.68, 0.83, "wiatr i światło gwiazdy",
      { od: [0.24 * r, 0.31 * r], a: fazy(t, 3.9, 4.9), kolor: K.blekit });
    etykieta(R, -1.08, -0.59, "bańka – jak Gum 31",
      { od: [-0.8 * r, -0.31 * r], a: fazy(t, 5.4, 6.4), kolor: K.cyjan });
  }

  // Drobniejsze gwiazdy gromady mają stałe położenia. Migoczą tylko najjaśniejsze.
  function poleGromady(punkty, n) {
    const c = bufor(n, Math.round(n * 0.7));
    c.translate(n / 2, c.canvas.height / 2); c.scale(n / 2.2, n / 2.2);
    for (const p of punkty) {
      const d = p.f ** 0.65;
      const x = cos(p.a) * d, y = sin(p.a) * d * 0.63;
      if (Math.hypot(x - 0.57, y - 0.27) < 0.1 || Math.hypot(x + 0.51, y + 0.15) < 0.11) continue;
      const kolor = p.z < 0 ? K.pomarancz : p.z < 0.5 ? K.zolty : K.blekit;
      const r = 0.003 + 0.009 * (p.v - 0.7);
      gwiazda(x, y, r, kolor, 0.84, 0, c);
    }
    return c.canvas;
  }
  function gromada(R, t) {
    const duze = [[-0.51, -0.15], [0.1, 0.09], [-0.15, 0.31], [0.48, -0.18], [0.02, -0.32], [-0.24, 0.014]];
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    obraz(scena.gaz, 0, 0, 1.58, 1.04, 0.54 + 0.06 * sin(t * 0.3));
    blask(0, 0, 1.01, K.niebieski, 0.23, 0.67);
    obraz(scena.pole, 0, 0, 1.1, 0.77);
    duze.forEach(([x, y], i) => {
      const r = 0.027 - 0.002 * i;
      gwiazda(x, y, r, K.niebieski, 0.93 + 0.07 * sin(1.3 * t + i), 14);
    });
    gwiazda(0.57, 0.27, 0.012, K.pomarancz, 1, 8);
    ctx.restore();
    etykieta(R, 0, -0.92, "rodzeństwo z jednego obłoku", { duza: true });
    etykieta(R, -0.8, -0.62, "masywna: niebieska, gorąca",
      { od: [-0.55, -0.2], a: fazy(t, 1, 2), kolor: K.blekit });
    etykieta(R, 0.71, 0.76, "mała: pomarańczowa, chłodniejsza",
      { od: [0.6, 0.31], a: fazy(t, 2.5, 3.5), kolor: K.zolty });
  }

  function pasek(x, w, f, kolor) {
    ctx.save(); ctx.translate(x - w / 2, 0.45);
    ctx.lineWidth = 0.044; ctx.lineCap = "round";
    ctx.strokeStyle = rgba(K.jasnyFiolet, 0.23);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.stroke();
    if (f > 0) {
      const g = ctx.createLinearGradient(0, 0, w * f, 0);
      g.addColorStop(0, rgba(kolor, 0.6)); g.addColorStop(1, rgba(kolor, 1));
      ctx.strokeStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * f, 0); ctx.stroke();
      blask(w * f, 0, 0.09, kolor, 0.62);
      kolo(w * f, 0, 0.016, K.biel);
    }
    ctx.restore();
  }

  function masa(R, t) {
    const tc = t % 17, T = Math.min(12, tc * 1.6);
    const pal = jednostka(1 - T / 10), puch = przejscie(T, 8, 10);
    const dx = Math.min(0.84, R.w / (4 * R.s)), maks = R.w / 2 - 20;
    tarcza(-dx, 0, 0.103, K.zolty, t);
    if (T < 10) tarcza(dx, 0, 0.191 + 0.087 * puch, K.niebieski, t, puch);
    else {
      const k = tc - 10 / 1.6, r = 0.21 + 0.215 * (1 - exp(-k * 1.7));
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      obraz(scena.wybuch, dx, 0, r, r, 1 - 0.5 * przejscie(k, 2, 9));
      blask(dx, 0, 0.68, K.biel, exp(-k * 2.5));
      gwiazda(dx, 0, 0.019, K.cyjan, 1, 8);
      ctx.restore();
    }
    pasek(-dx, 1.18 * dx, 1 - T / 10000, K.zolty);
    pasek(dx, 1.18 * dx, pal, K.cyjan);
    etykieta(R, 0, -0.91, "czas: " + T.toFixed(1).replace(".", ",") + " mln lat", { duza: true });
    etykieta(R, -dx, -0.51, "jak Słońce", { pod: "paliwa na ok. 10 mld lat", kolor: K.zolty, maks });
    etykieta(R, dx, -0.51, "20 × masa Słońca", { pod: "paliwa na ok. 10 mln lat", kolor: K.cyjan, maks });
    etykieta(R, -dx, 0.72, "zużyte paliwo: " + (T / 100).toFixed(2).replace(".", ",") + " %", { maks });
    etykieta(R, dx, 0.72, T < 10 ? "zużyte paliwo: " + Math.round((1 - pal) * 100) + " %" : "koniec po ok. 10 mln lat",
      { kolor: T < 10 ? K.tekst : K.cyjan, maks });
  }

  function slonce(R, t) {
    const tc = t % 16, rosnie = przejscie(tc, 3.5, 8);
    const r = 0.095 + 0.4 * rosnie, odrzut = fazy(tc, 8.2, 14), zanik = przejscie(tc, 14.5, 16);
    ctx.save(); ctx.translate(0, 0.07);
    if (tc < 8.2) {
      const orbity = [0.22, 0.36, 0.53];
      for (let i = 0; i < orbity.length; i++) {
        const d = orbity[i], a = t * [0.96, 0.66, 0.48][i] + 2 * i;
        if (d < r) continue;
        ctx.strokeStyle = rgba(K.jasnyFiolet, 0.43); ctx.lineWidth = 1 / R.s;
        ctx.beginPath(); ctx.arc(0, 0, d, 0, TAU); ctx.stroke();
        const x = d * cos(a), y = d * sin(a);
        kolo(x, y, 0.012 + i * 0.003, [K.tekst, K.zolty, K.niebieski][i]);
        kolo(x - 0.006 * cos(a), y - 0.006 * sin(a), 0.007, K.biel);
      }
      tarcza(0, 0, r, K.zolty, t, rosnie);
    } else {
      const rozszerzenie = 0.59 + 0.56 * odrzut;
      const jadro = przejscie(tc, 8.2, 9.1);
      if (jadro < 1) tarcza(0, 0, r * (1 - 0.96 * jadro), K.zolty, t, 1 - jadro);
      ctx.save(); ctx.rotate(-0.31); ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha *= przejscie(tc, 8.2, 9.05);
      obraz(scena.gaz, 0, 0, rozszerzenie, 0.79 * rozszerzenie, 1 - zanik);
      blask(0, 0, rozszerzenie * 0.58, K.cyjan, 0.3 * (1 - zanik), rozszerzenie * 0.45);
      ctx.restore();
      gwiazda(0, 0, 0.018, K.blekit, jadro, 12);
    }
    ctx.restore();
    const tytul = tc < 3.5 ? "Słońce dziś" : tc < 8.2 ? "czerwony olbrzym" : "mgławica planetarna";
    const pod = tc < 3.5 ? "za ok. 5 mld lat…" : tc < 8.2 ? "ok. 200 × większy niż dziś (rysunek nie w skali)" : "odrzucone zewnętrzne warstwy";
    etykieta(R, 0, -0.87, tytul, { duza: true, pod });
    etykieta(R, 0.85, 0.78, "biały karzeł",
      { pod: "wielkości Ziemi", od: [0.053, 0.11], a: fazy(tc, 9, 10) * (1 - zanik), kolor: K.blekit });
  }

  function pulsar(t, a) {
    ctx.save(); ctx.globalAlpha *= a;
    ctx.rotate(t * 2.4);
    for (let i = 0; i < 2; i++) {
      const g = ctx.createLinearGradient(0, 0, 0.94, 0);
      g.addColorStop(0, rgba(K.blekit, 0.95));
      g.addColorStop(0.42, rgba(K.cyjan, 0.55));
      g.addColorStop(1, rgba(K.cyjan, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.lineTo(0.94, -0.07); ctx.lineTo(0.94, 0.07); ctx.fill();
      blask(0.32, 0, 0.6, K.cyjan, 0.72, 0.022);
      ctx.rotate(PI);
    }
    gwiazda(0, 0, 0.021, K.blekit);
    ctx.restore();
  }

  function supernowa(R, t) {
    const tc = t % 18, puch = przejscie(tc, 3, 7), wyb = tc - 7.35;
    ctx.save(); ctx.translate(0, 0.045);
    if (wyb < 0) {
      tarcza(0, 0, 0.21 + 0.29 * puch, K.niebieski, t, puch);
      // Zapada się jądro, zewnętrzne warstwy pozostają do wybuchu.
      if (tc > 7) {
        const zap = przejscie(tc, 7, 7.35);
        ctx.globalCompositeOperation = "lighter";
        blask(0, 0, 0.38 - 0.33 * zap, K.zolty, zap);
      }
    } else {
      const r = 0.53 + 0.65 * (1 - exp(-wyb * 0.42));
      ctx.globalCompositeOperation = "lighter";
      const sila = 1 - 0.52 * przejscie(wyb, 4, 10);
      obraz(scena.wybuch, 0, 0, r, 0.78 * r, sila);
      for (const p of scena.punkty) {
        const d = (0.18 + p.f * 0.75) * r;
        const x = cos(p.a), y = sin(p.a) * 0.78;
        ctx.strokeStyle = rgba(p.k, sila * (0.5 + 0.28 * p.z)); ctx.lineWidth = p.s;
        ctx.beginPath(); ctx.moveTo(x * d, y * d);
        ctx.lineTo(x * (d + p.f * 0.048), y * (d + p.f * 0.048)); ctx.stroke();
      }
      blask(0, 0, 1.33, K.pomarancz, exp(-wyb * 1.7));
      blask(0, 0, 0.83, K.biel, exp(-wyb * 2));
      gwiazda(0, 0, 0.09, K.biel, exp(-wyb * 2.3), 13);
      if (wyb > 1.4) pulsar(t, fazy(wyb, 1.4, 2.4));
      // Osobne sektory dla symboli, z miejscem na obydwa podpisy.
      for (let i = 0; i < PIERWIASTKI.length; i++) {
        const [txt, kolor] = PIERWIASTKI[i];
        const a = i * TAU / PIERWIASTKI.length + 0.21;
        const d = 0.31 + 0.6 * (1 - exp(-wyb * 0.48));
        etykieta(R, d * cos(a), d * sin(a) * 0.59, txt,
          { kolor, a: przejscie(wyb, 0.6, 1.3) * przejscie(wyb, 7, 5) });
      }
    }
    ctx.restore();
    const tytul = tc < 3 ? "masywna gwiazda" : wyb < 0 ? "czerwony nadolbrzym" : wyb < 2.4 ? "supernowa!" : "gwiazda neutronowa";
    const pod = tc < 3 ? "co najmniej 8 razy cięższa od Słońca" : wyb < 0 ? "puchnie, gdy kończy się paliwo" : wyb < 2.4 ? "wybuch jaśniejszy niż miliardy Słońc" : "ok. 20 km średnicy – wiruje jak latarnia morska";
    etykieta(R, 0, -0.87, tytul, { duza: true, pod });
    etykieta(R, 0, 0.91, "rozlatują się nowe pierwiastki", { a: fazy(wyb, 1, 2) * fazy(wyb, 8, 5) });
  }

  const WEZLY = ["obłok", "protogwiazda", "gwiazda", "olbrzym", "mgławica / supernowa", "gaz z nowymi pierwiastkami"];
  function miniatura(i, t) {
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    if (i === 0) {
      blask(0, 0, 0.29, K.fiolet, 0.62, 0.2);
      ctx.globalCompositeOperation = "source-over";
      obraz(scena.gaz, 0, 0, 0.26, 0.165);
    } else if (i === 1) {
      ctx.rotate(-0.21);
      obraz(scena.dysk, 0, 0, 0.23, 0.056);
      blask(0, 0, 0.016, K.cyjan, 0.99, 0.19);
      gwiazda(0, 0, 0.02, K.zolty);
    } else if (i === 2) {
      tarcza(0, 0, 0.067, K.zolty, t);
    } else if (i === 3) {
      tarcza(0, 0, 0.109, K.zolty, t, 1);
    } else if (i === 4) {
      obraz(scena.wybuch, 0, 0, 0.205);
      gwiazda(0, 0, 0.009, K.blekit);
    } else {
      blask(0, 0, 0.21, K.fiolet, 0.62);
      for (const p of scena.punkty) {
        const a = p.a + 0.08 * t, d = sqrt(p.f) * 0.14;
        kolo(d * cos(a), d * sin(a) * 0.8, p.s * 1.35, p.k, 0.89);
      }
    }
    ctx.restore();
  }

  function obieg(R, t) {
    const rx = Math.min(1.06, R.w * 0.35 / R.s), ry = 0.68;
    const poz = f => [rx * sin(f * TAU), -ry * cos(f * TAU)];
    ctx.lineWidth = 1.25 / R.s; ctx.strokeStyle = rgba(K.jasnyFiolet, 0.5);
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (const p of scena.punkty) {
      const a = (p.f + p.v * t * 0.053) * TAU;
      kolo((rx + p.z * 0.026) * sin(a), -(ry + p.z * 0.026) * cos(a), p.s, p.k, 0.78);
    }
    for (let i = 0; i < 6; i++) {
      const f = (i + 0.5) / 6, a = TAU * f, [x, y] = poz(f);
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(ry * sin(a), rx * cos(a)));
      ctx.lineWidth = 0.014; ctx.strokeStyle = rgba(K.cyjan, 1);
      ctx.beginPath(); ctx.moveTo(-0.018, -0.029); ctx.lineTo(0.017, 0); ctx.lineTo(-0.018, 0.029); ctx.stroke();
      ctx.restore();
    }
    const [px, py] = poz(t / 14);
    gwiazda(px, py, 0.015, K.cyjan);
    ctx.restore();
    for (let i = 0; i < 6; i++) {
      const [x, y] = poz(i / 6);
      ctx.save(); ctx.translate(x, y);
      blask(0, 0, 0.31, niebieskieTlo, 1);
      miniatura(i, t);
      ctx.restore();
      const bok = i % 3 !== 0;
      etykieta(R, bok ? Math.sign(x) * 1.17 : 0, Math.sign(y) * (bok ? 0.68 : 0.95), WEZLY[i],
        { maks: bok ? R.w * 0.32 : R.w });
    }
    etykieta(R, 0, 0, "pierwiastki z gwiazd",
      { duza: true, pod: "→ nowe gwiazdy, planety i ludzie", podKolor: K.cyjan, maks: (rx - 0.27) * R.s * 2 });
  }

  /* ---------- przygotowanie i pętla ---------- */
  const ETAPY = [zimnyOblok, protogwiazda, zaplon, gromada, masa, slonce, supernowa, obieg];
  function przygotuj(n) {
    const los = generator(703 + n), telefon = W <= 820;
    const roz = telefon ? 288 : 448;
    const ile = [9, 300, 112, 115, 0, 0, 240, 64][n];
    const liczba = telefon && ile > 64 ? Math.ceil(ile * 0.6) : ile;
    const punkty = Array.from({ length: liczba }, (_, i) => ({
      f: los(), a: los(0, TAU), x: los(-0.54, 0.54), z: los(-1, 1),
      v: los(0.7, 1.3), s: los(0.003, 0.008), k: PIERWIASTKI[i % PIERWIASTKI.length][1]
    }));
    const warstwy = { punkty };
    if (n === 0 || n === 3) warstwy.gaz = oblok(roz, n === 0);
    if (n === 1) warstwy.dysk = dysk(roz);
    if (n === 3) warstwy.pole = poleGromady(punkty, telefon ? 520 : 880);
    if (n === 2 || n === 5) warstwy.gaz = powloka(roz, n === 5);
    if (n >= 4) warstwy.powierzchnia = granulacja(n === 7 ? 96 : roz / 2);
    if (n === 4 || n === 6 || n === 7) warstwy.wybuch = szczatki(n === 6 ? roz : 192);
    if (n === 7) { warstwy.gaz = oblok(144, true); warstwy.dysk = dysk(128); }
    return warstwy;
  }

  const mobilny = window.matchMedia("(max-width: 820px), (max-aspect-ratio: 4/5)");
  function obszar() {
    const gora = document.querySelector(".gora").getBoundingClientRect().bottom;
    const dol = document.querySelector(".dol").getBoundingClientRect().top;
    const pas = document.getElementById("cykl-pasek").getBoundingClientRect();
    const panel = document.getElementById("panel").getBoundingClientRect();
    const uchwyt = document.getElementById("b-zwin").getBoundingClientRect();
    const mobile = mobilny.matches;
    // Rzeczywiste granice uwzględniają też częściowo zwinięty panel na telefonie.
    const y = mobile ? Math.max(gora, pas.bottom) + 4 : gora;
    const w = mobile ? W : Math.min(W, panel.left);
    const koniec = mobile ? Math.min(dol, panel.top, uchwyt.top) : (pas.height ? pas.top - 8 : dol);
    const h = Math.max(1, koniec - y);
    return { cx: w / 2, cy: y + h / 2, s: Math.min(w, h) * 0.46, w, h, y };
  }
  function rozmiar() {
    W = window.innerWidth; H = window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1, sqrt(3200000 / (W * H)));
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
    niebo = zbudujNiebo(); poprzedniObszar = null;
  }
  function rysujRaz() {
    const R = obszar(), t = ruch.matches ? STOP_KLATKA[etap] : czas;
    if (R.w < 1 || R.h < 2) return;
    ctx.save();
    // Przy stałym układzie nie odświeżamy pikseli pod panelem i nawigacją.
    const p = poprzedniObszar;
    const tenSam = p && p.w === R.w && p.y === R.y && p.h === R.h;
    ctx.beginPath(); ctx.rect(0, R.y, R.w, R.h);
    if (tenSam) ctx.clip();
    ctx.drawImage(niebo, 0, 0, W, H);
    if (!tenSam) ctx.clip();
    poprzedniObszar = R;
    ctx.translate(R.cx, R.cy); ctx.scale(R.s, R.s);
    if (!ruch.matches) ctx.globalAlpha = przejscie(t, 0, 0.5);
    ETAPY[etap](R, t);
    ctx.restore();
  }
  function klatka(now) {
    raf = 0;
    if (etap < 0 || document.hidden || ruch.matches) return;
    if (ostatni) czas += Math.min(0.1, (now - ostatni) / 1000);
    ostatni = now;
    rysujRaz();
    raf = requestAnimationFrame(klatka);
  }
  function pauza() {
    if (raf) cancelAnimationFrame(raf);
    raf = ostatni = 0;
  }
  function odswiez() {
    pauza();
    if (etap < 0 || document.hidden) return;
    if (ruch.matches) rysujRaz();
    else raf = requestAnimationFrame(klatka);
  }
  function start(n) {
    n = clamp(n | 0, 0, ETAPY.length - 1);
    if (!niebo || W !== window.innerWidth || H !== window.innerHeight) rozmiar();
    if (n !== etap) {
      etap = n; czas = 0;
      scena = przygotuj(n);
    }
    odswiez();
  }
  function stop() {
    pauza(); etap = -1; scena = niebo = null;
  }
  window.addEventListener("resize", () => {
    if (etap < 0) return;
    rozmiar(); odswiez();
  });
  document.addEventListener("visibilitychange", odswiez);
  ruch.addEventListener("change", odswiez);
  // W trybie statycznym pętla nie pracuje, a zwinięcie panelu nie wywołuje resize.
  function zmianaPanelu() {
    if (etap < 0 || !ruch.matches || document.hidden) return;
    const R = obszar(), p = poprzedniObszar;
    if (!p || R.w !== p.w || R.h !== p.h || R.y !== p.y) rysujRaz();
  }
  new MutationObserver(zmianaPanelu).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  document.getElementById("panel").addEventListener("transitionend", zmianaPanelu);
  document.getElementById("cykl-pasek").addEventListener("transitionend", zmianaPanelu);
  window.ZYCIE = { start, stop };
})();
