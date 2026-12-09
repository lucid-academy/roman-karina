# Mgławica Karina oczami Teleskopu Romana

Interaktywny pokaz jednego z pierwszych obrazów Kosmicznego Teleskopu Nancy Grace Roman (NASA, 7 grudnia 2026 r.): obrzeża Mgławicy Karina. Przygotowany przez Lucid Academy jako przykład dla nauczycieli – jak w kilka dni od publikacji nowych materiałów naukowych zrobić wizualizację pod własną lekcję.

Strona: https://lucid-academy.github.io/roman-karina/

## Części

- **Spacer po zdjęciu** – 10 punktów (8 z wycieczki NASA i 2 własne). Przy każdym: co to jest, dlaczego tak wygląda, jakie to duże, oraz rozwijane „dla dociekliwych”.
- **Skala** – podziałka w latach świetlnych, tarcze Księżyca, Układ Słoneczny w jednym pikselu, pola widzenia teleskopów, 18 detektorów kamery Romana i mozaika z trzech ujęć.
- **Filtry i kolory** – przełącznik kanałów obrazu (także czarno-biały, jak surowe zdjęcie), pasmo widma z filtrami Romana, porównanie z paletą Hubble'a (kolor = rodzaj gazu).
- **Od Hubble'a do Romana** – ten sam fragment (Kosmiczne Klify) na zdjęciach Hubble'a (2008), Webba (2022) i Romana (2026), powolny odjazd do pełnego obrazu (ok. 50 s, z licznikiem szerokości widoku) i położenie Eta Carinae.
- **Trzy teleskopy** – Hubble, Webb i Roman: zapętlone animacje NASA, Roman do obracania (120 klatek z animacji 360°), modele 3D w prawdziwej skali obok człowieka, schemat „Gdzie są teraz?” (orbita Hubble'a, L2).
- **Życie gwiazd** – 8 animowanych etapów: obłok, protogwiazda, zapłon, gromada, rola masy, koniec gwiazdy takiej jak Słońce, supernowa, obieg pierwiastków. Każdy etap prowadzi do miejsca na zdjęciu Romana, gdzie widać coś podobnego. Animacje są schematem, nie zachowują skali.

- **Jak to powstało** – oś czasu od publikacji NASA do pokazu, materiały i narzędzia, pięć kroków dla nauczyciela.

W każdym kroku: krótkie zdanie na początek, jedna duża liczba, pytanie „Zgadnij” z wyjaśnieniem i rozwijane „Dla dociekliwych”.

## Sterowanie

→, spacja, PageDown – dalej · ←, PageUp – wstecz · Home / End – początek / koniec · T – ukryj tekst · B – wygaszenie ekranu · F – pełny ekran · M – dźwięk · Q – link i kod QR do bieżącego widoku. Działa z typowym pilotem do prezentacji.

## Dźwięk

Dźwięk tła jest generowany na bieżąco w przeglądarce (Web Audio), nie jest nagraniem z kosmosu. Włącza się po pierwszym kliknięciu lub naciśnięciu klawisza; M albo przycisk „Dźwięk” go wycisza, a wybór jest zapamiętywany.

## Bez internetu

Całość działa także otwarta z dysku lub pendrive'a: wystarczy skopiować folder i otworzyć `index.html` w przeglądarce. Wyjątkiem są modele 3D (przeglądarka nie wczytuje ich z dysku). Kod QR zawsze prowadzi do wersji na GitHub Pages.

## Źródła obrazów

- Roman: NASA, STScI, Caltech/IPAC; obróbka: Joseph DePasquale (STScI), Alyssa Pagan (STScI), Robert Hurt (Caltech/IPAC), Dario Fadda (STScI), Maxime Rizzo (NASA Goddard).
- Webb: NASA, ESA, CSA, STScI, Webb ERO Production Team.
- Hubble: NASA, ESA i The Hubble Heritage Team (STScI/AURA); podziękowania: N. Smith (University of California, Berkeley).
- Punkty wycieczki i kształt pola widzenia: wycieczka NASA/STScI „Expanding Our View of Star-forming Regions”.
- Animacje teleskopów: NASA's Goddard Space Flight Center Conceptual Image Lab. Modele 3D: NASA (NASA 3D Resources).

## Jak to zrobiono (w skrócie)

- Kafelki do przybliżania: libvips (`dzsave`, WebP), przeglądarka: OpenSeadragon.
- Położenia: metadane AVM (współrzędne nieba) zapisane przez STScI w plikach Romana i Webba. Zdjęcie Webba nałożone ze współrzędnych i dopracowane korelacją fazową, Hubble dopasowany do Webba po ok. 140 gwiazdach.
- Szczegóły i oś czasu prac: `DZIENNIK.md`.

Struktura: `index.html`, `css/`, `js/app.js` (przeglądarka obrazu, nawigacja, kanały kolorów), `js/ambient.js` (dźwięk tła), `js/zycie.js` (animacje „Życie gwiazd”), `js/teleskopy.js` i `js/skala3d.js` (część „Trzy teleskopy”), `media/` (filmy, klatki, modele 3D), `dane/tresc.js` (teksty, pytania i kroki pokazu), `dane/geometria.js` (wyliczone położenia), `kafle/` (obrazy), `lib/` (biblioteki z licencjami).
