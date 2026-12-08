# Dziennik prac

Materiał do modułu „Jak to powstało”. Czas lokalny (Warszawa).

## 7 grudnia 2026 (poniedziałek)
- NASA publikuje pierwsze obrazy Kosmicznego Teleskopu Nancy Grace Roman, m.in. obrzeża Mgławicy Karina (zjazd AGU).

## 8 grudnia 2026 (wtorek)
- W ciągu dnia: koncepcja pokazu dla nauczycieli (Piotr Jarczyk z Claude). Wybór materiałów: obraz Romana w pełnej rozdzielczości (39 242 × 27 743 px, 123 MB), zdjęcia Webba (2022) i Hubble'a (2008), plik wycieczki NASA, filmy NASA.
- Ograniczenie: środowisko Claude w chmurze nie łączy się z serwerami NASA i STScI. Pliki pobrał Piotr do folderu na swoim komputerze, Claude odczytuje je przez połączenie z aplikacją desktopową.
- 21:40 – start nowej rozmowy z notatką przekazania. Rozpoznanie: wszystkie obrazy mają metadane AVM ze współrzędnymi nieba. Obraz Romana: 0,11″ na piksel, siedem filtrów (F062–F213).
- 22:01 – zielone światło, pokaz w czwartek 10 grudnia.
- 22:05–22:20 – narzędzia (libvips, OpenCV, astropy, OpenSeadragon). Położenie wersji przyciętej w pełnym kadrze (dopasowanie do miniatury, korelacja 0,98). Kafelki obrazu Romana: 5717 plików WebP, 160 MB, 2,5 min.
- 22:20–22:45 – zdjęcie Webba nałożone ze współrzędnych AVM; resztkowe przesunięcie zmierzone korelacją fazową i poprawione (różnica poniżej 1 px obrazu Romana). Hubble: współrzędne w pliku nie pasowały do obrazu, więc dopasowanie do Webba po kształtach, a potem po ok. 140 gwiazdach (błąd ok. 1 px Webba). Odtworzone 18 detektorów kamery i obrys mozaiki z trzech ujęć.
- 22:45–23:40 – teksty (10 punktów spaceru, 6 kroków skali, 5 kroków porównania teleskopów), strona, testy w przeglądarce bez ekranu (1280 × 720).
