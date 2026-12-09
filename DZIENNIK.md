# Dziennik prac

Materiał do modułu „Jak to powstało”. Czas lokalny (Warszawa).

## 7 grudnia 2026 (poniedziałek)
- NASA publikuje pierwsze obrazy Kosmicznego Teleskopu Nancy Grace Roman, m.in. obrzeża Mgławicy Karina (zjazd AGU).

## 8 grudnia 2026 (wtorek)
- W ciągu dnia: koncepcja pokazu dla nauczycieli (Piotr Jarczyk z Claude). Wybór materiałów: obraz Romana w pełnej rozdzielczości (39 242 × 27 743 px, 123 MB), zdjęcia Webba (2022) i Hubble'a (2008), plik wycieczki NASA, filmy NASA.
- Ograniczenie: środowisko Claude w chmurze nie łączy się z serwerami NASA i STScI. Pliki pobrał Piotr do folderu na swoim komputerze, Claude odczytuje je przez połączenie z aplikacją desktopową.
- 21:40 – start nowej rozmowy z notatką przekazania. Rozpoznanie: wszystkie obrazy mają metadane AVM ze współrzędnymi nieba. Obraz Romana: 0,11″ na piksel, siedem filtrów (F062–F213).
- 22:01 – zielone światło, pokaz w czwartek 10 grudnia. Piotr zakłada repozytorium `lucid-academy/roman-karina`.
- 22:03–22:10 – narzędzia (libvips, OpenCV, astropy, OpenSeadragon). Położenie wersji przyciętej w pełnym kadrze (dopasowanie do miniatury, korelacja 0,98). Kafelki obrazu Romana: 5717 plików WebP, 160 MB, cięcie trwało 2,5 min.
- 22:10–22:20 – zdjęcie Webba nałożone ze współrzędnych AVM; resztkowe przesunięcie zmierzone korelacją fazową i poprawione (różnica poniżej 1 px obrazu Romana). Hubble: współrzędne w pliku nie pasowały do obrazu, więc dopasowanie do Webba najpierw po kształtach, potem po ok. 140 gwiazdach (błąd ok. 1 px Webba). Odtworzone 18 detektorów kamery i obrys mozaiki z trzech ujęć.
- 22:20–22:36 – teksty (10 punktów spaceru, 6 kroków skali, 5 kroków porównania teleskopów), strona, testy w przeglądarce bez ekranu (1280 × 720, 1920 × 1080, telefon, plik bez serwera).
- 22:37–22:38 – wysłanie do GitHuba: ok. 6,5 tys. plików w czterech porcjach.
- 22:40–22:45 – korekta tekstów (m.in. „jeden z pierwszych obrazów”, nie „pierwszy obraz” – NASA pokazała siedem).
- 22:44 – strona działa na GitHub Pages. Od zielonego światła do działającej strony: ok. 45 minut (po dniu przygotowań: koncepcja i pobranie materiałów).

## 9 grudnia 2026 (środa)
- 02:47 – uwagi Piotra do pierwszej wersji: wolniejsze przejście do obrazu Romana, dźwięk tła, teksty zbyt encyklopedyczne dla ósmej klasy, własna wizualizacja o kosmosie.
- 02:50–03:25 – druga wersja:
  - „Od Hubble'a do Romana”: wolniejsze przenikanie zdjęć (Webb 3,5 s, Roman 7 s) i odjazd do pełnego obrazu trwający ok. 50 s. Panel z tekstem chowa się na czas odjazdu, a licznik pokazuje szerokość widoku w latach świetlnych (od ok. 25 do ok. 180).
  - Dźwięk tła generowany na bieżąco w przeglądarce (Web Audio): akordy, pogłos, szum, pojedyncze dźwięki. W czasie odjazdu narasta. Nie jest to nagranie z kosmosu.
  - Teksty: na początku każdego kroku jedno krótkie zdanie i jedna duża liczba, potem krótkie sekcje i pytanie „Zgadnij” z wyjaśnieniem. Dłuższe opisy z pierwszej wersji przeniesione do „Dla dociekliwych”.
  - Nowa część „Życie gwiazd”: 8 animowanych etapów (od obłoku do obiegu pierwiastków), rysowanych w przeglądarce (canvas). Każdy etap ma przycisk prowadzący do miejsca na zdjęciu Romana, a punkty spaceru – do etapu życia gwiazdy.
  - Testy w przeglądarce bez ekranu: 1920 × 1080, 1280 × 720, telefon 390 × 844, tryb ograniczonego ruchu. Poprawki układu nagłówka (pięć zakładek) i napisów w animacjach na wąskich ekranach.

