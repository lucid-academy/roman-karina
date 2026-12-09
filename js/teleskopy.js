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
    ctx.font = `${o.duzy ? "800" : "600"} ${fs}px ${o.duzy ? '"Bricolage Grotesque", "Archivo", system-ui, sans-serif' : '"JetBrains Mono", ui-monospace, monospace'}`;
    ctx.textAlign = o.align || "center"; ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0,0,0,.95)"; ctx.shadowBlur = 6 * dpr;
    ctx.fillStyle = o.kolor || "#F4F0FF"; ctx.fillText(txt, x, y);
    if (o.pod) {
      ctx.font = `400 ${Math.round(fs * 0.82)}px "JetBrains Mono", ui-monospace, monospace`; ctx.fillStyle = "#C9A6FF";
      ctx.fillText(o.pod, x, y + fs * 1.25);
    }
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

  /* ---------- pętla animacji ---------- */
  function rysuj() {
    if (!R) return;
    if (widok === "obrot") rysujObrot(0);
    else if (widok === "gdzie") rysujGdzie(malyRuch ? 40 : czas);
    else ctx.clearRect(0, 0, plotno.width, plotno.height);
  }
  function petla(now) {
    if (!aktywny) { raf = 0; return; }
    const dt = Math.min(0.1, (now - (ostatni || now)) / 1000); ostatni = now;
    czas += dt;
    if (widok === "obrot") rysujObrot(dt);
    else if (widok === "gdzie") rysujGdzie(czas);
    raf = (widok === "obrot" || widok === "gdzie") ? requestAnimationFrame(petla) : 0;
  }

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
    plotno.classList.toggle("widoczne", widok === "obrot" || widok === "gdzie");
    plotno.classList.toggle("chwytak", widok === "obrot");
    wskazowka.hidden = widok !== "obrot";
    podpis.textContent = widok === "liczby" ? "Dane: NASA, STScI" : widok === "skala" ? "Modele 3D: NASA" : widok === "wideo" || widok === "obrot" ? "Animacja: NASA, Goddard Space Flight Center" : widok === "gdzie" ? "Ruch przyspieszony: 1 s = 1 doba" : "";
    $("#tk-3d").hidden = widok !== "skala";
    if (window.SKALA3D) { if (widok === "skala") window.SKALA3D.start($("#tk-3d")); else window.SKALA3D.stop(); }
    if (widok === "obrot") { OB.bezczynny = 2.5; }
    if (!malyRuch && !raf && (widok === "obrot" || widok === "gdzie")) { ostatni = 0; raf = requestAnimationFrame(petla); }
    else rysuj();
  }
  function schowaj() {
    if (!aktywny) return;
    aktywny = false; widok = "";
    kont.classList.remove("widoczne");
    filmy.forEach((f) => f.pause());
    if (window.SKALA3D) window.SKALA3D.stop();
    cancelAnimationFrame(raf); raf = 0;
    setTimeout(() => { if (!aktywny) kont.hidden = true; }, 700);
  }

  window.addEventListener("resize", () => { if (aktywny) uloz(); });
  // panel chowany i pokazywany zmienia wolną część ekranu
  new MutationObserver(() => { if (aktywny) setTimeout(uloz, 470); }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("visibilitychange", () => {
    if (!aktywny || widok !== "wideo") return;
    const f = filmy[przod]; if (document.hidden) f.pause(); else if (!malyRuch) f.play().catch(() => {});
  });

  window.TELESKOPY = { pokaz, schowaj, obszar };
})();
