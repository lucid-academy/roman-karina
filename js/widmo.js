/* Światło i widmo – nakładka w części „Kolory”.
   Widoki: "widmo" (pasek widma i zasięg teleskopów), "oko" (dlaczego z bliska mgławica byłaby szara),
   "filtry" (kolorowy obraz z czarno-białych zdjęć), "gwiazdy" (skład gwiazd z linii widmowych).
   WIDMO.pokaz(k), WIDMO.schowaj(). */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const kont = $("#widmo"), kadr = $("#wd-kadr"), podpis = $("#wd-podpis");
  const malyRuch = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MINI = "kafle/miniatura.jpg";
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const liczba = (x, m) => x.toLocaleString("pl-PL", { minimumFractionDigits: m, maximumFractionDigits: m });
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  let aktywny = false, widok = "", raf = 0, t0 = 0, dpr = 1, sf = 1;   // sf: mniejsze napisy na wąskim płótnie
  const W = {};                               // zbudowane widoki

  // kolor światła widzialnego (nm → rgb); poza 380–750 nm brak koloru
  function kolorFali(nm) {
    let r = 0, g = 0, b = 0;
    if (nm < 380 || nm > 750) return null;
    if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
    else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
    else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
    const f = nm < 420 ? 0.3 + 0.7 * (nm - 380) / 40 : nm > 700 ? 0.3 + 0.7 * (750 - nm) / 50 : 1;
    return [r, g, b].map((c) => Math.round(255 * Math.pow(c * f, 0.8)));
  }
  function plotnoDo(c) {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const r = c.getBoundingClientRect(), w = Math.max(10, Math.round(r.width * dpr)), h = Math.max(10, Math.round(r.height * dpr));
    sf = clamp(r.width / 760, 0.72, 1);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    return c.getContext("2d");
  }
  function napis(ctx, txt, x, y, o = {}) {
    const fs = Math.round((o.fs || 12) * dpr * sf);
    ctx.font = `${o.waga || 600} ${fs}px ${o.font || '"JetBrains Mono", ui-monospace, monospace'}`;
    ctx.textAlign = o.align || "center"; ctx.textBaseline = o.baza || "middle";
    ctx.fillStyle = o.kolor || "#F4F0FF"; ctx.fillText(txt, x, y);
  }

  /* ---------- 1. Widmo światła i zasięg teleskopów ---------- */
  const L0 = 0.1, L1 = 30;                    // µm, skala logarytmiczna
  const ZASIEG = [
    { n: "oko", od: 0.38, do: 0.75, k: "#F4F0FF" },
    { n: "Hubble", od: 0.1, do: 1.7, k: "#F791CA" },
    { n: "Roman", od: 0.48, do: 2.3, k: "#C9A6FF" },
    { n: "Webb", od: 0.6, do: 28.5, k: "#3DE3F0" }
  ];
  const FILTRY = [["F062", 0.48, 0.76], ["F087", 0.76, 0.98], ["F106", 0.93, 1.19], ["F129", 1.13, 1.45], ["F158", 1.38, 1.77], ["F184", 1.68, 2.0], ["F213", 1.95, 2.3]];
  function opisFali(l) {
    if (l < 0.38) return "ultrafiolet – oko go nie widzi; z tej trójki widzi go tylko Hubble";
    if (l < 0.45) return "fiolet i niebieski – najkrótsze fale, które widzimy";
    if (l < 0.5) return "niebieski";
    if (l < 0.57) return "zielony – na te fale oko jest najczulsze";
    if (l < 0.62) return "żółty i pomarańczowy";
    if (l < 0.75) return Math.abs(l - 0.656) < 0.02 ? "czerwony – tak świeci wodór w mgławicach (0,656 µm)" : "czerwony – najdłuższe fale, które widzimy";
    if (l < 2.3) return "bliska podczerwień – oko jej nie widzi; łatwiej niż światło przechodzi przez pył";
    if (l < 5) return "podczerwień – za długa dla Romana; widzi ją Webb";
    return "średnia podczerwień – ciepło pyłu i gazu; z tej trójki widzi ją tylko Webb";
  }
  function budujWidmo() {
    const v = el("div", "wd-widok wd-widmo");
    v.innerHTML = `<canvas class="wd-plotno" aria-label="Widmo światła: od ultrafioletu po podczerwień, z zasięgiem oka i teleskopów"></canvas>
      <div class="wd-dol"><p class="wd-odczyt"><b></b><span></span></p>
      <input class="wd-suwak" type="range" min="0" max="1000" value="500" aria-label="Długość fali"></div>`;
    const st = { v, c: $("canvas", v), s: $("input", v), l: 0.656, recznie: false };
    const zLog = (u) => L0 * Math.pow(L1 / L0, u), naLog = (l) => Math.log(l / L0) / Math.log(L1 / L0);
    st.ustaw = (l, zSuwaka) => {
      st.l = clamp(l, L0, L1);
      if (!zSuwaka) st.s.value = String(Math.round(naLog(st.l) * 1000));
      const kto = ZASIEG.filter((z) => st.l >= z.od && st.l <= z.do).map((z) => z.n);
      $(".wd-odczyt b", v).textContent = `${liczba(st.l, st.l < 1 ? 3 : st.l < 10 ? 2 : 1)} µm`;
      $(".wd-odczyt span", v).textContent = `${opisFali(st.l)}. ${kto.length ? "Widzi: " + kto.join(", ") + "." : ""}`;
    };
    st.s.addEventListener("input", () => { st.recznie = true; st.ustaw(zLog(Number(st.s.value) / 1000), true); });
    const zKursora = (e) => {
      const r = st.c.getBoundingClientRect(), pad = 0.04 * r.width;
      st.recznie = true; st.ustaw(zLog(clamp((e.clientX - r.left - pad) / (r.width - 2 * pad), 0, 1)));
    };
    st.c.addEventListener("pointerdown", (e) => { zKursora(e); st.c.setPointerCapture(e.pointerId); });
    st.c.addEventListener("pointermove", (e) => { if (e.buttons) zKursora(e); });
    st.rysuj = (t) => {
      const ctx = plotnoDo(st.c), w = st.c.width, h = st.c.height, pad = 0.04 * w;
      const x = (l) => pad + naLog(l) * (w - 2 * pad);
      ctx.clearRect(0, 0, w, h);
      // automatyczny przegląd przy wejściu: od fioletu do 2,3 µm, potem wodór
      if (!st.recznie && !malyRuch) {
        const u = t - 0.8;
        if (u > 0 && u < 8) st.ustaw(0.38 * Math.pow(2.3 / 0.38, (1 - Math.cos(Math.PI * u / 8)) / 2));
        else if (u >= 8 && u < 10) st.ustaw(2.3 * Math.pow(0.656 / 2.3, (1 - Math.cos(Math.PI * (u - 8) / 2)) / 2));
      }
      const l = st.l, kol = kolorFali(l * 1000), kStr = kol ? `rgb(${kol})` : "rgba(244,240,255,.55)";
      // fala
      const yF = h * 0.17, A = h * 0.085, okres = clamp(26 * Math.pow(l / 0.5, 0.55), 12, 170) * dpr, faza = malyRuch ? 0 : t * 2.2;
      ctx.lineWidth = 3 * dpr; ctx.strokeStyle = kStr; ctx.setLineDash(kol ? [] : [6 * dpr, 6 * dpr]);
      ctx.beginPath();
      for (let px = pad; px <= w - pad; px += 2) { const y = yF + Math.sin((px / okres) * Math.PI * 2 - faza) * A; if (px === pad) ctx.moveTo(px, y); else ctx.lineTo(px, y); }
      ctx.stroke(); ctx.setLineDash([]);
      napis(ctx, kol ? "fala, którą widzimy jako kolor" : "fala niewidzialna dla oka", w / 2, Math.max(9 * dpr, yF - A - 16 * dpr), { kolor: "#C9A6FF", fs: 14 });
      // pasek widma
      const y0 = h * 0.36, y1 = h * 0.48;
      for (let px = Math.floor(pad); px < w - pad; px++) {
        const lx = zLog((px - pad) / (w - 2 * pad)), c = kolorFali(lx * 1000);
        ctx.fillStyle = c ? `rgb(${c})` : lx < 0.38 ? "rgba(90,70,140,.55)" : `rgba(${Math.round(120 - 60 * naLog(lx))},40,${Math.round(40 + 10 * naLog(lx))},.6)`;
        ctx.fillRect(px, y0, 1.5, y1 - y0);
      }
      ctx.strokeStyle = "rgba(244,240,255,.35)"; ctx.lineWidth = 1; ctx.strokeRect(pad, y0, w - 2 * pad, y1 - y0);
      [0.1, 0.2, 0.5, 1, 2, 5, 10, 20].forEach((v2) => { ctx.fillStyle = "rgba(244,240,255,.5)"; ctx.fillRect(x(v2), y1, 1, 5 * dpr); napis(ctx, liczba(v2, v2 < 1 ? 1 : 0), x(v2), y1 + 15 * dpr, { kolor: "#a89fc4", fs: 12, waga: 400 }); });
      napis(ctx, "µm", w - pad, y1 + 15 * dpr, { kolor: "#a89fc4", fs: 12, align: "right", waga: 400 });
      napis(ctx, "ultrafiolet", x(0.19), y0 - 12 * dpr, { kolor: "#b9a6ff", fs: 13 });
      napis(ctx, "widzialne", x(0.53), y0 - 12 * dpr, { kolor: "#F4F0FF", fs: 13 });
      napis(ctx, "podczerwień", x(3.2), y0 - 12 * dpr, { kolor: "#ff9a8a", fs: 13 });
      // zasięg oka i teleskopów
      const wys = Math.min(22 * dpr, h * 0.075), odst = wys * 1.45, yz = h * 0.6;
      ZASIEG.forEach((z, i) => {
        const yy = yz + i * odst, xa = x(z.od), xb = x(z.do);
        ctx.fillStyle = z.k + "33"; ctx.strokeStyle = z.k; ctx.lineWidth = 1.5 * dpr;
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(xa, yy, xb - xa, wys, wys / 2); else ctx.rect(xa, yy, xb - xa, wys); ctx.fill(); ctx.stroke();
        napis(ctx, z.n, xa > pad + 90 * dpr ? xa - 8 * dpr : xb + 8 * dpr, yy + wys / 2, { kolor: z.k, fs: 14, align: xa > pad + 90 * dpr ? "right" : "left" });
        if (z.n === "Roman") FILTRY.forEach(([n, a, b], j) => {
          ctx.fillStyle = "rgba(201,166,255,.55)"; ctx.fillRect(x(a) + 1, yy + 3 * dpr, x(b) - x(a) - 2, wys - 6 * dpr);
          if (w > 700 * dpr) napis(ctx, n, (x(a) + x(b)) / 2, yy - 8 * dpr + (j % 2) * (wys + 16 * dpr), { kolor: "#d8c8ff", fs: 10, waga: 400 });
        });
      });
      // kursor
      const xc = x(l);
      ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 2 * dpr; ctx.setLineDash([4 * dpr, 4 * dpr]);
      ctx.beginPath(); ctx.moveTo(xc, y0 - 4 * dpr); ctx.lineTo(xc, yz + 4 * odst); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = kStr; ctx.beginPath(); ctx.arc(xc, (y0 + y1) / 2, 7 * dpr, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2 * dpr; ctx.stroke();
    };
    st.ustaw(0.656);
    return st;
  }

  /* ---------- 2. Dlaczego z bliska mgławica byłaby szara ---------- */
  function budujOko() {
    const v = el("div", "wd-widok wd-oko");
    v.innerHTML = `<div class="wd-obraz"><img src="${MINI}" alt="Fragment zdjęcia Mgławicy Carina z Teleskopu Romana"><div class="wd-zmierzch"></div><p class="wd-pod-obrazem"></p></div>
      <div class="wd-boczny">
        <div class="wd-miernik" data-m="czopki"><b>Czopki</b><small>widzą kolory, ale potrzebują dużo światła</small><i><span></span></i></div>
        <div class="wd-miernik" data-m="preciki"><b>Pręciki</b><small>czułe na słabe światło, ale nie widzą kolorów</small><i><span></span></i></div>
        <ol class="wd-etapy">
          <li>Z bliska mgławica nie robi się jaśniejsza – tylko większa.</li>
          <li>W słabym świetle oko przełącza się na pręciki i traci kolory.</li>
          <li>Większość światła z tego zdjęcia to podczerwień – oko jej nie widzi.</li>
        </ol>
      </div>
      <label class="wd-suwak-oko"><span>zdjęcie Romana</span><input type="range" min="0" max="100" value="0" aria-label="Od zdjęcia Romana do widoku okiem"><span>oko przy mgławicy</span></label>`;
    const st = { v, s: $("input", v), p: 0, recznie: false };
    st.ustaw = (p, zSuwaka) => {
      st.p = clamp(p, 0, 1);
      if (!zSuwaka) st.s.value = String(Math.round(st.p * 100));
      const img = $("img", v);
      img.style.filter = `brightness(${(1 - 0.8 * st.p).toFixed(3)}) saturate(${Math.max(0, 1 - 1.5 * st.p).toFixed(3)}) contrast(${(1 - 0.3 * st.p).toFixed(3)})`;
      $(".wd-zmierzch", v).style.opacity = (0.35 * clamp((st.p - 0.45) / 0.55, 0, 1)).toFixed(3);
      $('[data-m="czopki"] span', v).style.width = (100 * clamp(1 - 1.6 * st.p, 0, 1)).toFixed(1) + "%";
      $('[data-m="preciki"] span', v).style.width = (100 * clamp((st.p - 0.12) / 0.5, 0, 1)).toFixed(1) + "%";
      v.querySelectorAll(".wd-etapy li").forEach((li, i) => li.classList.toggle("wl", st.p >= [0.2, 0.5, 0.8][i]));
      $(".wd-pod-obrazem", v).textContent = st.p < 0.5 ? "Zdjęcie Romana: długie naświetlanie, podczerwień zamieniona na kolory" : "Mniej więcej tak widziałoby to oko: szarawa poświata (symulacja)";
    };
    st.s.addEventListener("input", () => { st.recznie = true; st.ustaw(Number(st.s.value) / 100, true); });
    st.rysuj = (t) => { if (!st.recznie && !malyRuch) { const u = clamp((t - 1.5) / 9, 0, 1); st.ustaw((1 - Math.cos(Math.PI * u)) / 2); } };
    st.ustaw(malyRuch ? 1 : 0);
    return st;
  }

  /* ---------- 3. Po co tyle filtrów: składanie kolorów ---------- */
  function budujFiltry() {
    const v = el("div", "wd-widok wd-filtry");
    const KAN = [["b", "F062 + F087", "najkrótsze fale → niebieski"], ["g", "F106 + F129", "średnie → zielony"], ["r", "F158 + F184 + F213", "najdłuższe → czerwony"]];
    v.innerHTML = `<div class="wd-trzy">${KAN.map(([k, f, o]) => `<figure class="wd-kanal" data-k="${k}"><div class="wd-ramka"><img class="szary" src="${MINI}" alt=""><img class="barwa" src="${MINI}" alt=""></div><figcaption><b>${f}</b><span>${o}</span></figcaption></figure>`).join("")}</div>
      <div class="wd-wynik"><div class="wd-ramka duza"><img class="bez-filtra" src="${MINI}" alt="">${KAN.map(([k]) => `<img class="warstwa w-${k}" src="${MINI}" alt="">`).join("")}<span class="wd-plus"></span></div>
      <p class="wd-rachunek">7 filtrów × 3 ujęcia × 18 detektorów = <b>378</b> czarno-białych obrazów z detektorów</p></div>`;
    const st = { v, etap: -1 };
    const ETAPY = ["u góry: zdjęcia przez trzy zestawy filtrów · tu: bez filtrów, sama jasność", "każdy kanał dostaje umowny kolor", "niebieski", "+ zielony", "+ czerwony = obraz kolorowy"];
    st.rysuj = (t) => {
      const e = malyRuch ? 4 : Math.min(4, Math.floor(((t - 0.5) % 13) / 1.7));
      if (e === st.etap) return;
      st.etap = e; v.dataset.etap = String(Math.max(0, e));
      $(".wd-plus", v).textContent = e <= 0 && kont.classList.contains("wd-waski") ? "bez filtrów: sama jasność, bez kolorów" : ETAPY[Math.max(0, e)];
    };
    return st;
  }

  /* ---------- 4. Z czego są gwiazdy: linie widmowe ---------- */
  const PIERW = {
    H: { n: "Wodór", k: "#ff6b8a", l: [656.3, 486.1, 434.0, 410.2] },
    He: { n: "Hel", k: "#ffd27a", l: [667.8, 587.6, 501.6, 471.3, 468.6, 447.1, 402.6] },
    Na: { n: "Sód", k: "#ffb14a", l: [589.0, 589.6] },
    Ca: { n: "Wapń", k: "#9fe3ee", l: [393.4, 396.8, 422.7] },
    Fe: { n: "Żelazo", k: "#c9a6ff", l: [532.8, 527.0, 516.9, 495.8, 438.4, 430.8] },
    Mg: { n: "Magnez", k: "#7cf0a8", l: [518.4, 517.3, 516.7] }
  };
  const GWIAZDY = {
    slonce: { n: "Słońce", opis: "żółta gwiazda, ok. 5500 °C na powierzchni", T: 5800, jest: { H: 0.55, Na: 0.9, Ca: 1, Fe: 0.55, Mg: 0.8 } },
    goraca: { n: "gorąca gwiazda", opis: "niebieska gwiazda jak te w Mgławicy Carina, ok. 30 000 °C", T: 30000, jest: { H: 0.9, He: 0.65 } }
  };
  function budujGwiazdy() {
    const v = el("div", "wd-widok wd-gwiazdy");
    v.innerHTML = `<canvas class="wd-plotno" aria-label="Widmo gwiazdy z ciemnymi liniami pierwiastków"></canvas>
      <div class="wd-sterowanie">
        <div class="wd-wybor" role="group" aria-label="Gwiazda">${Object.entries(GWIAZDY).map(([id, g]) => `<button type="button" data-gw="${id}">${g.n === "Słońce" ? "Słońce" : "Gorąca gwiazda z Mgławicy Carina"}</button>`).join("")}</div>
        <div class="wd-pierw" role="group" aria-label="Pierwiastki">${Object.entries(PIERW).map(([id, p]) => `<button type="button" data-pw="${id}" style="--k:${p.k}"><b>${id}</b>${p.n}</button>`).join("")}</div>
        <p class="wd-werdykt" aria-live="polite">Kliknij pierwiastek, żeby przyłożyć jego linie z laboratorium do widma gwiazdy.</p>
      </div>`;
    const st = { v, c: $("canvas", v), gw: "slonce", wl: new Set() };
    const odswiez = () => {
      v.querySelectorAll("[data-gw]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.gw === st.gw)));
      v.querySelectorAll("[data-pw]").forEach((b) => b.setAttribute("aria-pressed", String(st.wl.has(b.dataset.pw))));
      const g = GWIAZDY[st.gw], wyn = [...st.wl].map((id) => (g.jest[id] ? `✓ ${PIERW[id].n}: linie pasują – jest w tej gwieździe` : `✗ ${PIERW[id].n}: takich linii tu nie ma`));
      $(".wd-werdykt", v).textContent = wyn.length ? wyn.join(" · ") : `${g.n[0].toUpperCase() + g.n.slice(1)}: ${g.opis}. Kliknij pierwiastek, żeby przyłożyć jego linie z laboratorium.`;
    };
    v.addEventListener("click", (e) => {
      const g = e.target.closest("[data-gw]"), p = e.target.closest("[data-pw]");
      if (g) { st.gw = g.dataset.gw; odswiez(); }
      if (p) { const id = p.dataset.pw; if (st.wl.has(id)) st.wl.delete(id); else st.wl.add(id); odswiez(); }
    });
    const planck = (nm, T) => 1 / (Math.pow(nm, 5) * (Math.exp(1.4388e7 / (nm * T)) - 1));
    st.rysuj = () => {
      const ctx = plotnoDo(st.c), w = st.c.width, h = st.c.height, g = GWIAZDY[st.gw];
      ctx.clearRect(0, 0, w, h);
      const zwarty = w / dpr < 520, pad = 0.05 * w, xs0 = zwarty ? pad + 34 * dpr : Math.max(pad, w * 0.3), xs1 = w - pad, ys0 = h * (zwarty ? 0.36 : 0.42), ys1 = h * (zwarty ? 0.72 : 0.7);
      const x = (nm) => xs0 + (nm - 380) / 370 * (xs1 - xs0);
      // gwiazda, promień światła i pryzmat (na wąskim ekranie pomijane)
      if (!zwarty) {
      const gx = pad + 8 * dpr, gy = h * 0.3, px = Math.min(xs0 - 50 * dpr, w * 0.2), py = h * 0.3, r = Math.min(h * 0.14, 38 * dpr);
      const gr = ctx.createRadialGradient(gx, gy, 0, gx, gy, 16 * dpr);
      gr.addColorStop(0, g.T > 10000 ? "#e6f0ff" : "#fff3d0"); gr.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(gx, gy, 16 * dpr, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 3 * dpr; ctx.beginPath(); ctx.moveTo(gx + 10 * dpr, gy); ctx.lineTo(px - r * 0.45, py); ctx.stroke();
      const wierzch = [[px, py - r], [px + r * 0.9, py + r * 0.6], [px - r * 0.9, py + r * 0.6]];
      // wachlarz kolorów od pryzmatu do paska
      const wyj = [px + r * 0.3, py + r * 0.05];
      const grad = ctx.createLinearGradient(xs0, 0, xs1, 0);
      for (let i = 0; i <= 10; i++) { const c = kolorFali(380 + i * 37); grad.addColorStop(i / 10, `rgba(${c},.28)`); }
      ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(wyj[0], wyj[1]); ctx.lineTo(xs1, ys0); ctx.lineTo(xs0, ys0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(200,220,255,.12)"; ctx.strokeStyle = "rgba(220,235,255,.8)"; ctx.lineWidth = 1.5 * dpr;
      ctx.beginPath(); wierzch.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); ctx.stroke();
      napis(ctx, "pryzmat", px, py + r * 0.6 + 16 * dpr, { kolor: "#a89fc4", fs: 12, waga: 400 });
      napis(ctx, g.n === "Słońce" ? "Słońce" : "gorąca gwiazda", gx, gy - 26 * dpr, { kolor: "#F4F0FF", fs: 13, align: "left" });
      }
      // widmo ciągłe (jasność wg prawa Plancka) z ciemnymi liniami
      let mx = 0; for (let nm = 380; nm <= 750; nm += 5) mx = Math.max(mx, planck(nm, g.T));
      for (let xx = Math.floor(xs0); xx < xs1; xx++) {
        const nm = clamp(380 + (xx - xs0) / (xs1 - xs0) * 370, 380, 750), c = kolorFali(nm), f = 0.35 + 0.65 * planck(nm, g.T) / mx;
        ctx.fillStyle = `rgb(${c.map((v2) => Math.round(v2 * f))})`; ctx.fillRect(xx, ys0, 1.5, ys1 - ys0);
      }
      Object.entries(g.jest).forEach(([id, sila]) => PIERW[id].l.forEach((nm) => {
        ctx.fillStyle = `rgba(0,0,0,${(0.4 + 0.55 * sila).toFixed(2)})`; const sz = (1.2 + 2.6 * sila) * dpr; ctx.fillRect(x(nm) - sz / 2, ys0, sz, ys1 - ys0);
      }));
      ctx.strokeStyle = "rgba(244,240,255,.3)"; ctx.lineWidth = 1; ctx.strokeRect(xs0, ys0, xs1 - xs0, ys1 - ys0);
      [400, 500, 600, 700].forEach((nm) => napis(ctx, `${nm} nm`, x(nm), ys1 + 16 * dpr, { kolor: "#a89fc4", fs: 12, waga: 400 }));
      // linie z laboratorium dla włączonych pierwiastków
      [...st.wl].forEach((id, i) => {
        const p = PIERW[id], yy = ys0 - (10 + i * 12) * dpr;
        p.l.forEach((nm) => { ctx.fillStyle = p.k; ctx.fillRect(x(nm) - 1.5 * dpr, yy - 5 * dpr, 3 * dpr, 10 * dpr); ctx.globalAlpha = 0.6; ctx.fillRect(x(nm) - 0.75 * dpr, yy, 1.5 * dpr, ys1 - yy + 6 * dpr); ctx.globalAlpha = 1; });
        napis(ctx, zwarty ? id : `${id} ${p.n}`, xs0 - 8 * dpr, yy, { kolor: p.k, fs: 12, align: "right" });
      });
    };
    odswiez();
    return st;
  }

  /* ---------- przełączanie widoków ---------- */
  const BUDUJ = { widmo: budujWidmo, oko: budujOko, filtry: budujFiltry, gwiazdy: budujGwiazdy };
  const PODPIS = { widmo: "Zakresy: NASA, STScI · schemat w skali logarytmicznej", oko: "Zdjęcie: NASA, Roman · symulacja widzenia w słabym świetle", filtry: "Zdjęcie: NASA, Roman · kanały wydzielone z gotowego obrazu", gwiazdy: "Linie widmowe: dane laboratoryjne · widma uproszczone" };
  function uloz() {
    if (!aktywny || !window.TELESKOPY) return;
    const o = window.TELESKOPY.obszar();
    Object.assign(kadr.style, { left: o.x + "px", top: o.y + "px", width: o.w + "px", height: o.h + "px" });
    kont.classList.toggle("wd-waski", o.w < 620);
  }
  function petla(now) {
    if (!aktywny) { raf = 0; return; }
    const st = W[widok], t = (now - t0) / 1000;
    if (st && st.rysuj) st.rysuj(t);
    raf = requestAnimationFrame(petla);
  }
  function pokaz(k) {
    const nowy = !aktywny;
    aktywny = true; kont.hidden = false;
    if (nowy) requestAnimationFrame(() => kont.classList.add("widoczne"));
    widok = k.widok;
    if (!W[widok] && BUDUJ[widok]) { W[widok] = BUDUJ[widok](); kadr.appendChild(W[widok].v); }
    Object.entries(W).forEach(([n, st]) => { st.v.hidden = n !== widok; });
    const st = W[widok];
    if (st) { st.recznie = false; if (st.etap != null) st.etap = -1; }
    podpis.textContent = PODPIS[widok] || "";
    uloz();
    t0 = performance.now();
    if (!raf) raf = requestAnimationFrame(petla);
  }
  function schowaj() {
    if (!aktywny) return;
    aktywny = false; widok = "";
    kont.classList.remove("widoczne");
    cancelAnimationFrame(raf); raf = 0;
    setTimeout(() => { if (!aktywny) kont.hidden = true; }, 700);
  }
  window.addEventListener("resize", uloz);
  new MutationObserver(() => { if (aktywny) setTimeout(uloz, 480); }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  window.WIDMO = { pokaz, schowaj };
})();
