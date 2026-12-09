/* Dźwięk tła generowany na bieżąco w przeglądarce (Web Audio), bez plików audio.

   Zasada jak w ambientowych utworach Briana Eno: kilka cichych głosów gra po jednej nucie w pętlach o różnych
   długościach (19,7 s, 23,3 s, 29,9 s…). Pętle rozjeżdżają się względem siebie, więc układ dźwięków ciągle się
   zmienia i nie powtarza. Nuty pochodzą ze skali pentatonicznej bez półtonów (d, e, g, a, c), więc nic nie zgrzyta.
   Pod spodem cichy, oddychający bas, który co ok. 40 s łagodnie zmienia podstawę (D, B, G, A): te same nuty
   brzmią wtedy raz spokojnie, raz tajemniczo. Rzadko pojawia się wysoki, miękki ton („gwiazda”). Wszystko przez
   długi, ciemny pogłos. Brak ostrych ataków, ślizgów wysokości i szumu.

   AMBIENT.utworz(ctx, wyjscie) zwraca obiekt z metodami:
     zaplanuj(od, do)      – rozpisuje nuty na odcinek czasu zegara audio (wywoływane co sekundę z wyprzedzeniem),
     wznow(t)              – ustawia kolejne nuty od chwili t (po wyciszeniu),
     natezenie(x, tc)      – 0–1: jasność i gęstość (w czasie odjazdu kamery rośnie do 1),
     sygnal(dobrze)        – krótki, miękki dźwięk odpowiedzi w quizie. */
(function () {
  "use strict";

  // głosy: [częstotliwość Hz, długość pętli s, panorama, pierwsze wejście s]
  const GLOSY = [
    [220.00, 19.7, -0.35, 0.6],    // a
    [293.66, 23.3, 0.30, 4.5],     // d1
    [329.63, 29.9, -0.15, 11],     // e1
    [392.00, 31.7, 0.45, 16],      // g1
    [261.63, 37.1, -0.50, 8],      // c1
    [440.00, 41.9, 0.15, 22],      // a1
    [146.83, 47.3, 0.00, 2.5]      // d
  ];
  // podstawy basu: [częstotliwość, udział]
  const PODSTAWY = [
    [[73.42, 0.55], [110.00, 0.28], [146.83, 0.14]],                  // D
    [[58.27, 0.50], [87.31, 0.28], [116.54, 0.20], [174.61, 0.07]],   // B
    [[98.00, 0.50], [146.83, 0.26], [196.00, 0.10]],                  // G
    [[55.00, 0.50], [82.41, 0.28], [110.00, 0.20], [164.81, 0.07]]    // A
  ];
  const GWIAZDY = [587.33, 659.25, 783.99, 880.00, 1174.66];
  const ZMIANA = 38;   // co ile sekund bas zmienia podstawę

  // pogłos: ogon szumu, który z czasem ciemnieje i cichnie
  function impuls(ctx, sek) {
    const sr = ctx.sampleRate, n = Math.floor(sr * sek), b = ctx.createBuffer(2, n, sr), wejscie = sr * 0.03;
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      let lp = 0, lp2 = 0;
      for (let i = 0; i < n; i++) {
        const t = i / n, k = 0.3 + 0.62 * t;
        lp = lp * k + (Math.random() * 2 - 1) * (1 - k);
        lp2 = lp2 * 0.6 + lp * 0.4;
        d[i] = lp2 * Math.pow(1 - t, 2.2) * (i < wejscie ? i / wejscie : 1);
      }
    }
    return b;
  }

  function utworz(ctx, wyjscie) {
    const panorama = (wartosc) => {
      if (!ctx.createStereoPanner) return null;
      const p = ctx.createStereoPanner(); p.pan.value = wartosc; return p;
    };
    // tor główny: barwa (filtr) → łagodna kompresja → wyjście
    const barwa = ctx.createBiquadFilter(); barwa.type = "lowpass"; barwa.frequency.value = 2000; barwa.Q.value = 0.45;
    const komp = ctx.createDynamicsCompressor();
    komp.threshold.value = -26; komp.knee.value = 24; komp.ratio.value = 2.2; komp.attack.value = 0.25; komp.release.value = 1;
    barwa.connect(komp); komp.connect(wyjscie);
    const pogl = ctx.createConvolver(); pogl.buffer = impuls(ctx, 9.5);
    const mokry = ctx.createGain(); mokry.gain.value = 0.85; pogl.connect(mokry); mokry.connect(barwa);
    const suchy = ctx.createGain(); suchy.gain.value = 0.5; suchy.connect(barwa);

    // nuty
    const glosyBus = ctx.createGain(); glosyBus.gain.value = 0.8;
    glosyBus.connect(suchy); glosyBus.connect(pogl);
    // bas: miękki, przefiltrowany, lekko „oddycha”
    const basFiltr = ctx.createBiquadFilter(); basFiltr.type = "lowpass"; basFiltr.frequency.value = 360; basFiltr.Q.value = 0.4;
    const basBus = ctx.createGain(); basBus.gain.value = 0.17;
    const basPogl = ctx.createGain(); basPogl.gain.value = 0.25;
    basFiltr.connect(basBus); basBus.connect(suchy); basBus.connect(basPogl); basPogl.connect(pogl);
    const oddech = ctx.createOscillator(), oddechG = ctx.createGain();
    oddech.frequency.value = 0.043; oddechG.gain.value = 0.04; oddech.connect(oddechG); oddechG.connect(basBus.gain); oddech.start();
    // gwiazdy: prawie wyłącznie w pogłosie
    const gwBus = ctx.createGain(); gwBus.gain.value = 1;
    const gwSuchy = ctx.createGain(); gwSuchy.gain.value = 0.12;
    gwBus.connect(pogl); gwBus.connect(gwSuchy); gwSuchy.connect(barwa);

    const stan = { nat: 0.45, nast: GLOSY.map((g) => g[3]), podstawa: -1, nastPodstawa: 0, basTeraz: null, nastGwiazda: 9 };

    function nuta(t, f, pan, glosnosc) {
      const atak = 2.6 + Math.random() * 1.4, trwa = 1.2 + Math.random() * 1.6, zanik = 7 + Math.random() * 3;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(glosnosc, t + atak);
      g.gain.setValueAtTime(glosnosc, t + atak + trwa);
      g.gain.setTargetAtTime(0, t + atak + trwa, zanik / 4);
      const koniec = t + atak + trwa + zanik * 1.3;
      const harm = 0.05 + 0.13 * stan.nat;
      const czesci = [["sine", 1, 0, 1], ["triangle", 1, -5, 0.22], ["sine", 2, 3, harm]];
      for (const [typ, m, odstr, a] of czesci) {
        const o = ctx.createOscillator(); o.type = typ; o.frequency.value = f * m; o.detune.value = odstr;
        const ga = ctx.createGain(); ga.gain.value = a; o.connect(ga); ga.connect(g);
        o.start(t); o.stop(koniec);
      }
      const p = panorama(pan);
      if (p) { g.connect(p); p.connect(glosyBus); } else g.connect(glosyBus);
    }

    function gwiazda(t) {
      const f = GWIAZDY[Math.floor(Math.random() * GWIAZDY.length)];
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.018 + 0.01 * stan.nat, t + 0.45);
      g.gain.setTargetAtTime(0, t + 0.6, 1.5);
      const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = f; o.connect(g);
      o.start(t); o.stop(t + 9);
      const p = panorama(Math.random() * 1.2 - 0.6);
      if (p) { g.connect(p); p.connect(gwBus); } else g.connect(gwBus);
    }

    function bas(t, nr) {
      const gc = ctx.createGain(); gc.gain.setValueAtTime(0, t);
      gc.gain.setTargetAtTime(1, t + 0.8, 2.6);
      gc.connect(basFiltr);
      const oscy = PODSTAWY[nr].map(([f, a], i) => {
        const o = ctx.createOscillator(); o.type = i === 0 ? "sine" : "triangle"; o.frequency.value = f;
        o.detune.value = i % 2 ? 3 : -2;
        const ga = ctx.createGain(); ga.gain.value = a * (i === 0 ? 1 : 0.8); o.connect(ga); ga.connect(gc);
        o.start(t); return o;
      });
      if (stan.basTeraz) {   // poprzednia podstawa gaśnie, zanim nowa się rozwinie
        const s = stan.basTeraz;
        s.gc.gain.cancelScheduledValues(t); s.gc.gain.setTargetAtTime(0, t, 2.2);
        s.oscy.forEach((o) => o.stop(t + 14));
      }
      stan.basTeraz = { gc, oscy };
    }

    return {
      zaplanuj(od, d) {
        GLOSY.forEach(([f, okres, pan], i) => {
          while (stan.nast[i] < d) {
            const t = stan.nast[i];
            // przy niskim natężeniu część nut milknie: rzadsza, spokojniejsza faktura
            if (t >= od - 0.05 && Math.random() > 0.3 - 0.22 * stan.nat) nuta(Math.max(t, od), f, pan, 0.05 + (f < 200 ? 0.015 : 0));
            stan.nast[i] = t + okres;
          }
        });
        while (stan.nastPodstawa < d) {
          stan.podstawa = (stan.podstawa + 1) % PODSTAWY.length;
          bas(Math.max(stan.nastPodstawa, od), stan.podstawa);
          stan.nastPodstawa += ZMIANA;
        }
        while (stan.nastGwiazda < d) {
          if (stan.nastGwiazda >= od - 0.05) gwiazda(Math.max(stan.nastGwiazda, od));
          stan.nastGwiazda += (24 - 13 * stan.nat) * (0.6 + Math.random() * 0.8);
        }
      },
      wznow(t) {
        // kolejne nuty od chwili t; pierwsza szybko, żeby po kliknięciu od razu coś było słychać
        stan.nast = GLOSY.map((g, i) => t + (i === 0 ? 0.6 : g[3] * (0.5 + Math.random() * 0.5)));
        stan.nastPodstawa = Math.max(stan.nastPodstawa, t);
        stan.nastGwiazda = t + 8 + Math.random() * 6;
      },
      natezenie(x, tc) {
        stan.nat = Math.min(1, Math.max(0, x));
        const t = ctx.currentTime, v = stan.nat;
        barwa.frequency.setTargetAtTime(1400 + 2600 * v, t, tc);
        glosyBus.gain.setTargetAtTime(0.6 + 0.8 * v, t, tc);
        basFiltr.frequency.setTargetAtTime(300 + 160 * v, t, tc);
        basBus.gain.setTargetAtTime(0.15 + 0.07 * v, t, tc);
      },
      sygnal(dobrze) {
        const t = ctx.currentTime + 0.03;
        const nuty = dobrze ? [[440.00, 0], [659.25, 0.16]] : [[293.66, 0]];
        for (const [f, op] of nuty) {
          const g = ctx.createGain();
          g.gain.setValueAtTime(0, t + op);
          g.gain.linearRampToValueAtTime(dobrze ? 0.07 : 0.05, t + op + 0.04);
          g.gain.setTargetAtTime(0, t + op + 0.12, 0.55);
          const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = f; o.connect(g);
          const o2 = ctx.createOscillator(); o2.type = "triangle"; o2.frequency.value = f; const g2 = ctx.createGain(); g2.gain.value = 0.15;
          o2.connect(g2); g2.connect(g);
          [o, o2].forEach((x) => { x.start(t + op); x.stop(t + op + 4); });
          g.connect(gwBus); g.connect(suchy);
        }
      }
    };
  }

  window.AMBIENT = { utworz };
})();
