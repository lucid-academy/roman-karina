# Mgławica Karina oczami Teleskopu Romana

Interaktywny pokaz jednego z pierwszych obrazów Kosmicznego Teleskopu Nancy Grace Roman (NASA, 7 grudnia 2026 r.): obrzeża Mgławicy Karina. Przygotowany przez Lucid Academy jako przykład dla nauczycieli – jak w kilka dni od publikacji nowych materiałów naukowych zrobić wizualizację pod własną lekcję.

Strona: https://lucid-academy.github.io/roman-karina/

## Części

- **Spacer po zdjęciu** – 10 punktów (8 z wycieczki NASA i 2 własne). Przy każdym: co to jest, dlaczego tak wygląda, jakie to duże, oraz rozwijane „dla dociekliwych”.
- **Skala** – podziałka w latach świetlnych, tarcze Księżyca, Układ Słoneczny w jednym pikselu, pola widzenia teleskopów, 18 detektorów kamery Romana i mozaika z trzech ujęć.
- **Od Hubble'a do Romana** – ten sam fragment (Kosmiczne Klify) na zdjęciach Hubble'a (2008), Webba (2022) i Romana (2026), odjazd do pełnego obrazu i położenie Eta Carinae.

## Sterowanie

→, spacja, PageDown – dalej · ←, PageUp – wstecz · Home / End – początek / koniec · T – ukryj tekst · B – wygaszenie ekranu · F – pełny ekran · M – dźwięk · Q – link i kod QR do bieżącego widoku. Działa z typowym pilotem do prezentacji.

## Bez internetu

Całość działa także otwarta z dysku lub pendrive'a: wystarczy skopiować folder i otworzyć `index.html` w przeglądarce. Kod QR zawsze prowadzi do wersji na GitHub Pages.

## Źródła obrazów

- Roman: NASA, STScI, Caltech/IPAC; obróbka: Joseph DePasquale (STScI), Alyssa Pagan (STScI), Robert Hurt (Caltech/IPAC), Dario Fadda (STScI), Maxime Rizzo (NASA Goddard).
- Webb: NASA, ESA, CSA, STScI, Webb ERO Production Team.
- Hubble: NASA, ESA i The Hubble Heritage Team (STScI/AURA); podziękowania: N. Smith (University of California, Berkeley).
- Punkty wycieczki i kształt pola widzenia: wycieczka NASA/STScI „Expanding Our View of Star-forming Regions”.

## Jak to zrobiono (w skrócie)

- Kafelki do przybliżania: libvips (`dzsave`, WebP), przeglądarka: OpenSeadragon.
- Położenia: metadane AVM (współrzędne nieba) zapisane przez STScI w plikach Romana i Webba. Zdjęcie Webba nałożone ze współrzędnych i dopracowane korelacją fazową, Hubble dopasowany do Webba po ok. 140 gwiazdach.
- Szczegóły i oś czasu prac: `DZIENNIK.md`.

Struktura: `index.html`, `css/`, `js/app.js`, `dane/tresc.js` (teksty i kroki pokazu), `dane/geometria.js` (wyliczone położenia), `kafle/` (obrazy), `lib/` (biblioteki z licencjami).
