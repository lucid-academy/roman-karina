/* Scena „Trzy teleskopy”: zapętlone animacje NASA, Roman do obracania (120 klatek z animacji 360°)
   i schemat „Gdzie są teraz”. Wszystko mieści się w wolnej części ekranu obok panelu z tekstem.
   TELESKOPY.pokaz(krok) – krok.widok: "wideo" (krok.wideo: hubble | webb | roman), "obrot", "gdzie", "skala";
   TELESKOPY.schowaj(). */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const kont = $("#teleskopy"), kadr = $("#tk-kadr"), plotno = $("#tk-plotno"), ctx = plotno.getContext("2d");
  const filmy = [$("#tk-w1"), $("#tk-w2")], podpis = $("#tk-podpis"), wskazowka = $("#tk-wskazowka");
  const malyRuch = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TAU = Math.PI * 2;
  let aktywny = false, widok = "", przod = 0, raf = 0, ostatni = 0, czas = 0, R = null, dpr = 1;

  /* ---------- wolna część ekranu (bez nagłówka, stopki, panelu i paska etapów) ---------- */
  function obszar() {
    const mobile = window.matchMedia("(max-width: 820px), (max-aspect-ratio: 4/5)").matches;
    const schowany = document.body.classList.contains("panel-schowany");
    const gora = $(".gora").getBoundingClientRect().bottom, dol = $(".dol").getBoundingClientRect().top;
    const pas = $("#cykl-pasek").getBoundingClientRect(), p = $("#panel").getBoundingClientRect();
    const Wo = window.innerWidth;
    let y, w, h;
    if (mobile) { y = Math.max(gora, pas.bottom) + 4; w = Wo; h = (schowany ? dol : p.top) - y; }
    else { y = gora; w = schowany ? Wo : p.left; h = (pas.height ? pas.top - 8 : dol) - y; }
    return { x: 0, y, w: Math.max(160, w), h: Math.max(140, h) };
  }
  function uloz() {
    if (!aktywny) return;
    R = obszar();
    Object.assign(kadr.style, { left: R.x + "px", top: R.y + "px", width: R.w + "px", height: R.h + "px" });
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const sw = Math.round(R.w * dpr), sh = Math.round(R.h * dpr);
    if (plotno.width !== sw || plotno.height !== sh) { plotno.width = sw; plotno.height = sh; }
    if (malyRuch || !raf) rysuj();
  }

  /* ---------- wideo: dwa odtwarzacze, płynne przejście między filmami ---------- */
  function film(nazwa) {
    const src = "media/" + nazwa + ".mp4", f = filmy[przod];
    if (f.dataset.src === src && f.classList.contains("widoczny")) { if (!malyRuch) f.play().catch(() => {}); return; }
    const nowy = filmy[1 - przod], stary = f;
    nowy.poster = "media/" + nazwa + ".jpg";
    if (nowy.dataset.src !== src) { nowy.src = src; nowy.dataset.src = src; nowy.load(); }
    else nowy.currentTime = 0;
    if (!malyRuch) nowy.play().catch(() => {});
    nowy.classList.add("widoczny"); stary.classList.remove("widoczny");
    setTimeout(() => { if (!stary.classList.contains("widoczny")) stary.pause(); }, 1300);
    przod = 1 - przod;
  }
  function bezFilmu() { filmy.forEach((f) => { f.classList.remove("widoczny"); setTimeout(() => { if (!f.classList.contains("widoczny")) f.pause(); }, 1300); }); }

  /* ---------- Roman do obracania ---------- */
  const OB = { n: 120, klatki: [], kat: 0, v: 0, ciagnie: false, x: 0, t: 0, ruszany: false, bezczynny: 0 };
  function wczytajObrot() {
    if (OB.klatki.length) return;
    for (let i = 0; i < OB.n; i++) { const im = new Image(); im.decoding = "async"; im.src = `media/roman360/${String(i).padStart(3, "0")}.webp`; OB.klatki.push(im); }
  }
  function klatka(i) {
    // gdy brakuje klatki, pokaż najbliższą wczytaną
    for (let d = 0; d < OB.n; d++) {
      for (const k of [i + d, i - d]) { const im = OB.klatki[((k % OB.n) + OB.n) % OB.n]; if (im && im.complete && im.naturalWidth) return im; }
    }
    return null;
  }
  function rysujObrot(dt) {
    if (!OB.ciagnie) {
      if (Math.abs(OB.v) > 0.4) { OB.kat += OB.v * dt; OB.v *= Math.pow(0.08, dt); }
      else { OB.v = 0; OB.bezczynny += dt; if (OB.bezczynny > 2.5 && !malyRuch) OB.kat += dt * OB.n / 24; }
    }
    const im = klatka(Math.round(OB.kat));
    const w = plotno.width, h = plotno.height;
    ctx.clearRect(0, 0, w, h);
    if (!im) return;
    const s = Math.min(w * 0.96 / im.naturalWidth, h * 0.9 / im.naturalHeight, 1.6 * dpr);
    const dw = im.naturalWidth * s, dh = im.naturalHeight * s;
    ctx.drawImage(im, (w - dw) / 2, (h - dh) / 2 + h * 0.02, dw, dh);
  }
  plotno.addEventListener("pointerdown", (e) => {
    if (widok !== "obrot") return;
    OB.ciagnie = true; OB.x = e.clientX; OB.t = performance.now(); OB.v = 0; OB.bezczynny = 0;
    plotno.setPointerCapture(e.pointerId);
    if (!OB.ruszany) { OB.ruszany = true; wskazowka.classList.add("schowana"); }
  });
  plotno.addEventListener("pointermove", (e) => {
    if (!OB.ciagnie) return;
    const teraz = performance.now(), dx = e.clientX - OB.x, krok = -dx / Math.max(3, R.w / 140);   // przeciągnięcie przez ekran ≈ obrót
    OB.kat += krok;
    const dt = Math.max(0.008, (teraz - OB.t) / 1000);
    OB.v = OB.v * 0.6 + (krok / dt) * 0.4;
    OB.x = e.clientX; OB.t = teraz;
    if (malyRuch) rysuj();
  });
  const pusc = () => { OB.ciagnie = false; OB.bezczynny = 0; if (performance.now() - OB.t > 80) OB.v = 0; };
  plotno.addEventListener("pointerup", pusc);
  plotno.addEventListener("pointercancel", pusc);

  /* ---------- schemat „Gdzie są teraz” ---------- */
  const GW = Array.from({ length: 260 }, () => [Math.random(), Math.random(), Math.random() * 0.9 + 0.2, Math.random()]);
  const fsBazowy = () => Math.round(Math.max(11, Math.min(17, Math.min(R.w, R.h * 1.5) / 62)) * dpr);
  function napis(txt, x, y, o = {}) {
    const fs = Math.round(fsBazowy() * (o.duzy ? 1.25 : 1));
    const fontGl = `${o.duzy ? "800" : "600"} ${fs}px ${o.duzy ? '"Bricolage Grotesque", "Archivo", system-ui, sans-serif' : '"JetBrains Mono", ui-monospace, monospace'}`;
    const fontPod = `400 ${Math.round(fs * 0.82)}px "JetBrains Mono", ui-monospace, monospace`;
    const align = o.align || "center";
    ctx.font = fontGl; const wGl = ctx.measureText(txt).width;
    let wPod = 0;
    if (o.pod) { ctx.font = fontPod; wPod = ctx.measureText(o.pod).width; }
    // etykieta zawsze w całości na płótnie
    const szer = Math.max(wGl, wPod), m = 6 * dpr;
    if (align === "center") x = Math.min(Math.max(x, szer / 2 + m), plotno.width - szer / 2 - m);
    else if (align === "left") x = Math.min(x, plotno.width - szer - m);
    else x = Math.max(x, szer + m);
    const yGl = o.nad && o.pod ? y - fs * 1.2 : y, yPod = o.nad ? y : y + fs * 1.25;
    if (o.tlo) {
      const x0 = align === "center" ? x - szer / 2 : align === "left" ? x : x - szer;
      const g = yGl - fs * 0.72, d = o.pod ? yPod + fs * 0.6 : yGl + fs * 0.68;
      ctx.fillStyle = "rgba(8,5,22,.66)"; ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x0 - 7 * dpr, g - 3 * dpr, szer + 14 * dpr, d - g + 6 * dpr, 7 * dpr);
      else ctx.rect(x0 - 7 * dpr, g - 3 * dpr, szer + 14 * dpr, d - g + 6 * dpr);
      ctx.fill();
    }
    ctx.font = fontGl; ctx.textAlign = align; ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0,0,0,.95)"; ctx.shadowBlur = 6 * dpr;
    ctx.fillStyle = o.kolor || "#F4F0FF"; ctx.fillText(txt, x, yGl);
    if (o.pod) { ctx.font = fontPod; ctx.fillStyle = "#C9A6FF"; ctx.fillText(o.pod, x, yPod); }
    ctx.shadowBlur = 0;
    return fs;
  }
  function kropka(x, y, r, kolor, blask) {
    if (blask) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * blask);
      g.addColorStop(0, kolor.replace("1)", ".55)")); g.addColorStop(1, kolor.replace("1)", "0)"));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * blask, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = kolor; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  function rysujGdzie(t) {
    const w = plotno.width, h = plotno.height;
    ctx.clearRect(0, 0, w, h);
    for (const [x, y, r, a] of GW) { ctx.globalAlpha = 0.25 + 0.5 * a; ctx.fillStyle = "#fff"; ctx.fillRect(x * w, y * h, r * dpr, r * dpr); }
    ctx.globalAlpha = 1;
    const waski = w < h * 1.1;
    // Słońce za lewą krawędzią
    const sy = h * 0.5, sg = ctx.createRadialGradient(-w * 0.05, sy, 0, -w * 0.05, sy, w * 0.22);
    sg.addColorStop(0, "rgba(255,214,140,.55)"); sg.addColorStop(1, "rgba(255,170,80,0)");
    ctx.fillStyle = sg; ctx.fillRect(0, 0, w * 0.3, h);
    napis(waski ? "← Słońce" : "← do Słońca 150 mln km", w * 0.02, h * 0.07, { align: "left", kolor: "#FFD9A0" });
    // Ziemia, Księżyc, L2 (odległości w skali)
    const ex = w * (waski ? 0.2 : 0.17), ey = h * 0.5, D = w * (waski ? 0.62 : 0.6), lx = ex + D;
    const km = D / 1.5e6;                                        // pikseli na kilometr
    const rK = 384400 * km;
    ctx.setLineDash([3 * dpr, 5 * dpr]); ctx.lineWidth = 1 * dpr; ctx.strokeStyle = "rgba(201,166,255,.5)";
    ctx.beginPath(); ctx.arc(ex, ey, rK, 0, TAU); ctx.stroke();
    const aK = (t / 27.3) * TAU;
    kropka(ex + Math.cos(aK) * rK, ey + Math.sin(aK) * rK, 2.6 * dpr, "rgba(220,220,230,1)", 3);
    // odcinek Ziemia–L2
    ctx.setLineDash([]); ctx.strokeStyle = "rgba(244,240,255,.35)";
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(lx, ey); ctx.stroke();
    // orbity wokół L2 (rozmiary przybliżone)
    const orb = [
      { n: "Webb", rx: 250000, ry: 800000, okres: 182, faza: 0.15, kolor: "rgba(255,205,96,1)" },
      { n: "Roman", rx: 190000, ry: 560000, okres: 176, faza: 0.62, kolor: "rgba(61,227,240,1)" }
    ];
    for (const o of orb) {
      const rx = o.rx * km, ry = Math.min(o.ry * km, h * 0.44);
      ctx.setLineDash([5 * dpr, 6 * dpr]); ctx.strokeStyle = o.kolor.replace("1)", ".55)"); ctx.lineWidth = 1.3 * dpr;
      ctx.beginPath(); ctx.ellipse(lx, ey, rx, ry, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      const a = (t / o.okres + o.faza) * TAU, px = lx + Math.cos(a) * rx, py = ey + Math.sin(a) * ry;
      kropka(px, py, 4 * dpr, o.kolor, 4);
      napis(o.n, px + (Math.cos(a) >= 0 ? 12 : -12) * dpr, py, { align: Math.cos(a) >= 0 ? "left" : "right", kolor: o.kolor.replace("1)", ".95)") });
    }
    ctx.strokeStyle = "rgba(244,240,255,.85)"; ctx.lineWidth = 1.4 * dpr;
    const m = 6 * dpr; ctx.beginPath(); ctx.moveTo(lx - m, ey); ctx.lineTo(lx + m, ey); ctx.moveTo(lx, ey - m); ctx.lineTo(lx, ey + m); ctx.stroke();
    napis("L2", lx + 10 * dpr, ey + 14 * dpr, { align: "left", kolor: "#C9A6FF" });
    kropka(ex, ey, Math.max(5 * dpr, w * 0.008), "rgba(90,160,255,1)", 3.2);
    const fs = fsBazowy();
    napis("Ziemia", ex, ey + 22 * dpr);
    napis("1,5 mln km", (ex + rK + lx - 250000 * km) / 2, ey - 16 * dpr, { kolor: "#F4F0FF", duzy: true });
    napis(waski ? "Księżyc" : "orbita Księżyca", ex, ey - rK - 10 * dpr - fs * 1.3, { kolor: "#C9A6FF", pod: waski ? "" : "384 tys. km" });
    // lupa: Hubble tuż nad Ziemią
    const lr = Math.min(w, h) * 0.12, lxx = lr + 16 * dpr, lyy = h - lr - 30 * dpr;
    ctx.strokeStyle = "rgba(244,240,255,.25)"; ctx.lineWidth = 1 * dpr;
    ctx.beginPath(); ctx.moveTo(ex, ey + 8 * dpr); ctx.lineTo(lxx + lr * 0.5, lyy - lr * 0.86); ctx.stroke();
    ctx.fillStyle = "rgba(4,2,12,.88)"; ctx.strokeStyle = "rgba(244,240,255,.6)"; ctx.lineWidth = 1.2 * dpr;
    ctx.beginPath(); ctx.arc(lxx, lyy, lr, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(lxx, lyy, lr - 1, 0, TAU); ctx.clip();
    const zr = lr * 0.55, zy = lyy + lr * 0.12;
    const zg = ctx.createRadialGradient(lxx - zr * 0.3, zy - zr * 0.3, zr * 0.1, lxx, zy, zr);
    zg.addColorStop(0, "#6FA8FF"); zg.addColorStop(1, "#163E8C");
    ctx.fillStyle = zg; ctx.beginPath(); ctx.arc(lxx, zy, zr, 0, TAU); ctx.fill();
    const hr = zr * (6371 + 480) / 6371;
    ctx.strokeStyle = "rgba(168,85,247,.85)"; ctx.setLineDash([2 * dpr, 3 * dpr]);
    ctx.beginPath(); ctx.arc(lxx, zy, hr, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    const aH = (t / 7) * TAU;
    kropka(lxx + Math.cos(aH) * hr, zy + Math.sin(aH) * hr, 3.2 * dpr, "rgba(244,240,255,1)", 3);
    ctx.restore();
    napis("Hubble", lxx + lr + 12 * dpr, lyy - fs * 0.6, { align: "left", kolor: "#F4F0FF", pod: "niecałe 500 km nad Ziemią" });
  }

  /* ---------- Hubble i Roman w liczbach ---------- */
  const liczby = $("#tk-liczby");
  let liczbyGotowe = false;
  function poleSvg() {
    const D = (window.GEOM && window.GEOM.detectors) || [];
    if (!D.length) return "";
    const x0 = Math.min(...D.map((d) => d[0])), x1 = Math.max(...D.map((d) => d[2])), y0 = Math.min(...D.map((d) => d[1])), y1 = Math.max(...D.map((d) => d[3]));
    const acs = 202 / 0.11, odstep = 2200, pad = 700;          // kamera ACS Hubble'a: 202″ × 202″
    const hx = x1 + odstep, hy = y1 - acs;
    let s = `<svg class="lc-pole" viewBox="${x0 - pad} ${y0 - pad} ${x1 - x0 + odstep + acs + 2 * pad} ${y1 - y0 + 2 * pad}" aria-hidden="true">`;
    D.forEach((d, i) => { s += `<rect class="lc-det" style="--i:${i}" x="${d[0]}" y="${d[1]}" width="${d[2] - d[0]}" height="${d[3] - d[1]}" rx="120"/>`; });
    s += `<rect class="lc-hst" x="${hx}" y="${hy}" width="${acs}" height="${acs}" rx="60"/>`;
    return s + "</svg>";
  }
  const kropki = (n, klasa) => Array.from({ length: n }, (_, i) => `<i class="${klasa}" style="--i:${i}"></i>`).join("");
  function zbudujLiczby() {
    if (liczbyGotowe) return;
    liczbyGotowe = true;
    liczby.innerHTML = `
      <div class="lc-legenda"><span class="lc-h">Hubble · 1990</span><span class="lc-vs">kontra</span><span class="lc-r">Roman · 2026</span></div>
      <div class="lc-siatka">
        <section class="lc-karta" style="--k:0">
          <h4>Pole widzenia jednego zdjęcia</h4>
          <div class="lc-wizual">${poleSvg()}</div>
          <p class="lc-duza"><b class="lc-r" data-do="100">0</b><span>×</span> większe</p>
          <p class="lc-opis">18 detektorów Romana i kwadrat najszerszej kamery Hubble'a (ACS), w tej samej skali</p>
        </section>
        <section class="lc-karta" style="--k:1">
          <h4>Piksele w jednym zdjęciu</h4>
          <div class="lc-wizual lc-dwie">
            <div><div class="lc-kropki lc-kropki-h">${kropki(17, "kh")}</div><small class="lc-h">ok. 17 mln</small></div>
            <div><div class="lc-kropki lc-kropki-r">${kropki(300, "kr")}</div><small class="lc-r">ok. 300 mln</small></div>
          </div>
          <p class="lc-opis">jedna kropka = milion pikseli</p>
        </section>
        <section class="lc-karta" style="--k:2">
          <h4>Dane wysyłane na Ziemię w ciągu doby</h4>
          <div class="lc-wizual"><div class="lc-dni">${kropki(467, "kd")}</div></div>
          <p class="lc-duza"><b class="lc-r" data-do="470">0</b><span> dni</span></p>
          <p class="lc-opis">tyle dni pracy Hubble'a (ok. 3 GB na dobę) mieści się w jednej dobie Romana (ok. 1,4 TB). Jeden kwadracik = jedna doba Hubble'a</p>
        </section>
        <section class="lc-karta" style="--k:3">
          <h4>Przegląd nieba</h4>
          <div class="lc-wizual lc-wyscig">
            <div class="lc-tor"><span class="lc-h">Hubble</span><div class="lc-belka"><i class="lc-pas-h"></i></div></div>
            <div class="lc-tor"><span class="lc-r">Roman</span><div class="lc-belka"><i class="lc-pas-r"></i></div></div>
          </div>
          <p class="lc-duza"><span>do </span><b class="lc-r" data-do="1000">0</b><span>×</span> szybciej</p>
          <p class="lc-opis">przegląd, który Hubble'owi zająłby prawie 3 lata, Roman może zrobić nawet w jeden dzień</p>
        </section>
        <section class="lc-karta" style="--k:4">
          <h4>Główne lustro: ta sama średnica 2,4 m</h4>
          <div class="lc-wizual lc-dwie lc-lustra">
            <div><i class="lc-lustro lc-lustro-h"></i><div class="lc-waga"><i class="lc-waga-h"></i></div><small class="lc-h">ok. 830 kg</small></div>
            <div><i class="lc-lustro lc-lustro-r"></i><div class="lc-waga"><i class="lc-waga-r"></i></div><small class="lc-r">186 kg</small></div>
          </div>
          <p class="lc-opis">lustro Romana waży mniej niż jedną czwartą lustra Hubble'a</p>
        </section>
        <section class="lc-karta" style="--k:5">
          <h4>Odległość od Ziemi</h4>
          <div class="lc-wizual lc-droga">
            <i class="lc-ziemia"></i><i class="lc-hubble-kropka"></i><div class="lc-linia"></div><i class="lc-roman-kropka"></i>
            <small class="lc-h lc-et-h">Hubble: niecałe 500 km</small><small class="lc-r lc-et-r">Roman: 1,5 mln km</small>
          </div>
          <p class="lc-duza"><b class="lc-r" data-do="3000">0</b><span>×</span> dalej</p>
          <p class="lc-opis">do Hubble'a pięć razy polecieli astronauci, żeby go naprawić</p>
        </section>
      </div>`;
  }
  function animujLiczby() {
    liczby.classList.remove("animuj"); void liczby.offsetWidth; liczby.classList.add("animuj");
    liczby.querySelectorAll("[data-do]").forEach((el, i) => {
      const cel = Number(el.dataset.do), start = performance.now() + 500 + i * 260, dl = 1600;
      if (malyRuch) { el.textContent = cel.toLocaleString("pl-PL"); return; }
      const krok = (t) => {
        const f = Math.min(1, Math.max(0, (t - start) / dl)), e = 1 - Math.pow(1 - f, 3);
        el.textContent = Math.round(cel * e).toLocaleString("pl-PL");
        if (f < 1 && widok === "liczby") requestAnimationFrame(krok);
      };
      requestAnimationFrame(krok);
    });
  }

  /* ---------- skala makro: mapa nieba i mapa Drogi Mlecznej z Gai, oś czasu światła ---------- */
  const OBRAZY = {};
  function obraz(src) {
    if (!OBRAZY[src]) { const im = new Image(); im.decoding = "async"; im.src = src; im.onload = () => { if (aktywny) rysuj(); }; OBRAZY[src] = im; }
    return OBRAZY[src];
  }
  const RAD = Math.PI / 180;
  // współrzędne równikowe (J2000) → galaktyczne, w stopniach
  function galaktyczne(ra, dec) {
    const a = ra * RAD, d = dec * RAD, x = Math.cos(d) * Math.cos(a), y = Math.cos(d) * Math.sin(a), z = Math.sin(d);
    const gx = -0.0548755604162154 * x - 0.873437090234885 * y - 0.4838350155487132 * z;
    const gy = 0.4941094278755837 * x - 0.4448296299600112 * y + 0.7469822444972189 * z;
    const gz = -0.8676661490190047 * x - 0.1980763734312015 * y + 0.4559837761750669 * z;
    return [(Math.atan2(gy, gx) / RAD + 360) % 360, Math.asin(gz) / RAD];
  }
  // rzut Hammera-Aitoffa mapy Gai: [0–1, 0–1] obrazu, długość galaktyczna rośnie w lewo
  function hammer(l, b) {
    const lam = ((((l + 180) % 360) + 360) % 360 - 180) * RAD, B = b * RAD;
    const z = Math.sqrt(1 + Math.cos(B) * Math.cos(lam / 2));
    const x = 2 * Math.SQRT2 * Math.cos(B) * Math.sin(lam / 2) / z, y = Math.SQRT2 * Math.sin(B) / z;
    return [0.5 - x / (4 * Math.SQRT2), 0.5 - y / (2 * Math.SQRT2)];
  }
  const NIEBO = { src: "media/gaia/niebo.jpg" };
  // zdjęcie Romana na mapie nieba: piksel miniatury (2000 × 1244, cały kadr) → mapa (0–1).
  // Wyliczone ze współrzędnych WCS obrazu (astropy), błąd poniżej 0,05 piksela mapy.
  const ROMAN = { src: "kafle/miniatura.jpg", aff: [1.30236e-06, -3.50007e-06, 1.57329e-06, 2.88894e-06, 0.721214, 0.50219], ramka: [142.11, 12.22, 1718.13, 1214.96] };
  // mapa Galaktyki (3000 × 3000 px): Słońce, środek i Carina; 75 px = 1 kpc (3262 lata świetlne)
  const GALAKTYKA = { src: "media/gaia/galaktyka.jpg", n: 3000, slonce: [1500, 2112], srodek: [1500, 1501], karina: [1666.6, 2059.2], kpc: 75 };
  // siedem pierwszych zdjęć Romana (7 grudnia 2026): współrzędne galaktyczne obiektów (Carina – z WCS zdjęcia)
  const CELE_ROMANA = { orion: [209.01, -19.38], srodek: [359.94, -0.05], lmc: [280.16, -33.38], betacar: [285.98, -14.41], fornax: [240.16, -56.69], abell: [264.63, -51.06] };
  // prawdziwe zdjęcia pokazywane w kółkach (wczytywane z wyprzedzeniem; gdy pliku brak, zostaje sam znacznik)
  const FOTO = { srodek: "media/skala/roman-srodek.jpg", lmc: "media/skala/roman-lmc.jpg", fornax: "media/skala/roman-fornax.jpg", abell: "media/skala/roman-abell.jpg", desi: "media/skala/desi.jpg", planck: "media/skala/planck.jpg" };
  let t0Mapy = null;            // chwila, od której obrazy są wczytane (od niej liczy się animacja)
  // widok mapy (skala i przesunięcie), dociągnięty do krawędzi tak, żeby nie było pustych pasów
  function widokMapy(im, cel, skala) {
    const w = plotno.width, h = plotno.height, iw = im.naturalWidth, ih = im.naturalHeight;
    const s = Math.min(w / iw, h / ih) * 0.96 * skala;
    const dociagnij = (v, okno, rozmiar) => rozmiar <= okno ? (okno - rozmiar) / 2 : Math.min(0, Math.max(okno - rozmiar, v));
    return { s, x: dociagnij(w / 2 - cel[0] * s, w, iw * s), y: dociagnij(h / 2 - cel[1] * s, h, ih * s) };
  }
  // końcowy widok mapy nieba: na szerokim ekranie całe niebo, na węższym – jego prawa połowa
  function koniecNieba(im) {
    const iw = im.naturalWidth, ih = im.naturalHeight;
    const pelny = iw * Math.min(plotno.width / iw, plotno.height / ih) * 0.96 / dpr >= 1000;
    return { pelny, k: widokMapy(im, [0.72 * iw, (pelny ? 0.53 : 0.62) * ih], pelny ? 1 : 1.8) };
  }
  // kamera: punkt mapy C trafia na ekranie w S, skala s, obrót th (radiany)
  function kamera(C, S, s, th) {
    const c = Math.cos(th) * s, n = Math.sin(th) * s;
    return [c, n, -n, c, S[0] - (c * C[0] - n * C[1]), S[1] - (n * C[0] + c * C[1])];
  }
  const przez = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
  const gladko = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const lagodnie = (u) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, u)));
  const gotowy = (im) => im.complete && im.naturalWidth > 0;
  // tło sceny namalowane na płótnie (jak w CSS), żeby tryb „lighten” chował czarne tło zdjęć
  function tloSceny() {
    const w = plotno.width, h = plotno.height, g = ctx.createRadialGradient(w * 0.35, h * 0.45, 0, w * 0.35, h * 0.45, Math.hypot(w * 0.65, h * 0.55));
    g.addColorStop(0, "#0d0922"); g.addColorStop(0.72, "#020107"); g.addColorStop(1, "#020107");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }
  function znacznik(x, y, t, kolor, a = 1) {
    const r = 7 * dpr, puls = malyRuch ? 0.5 : (t * 0.8) % 1;
    ctx.strokeStyle = kolor; ctx.lineWidth = 2 * dpr; ctx.globalAlpha = a * (1 - puls);
    ctx.beginPath(); ctx.arc(x, y, r + puls * 26 * dpr, 0, TAU); ctx.stroke();
    ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
    ctx.fillStyle = kolor; ctx.beginPath(); ctx.arc(x, y, 2.2 * dpr, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // małe kółko: miejsce jednego z pierwszych zdjęć Romana
  function pierscien(x, y, a, kolor = "#3DE3F0") {
    ctx.globalAlpha = a; ctx.strokeStyle = "rgba(0,0,0,.55)"; ctx.lineWidth = 4 * dpr;
    ctx.beginPath(); ctx.arc(x, y, 6 * dpr, 0, TAU); ctx.stroke();
    ctx.strokeStyle = kolor; ctx.lineWidth = 1.8 * dpr; ctx.beginPath(); ctx.arc(x, y, 6 * dpr, 0, TAU); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // prawdziwe zdjęcie w kółku, połączone linią z miejscem obiektu na mapie; kier – kierunek odsunięcia kółka
  // fokus – który punkt zdjęcia (części szerokości i wysokości) trafia w środek kółka
  function wstawka(src, kotwica, kier, opis, pod, a, powieksz = 1.25, fokus = [0.5, 0.5]) {
    const im = obraz(src);
    if (!gotowy(im) || a <= 0.01) return false;
    const w = plotno.width, h = plotno.height, waski = R.w < 560;
    const r = Math.max(Math.min(w, h) * (waski ? 0.1 : 0.105), (waski ? 32 : 44) * dpr);
    const dl0 = Math.hypot(kier[0], kier[1]) || 1, odl = r * 1.85;
    const m = r + 10 * dpr, gora = (waski ? 72 : 34) * dpr, dol = (waski ? 70 : 52) * dpr;
    const cx = Math.min(w - m, Math.max(m, kotwica[0] + kier[0] / dl0 * odl)), cy = Math.min(h - m - dol - (pod ? 34 : 18) * dpr, Math.max(m + gora, kotwica[1] + kier[1] / dl0 * odl));
    const dx = cx - kotwica[0], dy = cy - kotwica[1], dl = Math.hypot(dx, dy) || 1;
    ctx.save(); ctx.globalAlpha = a;
    if (dl > r) { ctx.strokeStyle = "rgba(61,227,240,.75)"; ctx.lineWidth = 1.3 * dpr; ctx.beginPath(); ctx.moveTo(kotwica[0], kotwica[1]); ctx.lineTo(cx - dx / dl * r, cy - dy / dl * r); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip();
    ctx.fillStyle = "#020107"; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    const k = Math.max(2 * r / im.naturalWidth, 2 * r / im.naturalHeight) * powieksz, W = im.naturalWidth * k, H = im.naturalHeight * k;
    const x0 = Math.min(cx - r, Math.max(cx + r - W, cx - fokus[0] * W)), y0 = Math.min(cy - r, Math.max(cy + r - H, cy - fokus[1] * H));
    ctx.drawImage(im, x0, y0, W, H);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = "#3DE3F0"; ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke(); ctx.restore();
    ctx.globalAlpha = a; napis(opis, cx, cy + r + 17 * dpr, pod ? { kolor: "#3DE3F0", pod, tlo: true } : { kolor: "#3DE3F0", tlo: true }); ctx.globalAlpha = 1;
    return true;
  }
  // zdanie na obrazie (jak napis w filmie); widoczność ustawia pętla animacji
  const zdanie = $("#tk-zdanie");
  function pokazZdanie(tak) { if (zdanie.classList.contains("widoczne") !== !!tak) { zdanie.classList.toggle("widoczne", !!tak); kont.classList.toggle("ze-zdaniem", !!tak); } }

  // Mapa nieba: odjazd od zdjęcia Romana (ok. 280 razy) do całego nieba z Gai
  function rysujNiebo(t) {
    const w = plotno.width, h = plotno.height, im = obraz(NIEBO.src), mini = obraz(ROMAN.src);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
    if (!gotowy(im) || !gotowy(mini)) { t0Mapy = null; return; }
    tloSceny();
    if (t0Mapy === null) t0Mapy = t;
    const tt = malyRuch ? 99 : t - t0Mapy;
    const iw = im.naturalWidth, ih = im.naturalHeight, uv = (lb) => { const q = hammer(lb[0], lb[1]); return [q[0] * iw, q[1] * ih]; };
    const A = ROMAN.aff, Apx = [A[0] * iw, A[1] * ih, A[2] * iw, A[3] * ih, A[4] * iw, A[5] * ih];   // piksel miniatury → piksel mapy
    const [rx, ry, rw, rh] = ROMAN.ramka;
    const C = przez(Apx, [rx + rw / 2, ry + rh / 2]);
    const dlX = Math.hypot(Apx[0], Apx[1]) * rw, dlY = Math.hypot(Apx[2], Apx[3]) * rh;   // zdjęcie Romana na mapie (px mapy)
    const waski = R.w < 560, { pelny, k: kF } = koniecNieba(im);
    const sStart = Math.min(w / dlX, h / dlY) * 0.96, th0 = -Math.atan2(Apx[1], Apx[0]);
    const e = lagodnie((tt - 0.6) / 10);
    const s = sStart * Math.pow(kF.s / sStart, e), th = th0 * (1 - e);
    const S1 = [kF.x + C[0] * kF.s, kF.y + C[1] * kF.s];
    const M = kamera(C, [w / 2 + (S1[0] - w / 2) * e, h / 2 + (S1[1] - h / 2) * e], s, th), naE = (p) => przez(M, p);
    const szerR = dlX * s / dpr;                                   // szerokość zdjęcia Romana na ekranie (px CSS)
    // mapa nieba wyłania się, gdy zdjęcie Romana robi się małe
    const aMapy = gladko(40, 6, s / kF.s);
    if (aMapy > 0) { ctx.setTransform(...M); ctx.globalAlpha = aMapy; ctx.drawImage(im, 0, 0); }
    const aR = gladko(14, 70, szerR);
    if (aR > 0) {
      ctx.setTransform(...M); ctx.transform(...Apx);
      ctx.globalAlpha = aR; ctx.globalCompositeOperation = "lighten";   // czarne tło miniatury nie zasłania mapy
      ctx.drawImage(mini, 0, 0);
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    // obrys zdjęcia Romana, gdy staje się małe
    const aObr = gladko(160, 50, szerR);
    if (aObr > 0) {
      const r = [[rx, ry], [rx + rw, ry], [rx + rw, ry + rh], [rx, ry + rh]].map((p) => naE(przez(Apx, p)));
      ctx.globalAlpha = aObr; ctx.strokeStyle = "#3DE3F0"; ctx.lineWidth = 1.5 * dpr;
      ctx.beginPath(); r.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // na końcu: niebo niewidoczne z Polski, podpisy, znacznik
    const aEt = gladko(0.82, 1, e);
    if (aEt > 0) {
      ctx.globalAlpha = aEt;
      ctx.beginPath();
      for (let ra = 0; ra <= 360; ra += 2) { const p = naE(uv(galaktyczne(ra, -38))); if (ra === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); }
      ctx.closePath();
      ctx.fillStyle = "rgba(2,1,8,.5)"; ctx.fill();
      ctx.setLineDash([6 * dpr, 6 * dpr]); ctx.strokeStyle = "rgba(244,240,255,.6)"; ctx.lineWidth = 1.4 * dpr; ctx.stroke(); ctx.setLineDash([]);
      const cien = naE(uv(waski ? [338, -62] : [345, -62]));
      napis("tej części nieba", cien[0], cien[1], { kolor: "#C9A6FF", pod: "nigdy nie widać z Polski" });
      const punkt = (p) => { ctx.fillStyle = "rgba(244,240,255,.9)"; ctx.beginPath(); ctx.arc(p[0], p[1], 2.5 * dpr, 0, TAU); ctx.fill(); };
      const sr = naE(uv([0, 0])); punkt(sr);
      napis(waski ? "środek Galaktyki" : "środek Drogi Mlecznej", sr[0], sr[1] + 16 * dpr);
      const lmc = naE(uv([280.47, -32.89])), smc = naE(uv([302.8, -44.3])); punkt(lmc); punkt(smc);
      napis("Obłoki Magellana", smc[0] - 12 * dpr, smc[1] - (waski ? 0 : 6) * dpr, waski ? { align: "right" } : { align: "right", pod: "sąsiednie galaktyki" });
      const ori = naE(uv([209.01, -19.38])); punkt(ori);
      napis("Mgławica Oriona", ori[0], ori[1] + 16 * dpr, { pod: "widać ją z Polski" });
      // pozostałe pierwsze zdjęcia Romana
      const cel = (n) => naE(uv(CELE_ROMANA[n]));
      Object.keys(CELE_ROMANA).forEach((n) => { const q = cel(n); pierscien(q[0], q[1], aEt); });
      ctx.globalAlpha = aEt;
      const bc = cel("betacar"), fx = cel("fornax"), ab = cel("abell");
      napis("Beta Carinae", bc[0] + 12 * dpr, bc[1], { align: "left" });
      napis("Fornax A", fx[0], fx[1] + 18 * dpr);
      napis("Abell 3128", ab[0] + 12 * dpr, ab[1], { align: "left" });
      if (!waski) {
        const legY = 30 * dpr, legX = 24 * dpr;
        napis("miejsca 7 pierwszych zdjęć Romana", legX + 18 * dpr, legY, { align: "left", kolor: "#3DE3F0", tlo: true });
        pierscien(legX + 6 * dpr, legY, aEt); ctx.globalAlpha = aEt;
      }
      const kp = naE(C);
      znacznik(kp[0], kp[1], t, "#3DE3F0", aEt);
      ctx.globalAlpha = aEt;
      napis("Mgławica Carina", kp[0], kp[1] - 26 * dpr, { kolor: "#3DE3F0", duzy: true });
      ctx.globalAlpha = 1;
    }
    pokazZdanie(malyRuch || (tt > 5.5 && tt < (waski || pelny ? 17 : 10.5)));   // na średnim ekranie napis znika, zanim pojawią się podpisy u dołu mapy
  }

  // Mapa Galaktyki: mapa nieba kurczy się do punktu, w którym jest Słońce, potem odjazd do całej Drogi Mlecznej
  function rysujGalaktyke(t) {
    const w = plotno.width, h = plotno.height, im = obraz(GALAKTYKA.src), niebo = obraz(NIEBO.src);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
    if (!gotowy(im) || !gotowy(niebo)) { t0Mapy = null; return; }
    tloSceny();
    if (t0Mapy === null) t0Mapy = t;
    const tt = malyRuch ? 99 : t - t0Mapy;
    const G = GALAKTYKA, iw = im.naturalWidth, sk = iw / G.n, P = (p) => [p[0] * sk, p[1] * sk];
    const waski = R.w < 560;
    const kF = widokMapy(im, [iw / 2, im.naturalHeight / 2], 1);                 // cała Galaktyka
    const Sl = P(G.slonce), S0 = [w / 2, h / 2], S1 = [kF.x + Sl[0] * kF.s, kF.y + Sl[1] * kF.s];
    const e = lagodnie((tt - 2.4) / 8.5);
    const sStart = kF.s * 4, s = sStart * Math.pow(kF.s / sStart, e);
    const M = kamera(Sl, [S0[0] + (S1[0] - S0[0]) * e, S0[1] + (S1[1] - S0[1]) * e], s, 0), naE = (p) => przez(M, p);
    const aG = gladko(1.0, 2.8, tt);
    if (aG > 0) { ctx.setTransform(...M); ctx.globalAlpha = aG; ctx.globalCompositeOperation = "lighten"; ctx.drawImage(im, 0, 0); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }
    // mapa nieba z poprzedniego kroku: całe to niebo widać z jednego miejsca – stąd, gdzie jest Słońce
    const fN = lagodnie((tt - 0.4) / 2.6);
    if (fN < 1) {
      const kN = koniecNieba(niebo).k, q = Math.pow(0.004, fN);
      ctx.setTransform(kN.s * q, 0, 0, kN.s * q, S0[0] + (kN.x - S0[0]) * q, S0[1] + (kN.y - S0[1]) * q);
      ctx.globalAlpha = 1 - gladko(0.5, 1, fN); ctx.drawImage(niebo, 0, 0);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    }
    const sl = naE(Sl), ka = naE(P(G.karina)), sr = naE(P(G.srodek));
    // odcinek Słońce–Carina i znacznik mgławicy
    const aK = gladko(3.2, 4.6, tt);
    if (aK > 0) {
      ctx.globalAlpha = aK; ctx.strokeStyle = "rgba(61,227,240,.85)"; ctx.lineWidth = 1.6 * dpr; ctx.setLineDash([5 * dpr, 4 * dpr]);
      ctx.beginPath(); ctx.moveTo(sl[0], sl[1]); ctx.lineTo(ka[0], ka[1]); ctx.stroke(); ctx.setLineDash([]);
      znacznik(ka[0], ka[1], t, "#3DE3F0", aK);
    }
    const aS = gladko(2.2, 3.2, tt);
    if (aS > 0) {
      ctx.globalAlpha = aS; ctx.fillStyle = "#FFD27A"; ctx.beginPath(); ctx.arc(sl[0], sl[1], 4.5 * dpr, 0, TAU); ctx.fill();
      napis("Słońce – tu jesteśmy", sl[0] - 12 * dpr, sl[1], { kolor: "#FFD27A", align: "right", tlo: true });
      ctx.globalAlpha = 1;
    }
    const aE = gladko(0.8, 1, e);
    if (aE > 0) {
      ctx.globalAlpha = aE;
      napis("Mgławica Carina", ka[0], ka[1] - 24 * dpr, { kolor: "#3DE3F0", duzy: true, pod: "7600 lat świetlnych od nas", nad: true, tlo: true });
      napis("środek Galaktyki", sr[0] + 14 * dpr, sr[1] - 30 * dpr, { align: "left", pod: "ok. 26 000 lat świetlnych od Słońca", tlo: true });
      const or = naE(P(naMapie(209.01, -19.38, 1300)));
      ctx.fillStyle = "#F4F0FF"; ctx.beginPath(); ctx.arc(or[0], or[1], 2.6 * dpr, 0, TAU); ctx.fill();
      napis("Mgławica Oriona", or[0] + 10 * dpr, or[1] + 18 * dpr, { align: "left", pod: "1300 lat świetlnych", tlo: true });
      ctx.globalAlpha = 1;
      if (!waski) wstawka(FOTO.srodek, sr, [-1, -0.6], "zdjęcie Romana", "ok. 300 mln gwiazd", aE, 1.2, [0.45, 0.62]);
      ctx.globalAlpha = aE;
      // podziałka: 10 000 lat świetlnych
      const dl = 10000 / 3261.56 * G.kpc * sk * s, x1 = w - 18 * dpr, x0 = x1 - dl, y0 = h - 22 * dpr;
      ctx.strokeStyle = "rgba(244,240,255,.85)"; ctx.lineWidth = 2 * dpr;
      ctx.beginPath(); ctx.moveTo(x0, y0 - 5 * dpr); ctx.lineTo(x0, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 - 5 * dpr); ctx.stroke();
      napis("10 000 lat świetlnych", x1, y0 - 14 * dpr, { align: "right" });
      ctx.globalAlpha = 1;
    }
    pokazZdanie(malyRuch || (tt > 3.4 && tt < 14.5));
  }
  // wczytanie map z wyprzedzeniem (wywoływane przy wejściu do części „Skala”)
  const FOTO_ANDROMEDA = "media/gaia/andromeda.jpg", GLEBOKIE_POLE = "media/gaia/webb-glebokie-pole.jpg";
  function wczytajMapy() { obraz(NIEBO.src); obraz(GALAKTYKA.src); obraz(ROMAN.src); obraz(FOTO_ANDROMEDA); obraz(GLEBOKIE_POLE); Object.values(FOTO).forEach(obraz); }
  let krokMakro = null;

  /* ---------- Poza Drogą Mleczną: Grupa Lokalna w skali (jednostki = piksele mapy Galaktyki, 75 px = 1 kpc) ---------- */
  const JED_LY = 75 / 3261.56;                                    // jednostki na rok świetlny
  const SLONCE = [1500, 2112], SRODEK_DM = [1500, 1501];
  // kierunek na mapie Galaktyki (patrząc z góry): l = 0 do środka (w górę), l = 90° w lewo; odległość rzutowana na płaszczyznę
  const naMapie = (l, b, ly) => { const r = l * RAD, d = ly * Math.cos(b * RAD) * JED_LY; return [SLONCE[0] - Math.sin(r) * d, SLONCE[1] - Math.cos(r) * d]; };
  // poza Galaktyką: kierunek z długości galaktycznej, a odległość prawdziwa (żeby zgadzała się z podziałką i podpisami)
  const naMapieR = (l, ly) => { const r = l * RAD, d = ly * JED_LY; return [SLONCE[0] - Math.sin(r) * d, SLONCE[1] - Math.cos(r) * d]; };
  const GALAKTYKI = {
    andromeda: { p: naMapieR(121.17, 2.5e6), r: 75000 * JED_LY, nachyl: 0.32, kat: -0.6, kolor: [255, 232, 200], szerZdjecia: 140000 * JED_LY },
    trojkat: { p: naMapieR(133.61, 2.73e6), r: 30000 * JED_LY, nachyl: 0.62, kat: 0.5, kolor: [200, 215, 255] },
    lmc: { p: naMapieR(280.47, 163000), r: 7000 * JED_LY, nachyl: 0.8, kat: 0.3, kolor: [220, 225, 255] },
    smc: { p: naMapieR(302.8, 200000), r: 3500 * JED_LY, nachyl: 0.7, kat: -0.3, kolor: [220, 225, 255] }
  };
  // kadr końcowy: Droga Mleczna, Andromeda i Galaktyka Trójkąta
  function kadrGrupy() {
    const A = GALAKTYKI.andromeda, T3 = GALAKTYKI.trojkat;
    const x0 = Math.min(0, A.p[0] - A.r, T3.p[0] - T3.r), x1 = Math.max(3000, A.p[0] + A.r), y0 = Math.min(0, A.p[1] - A.r), y1 = Math.max(3000, A.p[1] + A.r, T3.p[1] + T3.r);
    const gora = (R.w < 560 ? 64 : 24) * dpr, dol = (R.w < 560 ? 46 : 0) * dpr;   // miejsce na podpis źródła u góry i przycisk panelu u dołu
    return { C: [(x0 + x1) / 2, (y0 + y1) / 2], s: Math.min(plotno.width / (x1 - x0), (plotno.height - gora - dol) / (y1 - y0)) * 0.8, dy: (gora - dol) / 2 };
  }
  // galaktyka spiralna rysowana w skali (poświata, jądro, pasma pyłu); min. kilka pikseli, żeby była widoczna z daleka
  function galaktykaSpiralna(c, rPx, g, a) {
    const r = Math.max(rPx, 3 * dpr), [cr, cg, cb] = g.kolor;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(c[0], c[1]); ctx.rotate(g.kat); ctx.scale(1, g.nachyl);
    const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    gr.addColorStop(0, `rgba(255,245,225,1)`); gr.addColorStop(0.1, `rgba(${cr},${cg},${cb},.85)`); gr.addColorStop(0.38, `rgba(${cr - 40},${cg - 25},255,.32)`);
    gr.addColorStop(0.75, `rgba(140,155,255,.1)`); gr.addColorStop(1, "rgba(120,140,255,0)");
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    if (r > 14 * dpr) {
      ctx.strokeStyle = "rgba(25,12,10,.38)"; ctx.lineWidth = r * 0.045;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.42, 0.2, 2.7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * 0.6, 3.3, 6.0); ctx.stroke();
    }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function rysujGrupe(M, s, a, galImg) {
    if (a <= 0) return;
    ctx.setTransform(...M); ctx.globalAlpha = a; ctx.globalCompositeOperation = "lighten"; ctx.drawImage(galImg, 0, 0, 3000, 3000);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    // poświata, żeby Droga Mleczna nie znikała, gdy jest bardzo mała
    const sDM = przez(M, SRODEK_DM), rDM = 1500 * s;
    if (rDM < 14 * dpr) galaktykaSpiralna(sDM, 7 * dpr, { kolor: [235, 225, 255], nachyl: 1, kat: 0 }, a * gladko(14 * dpr, 4 * dpr, rDM));
    ["andromeda", "trojkat", "lmc", "smc"].forEach((n) => {
      const g = GALAKTYKI[n], c = przez(M, g.p), foto = n === "andromeda" ? obraz(FOTO_ANDROMEDA) : null;
      // Andromeda: prawdziwe zdjęcie Hubble'a, gdy jest dość duża; z daleka – poświata tej samej wielkości
      const szer = g.szerZdjecia ? g.szerZdjecia * s : 0, aFoto = foto && gotowy(foto) ? gladko(10 * dpr, 30 * dpr, szer) : 0;
      if (aFoto < 1) galaktykaSpiralna(c, g.r * s, g, a * (n === "lmc" || n === "smc" ? 0.8 : 1) * (1 - 0.7 * aFoto));
      if (aFoto > 0) {
        const wys = szer * foto.naturalHeight / foto.naturalWidth;
        ctx.save(); ctx.globalAlpha = a * aFoto; ctx.globalCompositeOperation = "lighten";
        ctx.translate(c[0], c[1]); ctx.rotate(g.kat * 0.55); ctx.drawImage(foto, -szer / 2, -wys / 2, szer, wys);
        ctx.restore();
      }
    });
  }
  function podzialkaLy(pxNaLy, a) {
    const w = plotno.width, h = plotno.height, wart = [[1e5, "100 000"], [1e6, "1 mln"], [1e7, "10 mln"], [1e8, "100 mln"], [1e9, "1 mld"], [1e10, "10 mld"]];
    let wyb = wart[0];
    for (const v of wart) if (v[0] * pxNaLy <= w * 0.4) wyb = v;
    const dl = wyb[0] * pxNaLy, x1 = w - 18 * dpr, x0 = x1 - dl, y0 = h - 22 * dpr;
    ctx.globalAlpha = a; ctx.strokeStyle = "rgba(244,240,255,.85)"; ctx.lineWidth = 2 * dpr;
    ctx.beginPath(); ctx.moveTo(x0, y0 - 5 * dpr); ctx.lineTo(x0, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 - 5 * dpr); ctx.stroke();
    napis(`${wyb[1]} lat świetlnych`, x1, y0 - 14 * dpr, { align: "right" });
    ctx.globalAlpha = 1;
  }
  function rysujAndromede(t) {
    const w = plotno.width, h = plotno.height, im = obraz(GALAKTYKA.src), niebo = obraz(NIEBO.src);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
    if (!gotowy(im) || !gotowy(niebo)) { t0Mapy = null; return; }
    tloSceny();
    if (t0Mapy === null) t0Mapy = t;
    const tt = malyRuch ? 99 : t - t0Mapy, S0 = [w / 2, h / 2];
    // start: cała Galaktyka, tak jak na końcu poprzedniego kroku
    const kG = widokMapy(im, [im.naturalWidth / 2, im.naturalHeight / 2], 1), s0 = kG.s * im.naturalWidth / 3000;
    const Sp = [kG.x + SLONCE[0] * s0, kG.y + SLONCE[1] * s0];
    const K = kadrGrupy();
    const e = lagodnie((tt - 1.6) / 11);
    const s = s0 * Math.pow(K.s / s0, e);
    const S1 = [S0[0] + (SLONCE[0] - K.C[0]) * K.s, S0[1] + K.dy + (SLONCE[1] - K.C[1]) * K.s];   // gdzie Słońce jest w kadrze końcowym
    const M = kamera(SLONCE, [Sp[0] + (S1[0] - Sp[0]) * e, Sp[1] + (S1[1] - Sp[1]) * e], s, 0), naE = (p) => przez(M, p);
    rysujGrupe(M, s, 1, im);
    // Słońce na początku
    const aS = gladko(0, 0.8, tt) * (1 - gladko(0.25, 0.5, e));
    if (aS > 0) {
      const sl = naE(SLONCE); ctx.globalAlpha = aS; ctx.fillStyle = "#FFD27A"; ctx.beginPath(); ctx.arc(sl[0], sl[1], 4.5 * dpr, 0, TAU); ctx.fill();
      napis("Słońce – tu jesteśmy", sl[0] - 12 * dpr, sl[1], { kolor: "#FFD27A", align: "right", tlo: true }); ctx.globalAlpha = 1;
    }
    const A = GALAKTYKI.andromeda, T3 = GALAKTYKI.trojkat, sA = naE(A.p), sDM = naE(SRODEK_DM), sT = naE(T3.p);
    const aL = gladko(0.45, 0.75, e);
    if (aL > 0) {
      ctx.globalAlpha = aL; ctx.strokeStyle = "rgba(61,227,240,.7)"; ctx.lineWidth = 1.5 * dpr; ctx.setLineDash([6 * dpr, 6 * dpr]);
      ctx.beginPath(); ctx.moveTo(sDM[0], sDM[1]); ctx.lineTo(sA[0], sA[1]); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    const aE = gladko(0.8, 1, e);
    if (aE > 0) {
      ctx.globalAlpha = aE;
      const rDM = 1500 * s, rA = A.r * s;
      napis("Droga Mleczna", sDM[0], sDM[1] - Math.max(rDM, 10 * dpr) - 22 * dpr, { pod: "ok. 100 000 lat świetlnych", tlo: true });
      napis("Galaktyka Andromedy", sA[0], sA[1] + Math.max(rA * A.nachyl, 8 * dpr) + 22 * dpr, { kolor: "#3DE3F0", duzy: true, pod: "2,5 mln lat świetlnych od nas", tlo: true });
      napis("Galaktyka Trójkąta", sT[0], sT[1] + 22 * dpr, { pod: "2,7 mln lat świetlnych", tlo: true });
      const sm = naE(GALAKTYKI.lmc.p);
      podzialkaLy(s * JED_LY, aE);
      ctx.globalAlpha = 1;
      if (!wstawka(FOTO.lmc, sm, R.w < 560 ? [-1, 0.3] : [0.9, 0.8], "Wielki Obłok Magellana", "zdjęcie Romana · 163 000 lat świetlnych", aE, 1.35, [0.56, 0.6])) {
        ctx.globalAlpha = aE; napis("Obłoki Magellana", sm[0] + 14 * dpr, sm[1] + 12 * dpr, { align: "left" }); ctx.globalAlpha = 1;
      }
    }
    pokazZdanie(malyRuch || (tt > 2.4 && tt < 14));
  }

  /* ---------- Dalej: gromady galaktyk (kierunek z długości galaktycznej, odległości prawdziwe) ---------- */
  const PROMIEN_WSZ = 46.5e9 * JED_LY;                          // promień obserwowalnego Wszechświata (dzisiejsza odległość)
  const DALEJ = { virgo: naMapieR(283.78, 54e6), fornax: naMapieR(240.16, 65e6), abell: naMapieR(264.63, 800e6) };
  // Laniakea: przybliżony zasięg (Tully i in. 2014) – ok. 520 mln lat świetlnych, środek w stronę Wielkiego Atraktora
  const LANIAKEA = { c: naMapieR(307, 250e6), r: 260e6 * JED_LY };
  const marginesy = () => { const wa = R.w < 560; return { gora: (wa ? 72 : 32) * dpr, dol: (wa ? 64 : 34) * dpr }; };
  function kadrDalej() {
    const L = LANIAKEA, A = DALEJ.abell, m = marginesy();
    const x0 = Math.min(SLONCE[0], L.c[0] - L.r), x1 = Math.max(A[0], L.c[0] + L.r), y0 = Math.min(A[1], L.c[1] - L.r), y1 = Math.max(A[1], L.c[1] + L.r, SLONCE[1]);
    return { C: [(x0 + x1) / 2, (y0 + y1) / 2], s: Math.min(plotno.width / (x1 - x0), (plotno.height - m.gora - m.dol) / (y1 - y0)) * 0.8, dy: (m.gora - m.dol) / 2 };
  }
  const naEkranie = (K, p) => [plotno.width / 2 + (p[0] - K.C[0]) * K.s, plotno.height / 2 + K.dy + (p[1] - K.C[1]) * K.s];
  function punktMapy(p, a, kolor = "#F4F0FF", r = 2.8) { if (a <= 0) return; ctx.globalAlpha = a; ctx.fillStyle = kolor; ctx.beginPath(); ctx.arc(p[0], p[1], r * dpr, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
  function laniakea(c, r, a) {
    if (a <= 0) return;
    ctx.globalAlpha = a; ctx.setLineDash([6 * dpr, 7 * dpr]); ctx.strokeStyle = "rgba(201,166,255,.8)"; ctx.lineWidth = 1.5 * dpr;
    ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    if (R.w < 560) napis("Laniakea", c[0], Math.max(c[1] - r + 14 * dpr, marginesy().gora + 10 * dpr), { kolor: "#C9A6FF", tlo: true });
    else napis("Supergromada Laniakea", c[0], Math.max(c[1] - r - 16 * dpr, marginesy().gora + 10 * dpr), { kolor: "#C9A6FF", pod: "ok. 520 mln lat świetlnych (zasięg przybliżony)", tlo: true });
    ctx.globalAlpha = 1;
  }
  function rysujDalej(t) {
    const w = plotno.width, h = plotno.height, im = obraz(GALAKTYKA.src);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
    if (!gotowy(im)) { t0Mapy = null; return; }
    tloSceny();
    if (t0Mapy === null) t0Mapy = t;
    const tt = malyRuch ? 99 : t - t0Mapy, waski = R.w < 560;
    const K1 = kadrGrupy(), K2 = kadrDalej();
    const e = lagodnie((tt - 1.2) / 12);
    const s = K1.s * Math.pow(K2.s / K1.s, e);
    const A1 = naEkranie(K1, SRODEK_DM), A2 = naEkranie(K2, SRODEK_DM);
    const M = kamera(SRODEK_DM, [A1[0] + (A2[0] - A1[0]) * e, A1[1] + (A2[1] - A1[1]) * e], s, 0), naE = (p) => przez(M, p);
    rysujGrupe(M, s, 1 - gladko(0.12, 0.35, e), im);
    const my = naE(SRODEK_DM), vi = naE(DALEJ.virgo), fx = naE(DALEJ.fornax), ab = naE(DALEJ.abell);
    laniakea(naE(LANIAKEA.c), LANIAKEA.r * s, gladko(0.55, 0.8, e));
    const aV = gladko(0.35, 0.6, e);
    punktMapy(vi, aV); punktMapy(fx, gladko(0.3, 0.55, e)); punktMapy(ab, gladko(0.7, 0.9, e));
    if (aV > 0 && !waski) { ctx.globalAlpha = aV; napis("Gromada w Pannie", vi[0] - 10 * dpr, vi[1] - 26 * dpr, { align: "right", pod: "ok. 54 mln lat świetlnych", tlo: true }); ctx.globalAlpha = 1; }
    const aMy = gladko(0.2, 0.4, e);
    if (aMy > 0) { znacznik(my[0], my[1], t, "#3DE3F0", aMy); ctx.globalAlpha = aMy; napis("tu jesteśmy", my[0] - (waski ? 0 : 12) * dpr, my[1] + (waski ? 26 : 24) * dpr, waski ? { kolor: "#3DE3F0", align: "center", tlo: true } : { kolor: "#3DE3F0", align: "right", pod: "Droga Mleczna i Grupa Lokalna", tlo: true }); ctx.globalAlpha = 1; }
    const aE = gladko(0.8, 1, e);
    if (!wstawka(FOTO.fornax, fx, waski ? [0.6, -1] : [1, -0.4], "Fornax A", waski ? null : "zdjęcie Romana · ok. 65 mln lat świetlnych", aE, 1.5, [0.52, 0.45])) {
      const aF = gladko(0.3, 0.55, e); if (aF > 0) { ctx.globalAlpha = aF; napis("Fornax A", fx[0], fx[1] + 18 * dpr, { pod: "ok. 65 mln lat świetlnych", tlo: true }); ctx.globalAlpha = 1; }
    }
    if (!wstawka(FOTO.abell, ab, waski ? [-0.3, -1] : [-0.3, -1], "Abell 3128", waski ? null : "zdjęcie Romana · ok. 800 mln lat świetlnych", aE, 1.7, [0.5, 0.42])) {
      const aA = gladko(0.7, 0.9, e); if (aA > 0) { ctx.globalAlpha = aA; napis("Abell 3128", ab[0], ab[1] - 18 * dpr, { pod: "ok. 800 mln lat świetlnych", tlo: true }); ctx.globalAlpha = 1; }
    }
    podzialkaLy(s * JED_LY, gladko(0.1, 0.25, e));
    pokazZdanie(malyRuch || (tt > 2.2 && tt < 13.5));
  }

  /* ---------- Kosmiczna sieć: prawdziwa mapa z przeglądu DESI (Ziemia w środku) ---------- */
  // c – środek mapy (Ziemia) jako część wymiarów obrazu, rPx – promień najdalszych punktów jako część szerokości obrazu,
  // rLy – ich dzisiejsza odległość (światło leciało ok. 11 mld lat, czyli przesunięcie ku czerwieni ok. 2,4)
  const DESI = { c: [345.5 / 1024, 338 / 668], rPx: 320 / 1024, rLy: 19e9 };
  const miejsceNapisu = () => (R.w < 560 ? 0 : 96 * dpr);                // na komputerze napis (zdanie) jest u dołu
  const skalaSieci = () => { const m = marginesy(); return Math.min(plotno.width, plotno.height - m.gora - m.dol - miejsceNapisu()) * 0.47 / (DESI.rLy * JED_LY); };
  const srodekKoncowy = () => { const m = marginesy(); return [plotno.width / 2, plotno.height / 2 + (m.gora - m.dol - miejsceNapisu()) / 2]; };
  function rysujDesi(M, s, a) {
    const im = obraz(FOTO.desi);
    if (!gotowy(im) || a <= 0.01) return;
    const iw = im.naturalWidth, ih = im.naturalHeight, sc = s * DESI.rLy * JED_LY / (DESI.rPx * iw), c = przez(M, SRODEK_DM);
    ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = "lighten";
    ctx.drawImage(im, c[0] - DESI.c[0] * iw * sc, c[1] - DESI.c[1] * ih * sc, iw * sc, ih * sc);
    ctx.restore();
  }
  function rysujSiec(t) {
    const w = plotno.width, h = plotno.height, im = obraz(GALAKTYKA.src);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
    if (!gotowy(im)) { t0Mapy = null; return; }
    tloSceny();
    if (t0Mapy === null) t0Mapy = t;
    const tt = malyRuch ? 99 : t - t0Mapy, m = marginesy();
    const K1 = kadrDalej(), sK = skalaSieci();
    const e = lagodnie((tt - 1) / 12.5);
    const s = K1.s * Math.pow(sK / K1.s, e);
    const A1 = naEkranie(K1, SRODEK_DM), A2 = srodekKoncowy();
    const M = kamera(SRODEK_DM, [A1[0] + (A2[0] - A1[0]) * e, A1[1] + (A2[1] - A1[1]) * e], s, 0), naE = (p) => przez(M, p);
    // mapa DESI pojawia się, gdy jej piksele robią się małe na ekranie
    const di = obraz(FOTO.desi), pxDesi = gotowy(di) ? s * DESI.rLy * JED_LY / (DESI.rPx * di.naturalWidth) : 99;
    rysujDesi(M, s, gladko(2.6, 1.15, pxDesi));
    // obiekty z poprzedniego kroku maleją i znikają
    const a0 = 1 - gladko(0.06, 0.25, e);
    laniakea(naE(LANIAKEA.c), LANIAKEA.r * s, a0);
    const ab = naE(DALEJ.abell); punktMapy(ab, a0);
    if (a0 > 0.02) { ctx.globalAlpha = a0; napis("Abell 3128", ab[0], ab[1] - 18 * dpr, { pod: "ok. 800 mln lat świetlnych", tlo: true }); ctx.globalAlpha = 1; }
    const my = naE(SRODEK_DM), aTu = gladko(0.15, 0.35, e);
    if (aTu > 0) { znacznik(my[0], my[1], t, "#3DE3F0", aTu); ctx.globalAlpha = aTu * gladko(0.85, 1, e); napis("tu jesteśmy", my[0], my[1] + 28 * dpr, { kolor: "#3DE3F0", tlo: true }); ctx.globalAlpha = 1; }
    const aE = gladko(0.85, 1, e);
    if (aE > 0 && gotowy(di)) {
      const rK = DESI.rLy * JED_LY * s;
      ctx.globalAlpha = aE; napis("najdalsze punkty: światło leciało ok. 11 mld lat", my[0], Math.max(my[1] - rK - 18 * dpr, m.gora + 10 * dpr), { tlo: true }); ctx.globalAlpha = 1;
    }
    podzialkaLy(s * JED_LY, gladko(0.1, 0.25, e));
    pokazZdanie(malyRuch || (tt > 2.4 && tt < 14));
  }

  /* ---------- Granica widzialnego Wszechświata: głębokie pole Webba i promieniowanie tła z Plancka ---------- */
  function rysujKrawedz(t) {
    const w = plotno.width, h = plotno.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
    tloSceny();
    if (t0Mapy === null) t0Mapy = t;
    const tt = malyRuch ? 14 : t - t0Mapy, m = marginesy(), waski = R.w < 560;
    const sS = skalaSieci(), sK = Math.min(w, h - m.gora - m.dol - miejsceNapisu()) * 0.42 / PROMIEN_WSZ;
    const e = lagodnie((tt - 0.8) / 9.5);
    const s = sS * Math.pow(sK / sS, e);
    const C = srodekKoncowy();
    const M = kamera(SRODEK_DM, C, s, 0), naE = (p) => przez(M, p);
    const pl = obraz(FOTO.planck), aPl = gotowy(pl) && !malyRuch ? gladko(15, 18.5, tt) : 0;
    rysujDesi(M, s, (1 - 0.6 * e) * (1 - aPl));
    // granica: pierścień wypełniony mapą promieniowania tła
    const c = naE(SRODEK_DM), rU = PROMIEN_WSZ * s, aKr = gladko(0.55, 0.85, e) * (1 - aPl);
    if (aKr > 0) {
      if (gotowy(pl)) {
        ctx.save(); ctx.beginPath(); ctx.arc(c[0], c[1], rU * 1.05, 0, TAU); ctx.arc(c[0], c[1], rU * 0.95, 0, TAU, true); ctx.clip("evenodd");
        const hh = rU * 2.25, ww = hh * pl.naturalWidth / pl.naturalHeight;
        ctx.globalAlpha = aKr; ctx.drawImage(pl, c[0] - ww / 2, c[1] - hh / 2, ww, hh); ctx.restore();
      } else {
        const g = ctx.createRadialGradient(c[0], c[1], rU * 0.94, c[0], c[1], rU * 1.06);
        g.addColorStop(0, "rgba(255,150,90,0)"); g.addColorStop(0.5, "rgba(255,150,90,.55)"); g.addColorStop(1, "rgba(255,150,90,0)");
        ctx.globalAlpha = aKr; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c[0], c[1], rU * 1.06, 0, TAU); ctx.arc(c[0], c[1], rU * 0.94, 0, TAU, true); ctx.fill("evenodd");
      }
      ctx.globalAlpha = aKr; ctx.strokeStyle = "rgba(255,190,140,.55)"; ctx.lineWidth = 1 * dpr;
      ctx.beginPath(); ctx.arc(c[0], c[1], rU * 1.05, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(c[0], c[1], rU * 0.95, 0, TAU); ctx.stroke();
      if (waski) napis("granica obserwowalnego Wszechświata", c[0], c[1] - rU * 0.8, { kolor: "#FFB28A", tlo: true });
      else napis("granica obserwowalnego Wszechświata", c[0], Math.max(c[1] - rU * 1.05 - 18 * dpr, m.gora + 10 * dpr), { kolor: "#FFB28A", pod: "stąd przychodzi najstarsze światło (promieniowanie tła)", tlo: true });
      ctx.globalAlpha = 1;
    }
    // najdalsze galaktyki: głębokie pole Webba (ok. 30 mld lat świetlnych dziś, w kierunku gromady SMACS 0723)
    const wp = naE(naMapieR(284.99, 30e9)), aW = gladko(0.4, 0.65, e) * (1 - aPl);
    punktMapy(wp, aW, "#FFD27A", 3);
    if (waski || !wstawka(GLEBOKIE_POLE, wp, [-0.6, 0.8], "najdalsze galaktyki", "Webb · 13 mld lat temu", aW, 1)) {
      if (aW > 0.02) { ctx.globalAlpha = aW; napis("najdalsze galaktyki", wp[0], wp[1] - 16 * dpr, waski ? { tlo: true } : { pod: "światło sprzed ponad 13 mld lat", tlo: true }); ctx.globalAlpha = 1; }
    }
    const aTu = 1 - aPl;
    znacznik(c[0], c[1], t, "#3DE3F0", aTu); ctx.globalAlpha = aTu * gladko(0.85, 1, e); napis("tu jesteśmy", c[0], c[1] + (waski ? 28 : -26) * dpr, { kolor: "#3DE3F0", tlo: !waski }); ctx.globalAlpha = 1;
    podzialkaLy(s * JED_LY, 1 - aPl);
    // na koniec: cała mapa promieniowania tła z satelity Planck
    if (aPl > 0) {
      const k = Math.min(w * 0.94 / pl.naturalWidth, (h - m.gora - m.dol) * 0.9 / pl.naturalHeight);
      ctx.globalAlpha = aPl; ctx.drawImage(pl, (w - pl.naturalWidth * k) / 2, C[1] - pl.naturalHeight * k / 2, pl.naturalWidth * k, pl.naturalHeight * k); ctx.globalAlpha = 1;
    }
    const drugie = aPl > 0.5, tekst = drugie && krokMakro && krokMakro.zdanie2 ? krokMakro.zdanie2 : (krokMakro && krokMakro.zdanie) || "";
    if (zdanie.textContent !== tekst) zdanie.textContent = tekst;
    const pp = drugie ? "Mapa promieniowania tła: ESA/Planck Collaboration (2018)" : "Wizualizacja w skali · głębokie pole: NASA, ESA, CSA, STScI · mapa DESI: DESI/NOIRLab, C. Lamman";
    if (podpis.textContent !== pp) podpis.textContent = pp;
    pokazZdanie(malyRuch || (tt > 2 && tt < 13.5) || (drugie && tt > 18.5 && tt < 36));
  }

  // oś czasu (skala logarytmiczna): jak długo leciało światło z obiektów tej podróży i co wtedy działo się na Ziemi
  const czasOs = $("#tk-czas");
  let czasGotowy = false;
  // poz: "g" – podpis nad osią, "d" – pod osią; prawo: podpis wyrównany do prawej (koniec osi)
  const ZDARZENIA = [
    { lat: 1.38e10, o: "promieniowanie tła", t: "Wszechświat ma ok. 380 000 lat", gl: 1 },
    { lat: 8e8, o: "Abell 3128", t: "na Ziemi żyją głównie organizmy jednokomórkowe", dol: 1 },
    { lat: 6.5e7, o: "Fornax A", t: "tuż po wyginięciu dinozaurów" },
    { lat: 2.5e6, o: "Andromeda", t: "pierwsi przedstawiciele rodzaju Homo", dol: 1 },
    { lat: 1.63e5, o: "Wielki Obłok Magellana", t: "Homo sapiens żyje tylko w Afryce" },
    { lat: 2.6e4, o: "środek Galaktyki", t: "szczyt ostatniego zlodowacenia", dol: 1 },
    { lat: 7600, o: "Mgławica Carina", t: "pierwsze wioski rolników w Europie Środkowej", gl: 1 },
    { lat: 1300, o: "Mgławica Oriona", t: "wczesne średniowiecze", dol: 1 },
    { lat: 113, o: "Beta Carinae", t: "tuż przed I wojną światową", prawo: 1 }
  ];
  const OS_MAX = Math.log10(1.4e10), OS_MIN = 2;          // od 14 mld do 100 lat temu
  const pozOsi = (lat) => (OS_MAX - Math.log10(lat)) / (OS_MAX - OS_MIN) * 100;
  const latTxt = (n) => n >= 1e9 ? `${String(+(n / 1e9).toFixed(1)).replace(".", ",")} mld lat` : n >= 1e6 ? `${String(+(n / 1e6).toFixed(1)).replace(".", ",")} mln lat` : n >= 1e4 ? `${Math.round(n / 1e3)} tys. lat` : `${n.toLocaleString("pl-PL")} lat`;
  function zbudujCzas() {
    if (czasGotowy) return;
    czasGotowy = true;
    const KRESKI = [[1e10, "10 mld lat"], [1e9, "1 mld"], [1e8, "100 mln"], [1e7, "10 mln"], [1e6, "1 mln"], [1e5, "100 tys."], [1e4, "10 tys."], [1e3, "1000"], [1e2, "100 lat"]];
    const zd = ZDARZENIA.map((z, i) => `<div class="cz-zd${z.dol ? " cz-dol" : ""}${z.gl ? " cz-gl" : ""}${z.prawo ? " cz-prawo" : ""}" style="--p:${pozOsi(z.lat).toFixed(2)}%; --d:${(pozOsi(z.lat) / 100 * 9).toFixed(2)}s; --i:${i}"><i></i><b>${latTxt(z.lat)} temu</b><span><em class="cz-obiekt">${z.o}</em> ${z.t}</span></div>`).join("");
    const koniec = `<div class="cz-zd cz-koniec cz-dol" style="--p:100%; --d:9s; --i:${ZDARZENIA.length}"><i></i><b>dziś</b></div>`;
    const kreski = KRESKI.map(([v, n]) => `<em class="cz-kreska" style="--p:${pozOsi(v).toFixed(2)}%"><s>${n}</s></em>`).join("");
    czasOs.innerHTML = `<div class="cz-os"><div class="cz-linia"><i class="cz-swiatlo"></i></div>${zd}${koniec}${kreski}</div><p class="cz-podpis"><span class="cz-szeroki">Skala logarytmiczna: każda kreska to 10 razy dalej w przeszłość. Dla dalekich galaktyk liczy się czas lotu światła.</span><span class="cz-waski">Odstępy między wydarzeniami nie są tu w skali.</span></p>`;
  }
  // za wąska oś (np. laptop z otwartym panelem): pionowa lista zamiast osi w skali
  function ukladCzasu() {
    if (czasOs.hidden) return;
    const pad = Math.min(72, Math.max(24, window.innerWidth * 0.05));      // boczne marginesy osi (jak w CSS)
    const telefon = window.matchMedia("(max-width: 820px), (max-aspect-ratio: 4/5)").matches;
    czasOs.classList.toggle("cz-lista", !telefon && czasOs.clientWidth - 2 * pad < 1000);
  }
  function animujCzas() { czasOs.classList.remove("animuj"); void czasOs.offsetWidth; czasOs.classList.add("animuj"); }

  /* ---------- pętla animacji ---------- */
  function rysuj() {
    if (!R) return;
    if (widok === "obrot") rysujObrot(0);
    else if (widok === "gdzie") rysujGdzie(malyRuch ? 40 : czas);
    else if (widok === "niebo") rysujNiebo(malyRuch ? 99 : czas);
    else if (widok === "galaktyka") rysujGalaktyke(malyRuch ? 99 : czas);
    else if (widok === "andromeda") rysujAndromede(malyRuch ? 99 : czas);
    else if (widok === "dalej") rysujDalej(malyRuch ? 99 : czas);
    else if (widok === "siec") rysujSiec(malyRuch ? 99 : czas);
    else if (widok === "krawedz") rysujKrawedz(malyRuch ? 99 : czas);
    else ctx.clearRect(0, 0, plotno.width, plotno.height);
  }
  function petla(now) {
    if (!aktywny) { raf = 0; return; }
    const dt = Math.min(0.1, (now - (ostatni || now)) / 1000); ostatni = now;
    czas += dt;
    if (widok === "obrot") rysujObrot(dt);
    else if (widok === "gdzie") rysujGdzie(czas);
    else if (widok === "niebo") rysujNiebo(czas);
    else if (widok === "galaktyka") rysujGalaktyke(czas);
    else if (widok === "andromeda") rysujAndromede(czas);
    else if (widok === "dalej") rysujDalej(czas);
    else if (widok === "siec") rysujSiec(czas);
    else if (widok === "krawedz") rysujKrawedz(czas);
    raf = PLOTNO.has(widok) ? requestAnimationFrame(petla) : 0;
  }

  let wczytaj3d = 0;
  const PLOTNO = new Set(["obrot", "gdzie", "niebo", "galaktyka", "andromeda", "dalej", "siec", "krawedz"]);
  function pokaz(k) {
    const nowy = !aktywny;
    aktywny = true; kont.hidden = false;
    kont.classList.toggle("tk-mapa", k.widok === "gdzie");
    kont.classList.toggle("tk-czarne", k.widok === "obrot");
    if (nowy) { requestAnimationFrame(() => kont.classList.add("widoczne")); }
    widok = k.widok;
    uloz();
    wczytajObrot();
    if (widok === "wideo") film(k.wideo); else bezFilmu();
    liczby.hidden = widok !== "liczby";
    if (widok === "liczby") { zbudujLiczby(); animujLiczby(); }
    czasOs.hidden = widok !== "czas";
    if (widok === "czas") { zbudujCzas(); ukladCzasu(); animujCzas(); }
    if (["niebo", "galaktyka", "andromeda", "dalej", "siec", "krawedz"].includes(widok)) { czas = 0; t0Mapy = null; wczytajMapy(); }
    krokMakro = k; zdanie.textContent = k.zdanie || ""; zdanie.classList.remove("widoczne");
    plotno.classList.toggle("widoczne", PLOTNO.has(widok));
    plotno.classList.toggle("chwytak", widok === "obrot");
    wskazowka.hidden = widok !== "obrot";
    podpis.textContent = widok === "andromeda" ? "Droga Mleczna: ESA/Gaia/DPAC, CC BY-SA 3.0 IGO · Andromeda: NASA, ESA · Obłok Magellana: NASA, STScI, Caltech/IPAC" : widok === "dalej" ? "Wizualizacja w skali · zdjęcia: NASA, STScI, Caltech/IPAC (Roman)" : widok === "siec" ? "Mapa: DESI Collaboration/NOIRLab, C. Lamman, CC BY 4.0" : widok === "krawedz" ? "Wizualizacja w skali · głębokie pole: NASA, ESA, CSA, STScI" : widok === "niebo" ? "Mapa nieba: ESA/Gaia/DPAC, CC BY-SA 3.0 IGO" : widok === "galaktyka" ? "Mapa: ESA/Gaia/DPAC, Stefan Payne-Wardenaar, CC BY-SA 3.0 IGO · środek Galaktyki: NASA, STScI, Caltech/IPAC" : widok === "czas" ? "" : widok === "liczby" ? "Dane: NASA, STScI" : widok === "skala" ? "Modele 3D: NASA" : widok === "wideo" || widok === "obrot" ? "Animacja: NASA, Goddard Space Flight Center" : widok === "gdzie" ? "Ruch przyspieszony: 1 s = 1 doba" : "";
    $("#tk-3d").hidden = widok !== "skala";
    if (window.SKALA3D) {
      if (widok === "skala") window.SKALA3D.start($("#tk-3d"));
      else {
        window.SKALA3D.stop();
        // modele 3D wczytują się w tle już na wcześniejszych krokach o teleskopach
        if (k.modul === "trzy" && window.SKALA3D.wczytaj) {
          clearTimeout(wczytaj3d);
          wczytaj3d = setTimeout(() => { const f = () => window.SKALA3D.wczytaj($("#tk-3d")); if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 3000 }); else f(); }, 2500);
        }
      }
    }
    if (widok === "obrot") { OB.bezczynny = 2.5; }
    if (!malyRuch && !raf && PLOTNO.has(widok)) { ostatni = 0; raf = requestAnimationFrame(petla); }
    else rysuj();
  }
  function schowaj() {
    if (!aktywny) return;
    aktywny = false; widok = "";
    kont.classList.remove("widoczne");
    filmy.forEach((f) => f.pause());
    if (window.SKALA3D) window.SKALA3D.stop();
    cancelAnimationFrame(raf); raf = 0;
    zdanie.classList.remove("widoczne");
    setTimeout(() => { if (!aktywny) kont.hidden = true; }, 700);
  }

  window.addEventListener("resize", () => { if (aktywny) { uloz(); if (widok === "czas") ukladCzasu(); } });
  // panel chowany i pokazywany zmienia wolną część ekranu
  new MutationObserver(() => { if (aktywny) setTimeout(() => { uloz(); if (widok === "czas") ukladCzasu(); }, 470); }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("visibilitychange", () => {
    if (!aktywny || widok !== "wideo") return;
    const f = filmy[przod]; if (document.hidden) f.pause(); else if (!malyRuch) f.play().catch(() => {});
  });

  window.TELESKOPY = { pokaz, schowaj, obszar, wczytajMapy };
})();
