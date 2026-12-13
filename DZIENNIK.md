# Dziennik prac

Materiał do modułu „Jak to powstało”. Czas lokalny (Warszawa).

## 7 grudnia 2026 (poniedziałek)
- NASA publikuje pierwsze obrazy Kosmicznego Teleskopu Nancy Grace Roman, m.in. obrzeża Mgławicy Carina (zjazd AGU).

## 8 grudnia 2026 (wtorek)
- W ciągu dnia: koncepcja pokazu dla nauczycieli (Piotr Jarczyk). Wybór materiałów: obraz Romana w pełnej rozdzielczości (39 242 × 27 743 px, 123 MB), zdjęcia Webba (2022) i Hubble'a (2008), plik wycieczki NASA, filmy NASA.
- Ograniczenie: środowisko Claude w chmurze nie łączy się z serwerami NASA i STScI. Pliki pobrał Piotr do folderu na swoim komputerze, Claude odczytuje je przez połączenie z aplikacją desktopową.
- 21:40 – start nowej rozmowy z notatką przekazania. Rozpoznanie: wszystkie obrazy mają metadane AVM ze współrzędnymi nieba. Obraz Romana: 0,11″ na piksel, siedem filtrów (F062–F213).
- 22:01 – zielone światło, pokaz w czwartek 10 grudnia. Piotr zakłada repozytorium `lucid-academy/roman-karina`.
- 22:03–22:10 – narzędzia (libvips, OpenCV, astropy, OpenSeadragon). Położenie wersji przyciętej w pełnym kadrze (dopasowanie do miniatury, korelacja 0,98). Kafelki obrazu Romana: 5717 plików WebP, 160 MB, cięcie trwało 2,5 min.
- 22:10–22:20 – zdjęcie Webba nałożone ze współrzędnych AVM; resztkowe przesunięcie zmierzone korelacją fazową i poprawione (różnica poniżej 1 px obrazu Romana). Hubble: współrzędne w pliku nie pasowały do obrazu, więc dopasowanie do Webba najpierw po kształtach, potem po ok. 140 gwiazdach (błąd ok. 1 px Webba). Odtworzone 18 detektorów kamery i obrys mozaiki z trzech ujęć.
- 22:20–22:36 – teksty (10 punktów spaceru, 6 kroków skali, 5 kroków porównania teleskopów), strona, testy w przeglądarce bez ekranu (1280 × 720, 1920 × 1080, telefon, plik bez serwera).
- 22:37–22:38 – wysłanie do GitHuba: ok. 6,5 tys. plików w czterech porcjach.
- 22:40–22:45 – korekta tekstów (m.in. „jeden z pierwszych obrazów”, nie „pierwszy obraz” – NASA pokazała siedem).
- 22:44 – strona działa na GitHub Pages.

## 9 grudnia 2026 (środa)
- 02:47 – uwagi Piotra do pierwszej wersji: wolniejsze przejście do obrazu Romana, dźwięk tła, teksty zbyt encyklopedyczne dla ósmej klasy, własna wizualizacja o kosmosie.
- 02:50–03:25 – druga wersja:
  - „Od Hubble'a do Romana”: wolniejsze przenikanie zdjęć (Webb 3,5 s, Roman 7 s) i odjazd do pełnego obrazu trwający ok. 50 s. Panel z tekstem chowa się na czas odjazdu, a licznik pokazuje szerokość widoku w latach świetlnych (od ok. 25 do ok. 180).
  - Dźwięk tła generowany na bieżąco w przeglądarce (Web Audio): akordy, pogłos, szum, pojedyncze dźwięki. W czasie odjazdu narasta. Nie jest to nagranie z kosmosu.
  - Teksty: na początku każdego kroku jedno krótkie zdanie i jedna duża liczba, potem krótkie sekcje i pytanie „Zgadnij” z wyjaśnieniem. Dłuższe opisy z pierwszej wersji przeniesione do „Dla dociekliwych”.
  - Nowa część „Życie gwiazd”: 8 animowanych etapów (od obłoku do obiegu pierwiastków), rysowanych w przeglądarce (canvas). Każdy etap ma przycisk prowadzący do miejsca na zdjęciu Romana, a punkty spaceru – do etapu życia gwiazdy.
  - Testy w przeglądarce bez ekranu: 1920 × 1080, 1280 × 720, telefon 390 × 844, tryb ograniczonego ruchu. Poprawki układu nagłówka (pięć zakładek) i napisów w animacjach na wąskich ekranach.
- 09:49 – uwagi Piotra: odjazd w porządku; wolniejsze przejścia w spacerze; dźwięk tła ma być inny, tajemniczy, ale kojący. Piotr jest przy komputerze z filmami NASA, więc prace nad częścią o teleskopach mogą ruszyć.
- 09:50–10:00 – nowy dźwięk tła: pojedyncze, miękkie nuty w pętlach o różnych długościach (skala bez półtonów), cichy bas zmieniający podstawę, długi pogłos. Sprawdzony bez słuchania: nagranie 110 s wyrenderowane w przeglądarce bez ekranu, zmierzone poziomy i widmo, próbka MP3 wysłana Piotrowi. Loty kamery w spacerze ok. 1,6 razy dłuższe i łagodniejsze.
- 10:00–10:25 – część „Trzy teleskopy”: 7 filmów NASA (400 MB) przejrzanych na stykówkach, przycięte do pętli 2–5 MB bez dźwięku; 120 klatek z animacji 360° Romana do obracania; modele 3D NASA (three.js, dekoder Draco) ustawione w prawdziwej skali obok człowieka; schemat „Gdzie są teraz?”. Fakty sprawdzone na stronach NASA (start Romana 30 sierpnia 2026 r., ok. 100 dni lotu do L2, opadanie Hubble'a).
- 10:25–10:35 – „Filtry i kolory” (przełącznik kanałów obrazu, pasmo widma) i „Jak to powstało” (ta oś czasu w skrócie, pięć kroków dla nauczyciela).
- 12:03 – uwagi Piotra: przejścia w spacerze wciąż za szybkie; przycisk Auto nic nie robi; skala makro (np. z Gai); Hubble opisany jako stary teleskop; zestawienie liczb Hubble–Roman; „O stronie” od Lucid Academy; wyraźniejszy pasek z większym, klikalnym logo; więcej tajemnicy na starcie – najpierw historia zdjęcia (Hubble, Webb, Roman), dopiero potem odjazd. Do tego prompt dla Gemini na muzykę tła.
- 12:03–12:13 – loty kamery w spacerze jeszcze wolniejsze (do 14 s), Auto prowadzi pokaz sam (czas kroku liczony z długości tekstu), „Hubble i Roman w liczbach”, nowy pasek górny, „O stronie”. Hubble: według STScI wciąż pracuje (36 lat, nabór obserwacji na rok od 1 listopada 2026 r.), więc opis mówi o najstarszym i starzejącym się teleskopie, nie o wyłączonym.
- 12:15–12:45 – wstęp jak w filmie: ekran tytułowy, napisy pojawiające się kolejno, zdjęcia Hubble'a, Webba i Romana, na końcu odjazd z licznikiem szerokości widoku.
- 12:49 – Piotr pobiera z ESA mapę nieba z Gai i mapę Drogi Mlecznej.
- 12:50–13:20 – skala makro. Mapa nieba ma rzut Hammera we współrzędnych galaktycznych: wzory sprawdzone na położeniu Obłoków Magellana. Niebo niewidoczne z Polski wyliczone z deklinacji (przeliczenie współrzędnych równikowych na galaktyczne). Na mapie Drogi Mlecznej odczytane położenie Słońca, środka Galaktyki i skala z pierścieni odległości (1 kpc = 250 px), a mgławica naniesiona z kierunku (długość galaktyczna 287,6°) i odległości. Oś czasu z wydarzeniami od ok. 5600 p.n.e. do 2026 r. Testy: 48 kroków w czterech trybach bez błędów, wstęp na komputerze i telefonie.
- 13:56 – uwagi Piotra: w „Skali” zamiast przybliżania – odjazd do map Gai, z jednym zdaniem na obrazie; wszędzie oryginalna nazwa Carina; w pasku górnym zamiast tytułu przycisk do startu od początku; w „Jak to powstało” bez „45 minut” (to była wielodniowa praca, nie efekt jednego polecenia) i z koncepcją, pomysłami i korektami po stronie człowieka.
- 14:00–14:40 – odjazd od zdjęcia Romana do mapy nieba: miejsce i obrót zdjęcia na mapie wyliczone ze współrzędnych WCS (astropy), zdjęcie maleje ok. 280 razy, aż zostaje z niego mały prostokąt. Mapa nieba kurczy się potem do punktu, w którym jest Słońce, i zaczyna się odjazd do całej Drogi Mlecznej. Zmiana nazwy na „Mgławica Carina” (w tytułach „Carina Nebula”), przycisk „Od początku”, poprawiony opis „Jak to powstało”.

## Czwartek 10 grudnia 2026 (dzień pokazu)

- 05:42 – uwagi Piotra: rozbudować część o kolorach o widmo światła (dlaczego z bliska mgławica byłaby szara, po co tyle filtrów, jak z widma poznać skład gwiazd), w „Skali” ciągły odjazd od Układu Słonecznego przez mgławicę do mapy nieba i dalej – Andromeda i większe skale; teleskopy chodzą wolno, wideo Romana zaczyna się zbyt blisko; co mówić o Hubble'u; w „Jak to powstało” tylko: obecna wersja – 3 dni, prostszą da się zrobić szybciej; prompt dla Gemini na muzykę.
- 05:45–06:10 – teleskopy: pod pełnoekranowymi scenami kamera nie leci i obraz się nie rysuje, modele 3D wczytują się w tle na wcześniejszych krokach; wideo Romana od ujęcia z całym teleskopem. Mapa Drogi Mlecznej podmieniona na wersję bez podpisów (Piotr pobrał ją dzień wcześniej; zgodność sprawdzona korelacją z wersją z podpisami).
- 06:10–06:45 – skala: Układ Słoneczny przyklejony do obrazu przez cały odjazd (od ok. 160 j.a. do 180 lat świetlnych), Andromeda i Grupa Lokalna w skali – kierunki z długości i szerokości galaktycznej, odległości rzutowane na płaszczyznę Drogi Mlecznej – oraz kosmiczna sieć do granicy obserwowalnego Wszechświata (93 mld lat świetlnych).
- 06:45–07:15 – kolory: nowa nakładka z czterema widokami (widmo, filtry, oko, skład gwiazd); wyłączenie wszystkich kanałów pokazuje obraz bez filtrów. Testy: 53 kroki w czterech trybach bez błędów.
- 13:17 – Piotr pobiera zdjęcia Andromedy (mozaika Hubble'a PHAT+PHAST) i pierwszego głębokiego pola Webba.
- 13:20–13:45 – Andromeda na zdjęciu Hubble'a w skali (ok. 140 000 lat świetlnych szerokości), na końcu „Skali” przejście z kosmicznej sieci do zdjęcia Webba z drugim zdaniem na obrazie; tło sceny malowane na płótnie, żeby czarne tło zdjęć się nie odcinało; na telefonie podpis źródła chowa się, gdy widać zdanie. Testy: 53 kroki w czterech trybach bez błędów.
- 13:36 – Piotrowi nowa „Skala” się nie podoba: brakuje płynnego zbliżania do Układu Słonecznego. Na pokaz wraca wczorajsza wersja (piksel z Układem Słonecznym, mapa nieba, wylot ponad Drogę Mleczną, oś czasu); odjazd do Andromedy i głębokiego pola Webba zostaje w kodzie na później. Reszta dzisiejszych zmian zostaje.
- 13:40 – Piotr: w „Kolorach” zniknęły filtry na całym obrazie. Kroki były, ale wejście w Kolory otwierało nakładkę z widmem, a jej pasek do nich nie prowadził. „Kolory” wracają do wczorajszej kolejności (przełącznik kanałów, najkrótsze fale, najdłuższe fale, paleta Hubble'a), a widmo, filtry, oko i skład gwiazd mają nową zakładkę „Widmo” na górnym pasku, zaraz po Kolorach.

## Niedziela 13 grudnia 2026

- 00:56 – Piotr akceptuje plan: Skala z odjazdem po zbliżeniu do Układu Słonecznego, potem Orion jako osobna strona, na końcu lot statkiem. Pobiera zdjęcia: Orion (100%, 188 MB), środek Drogi Mlecznej, Wielki Obłok Magellana, Fornax A, Abell 3128 (wersje ok. 2000 px), mapa DESI (noirlab2610c), mapa Plancka. Beta Carinae – brak pliku u NASA, niepotrzebna (w skali tylko w tekście).
- 01:00–02:00 – nowa Skala. Kroki o obrazie (rozmiar, Księżyc, pola, detektory, mozaika) przed pikselem; „Jeden piksel” to płynne zbliżenie (16 s) do Układu Słonecznego narysowanego w skali; nowy krok „Od Układu Słonecznego do całej mgławicy” zaczyna dokładnie tam, gdzie skończyło się zbliżenie. Dalej: niebo z kółkami 7 pierwszych zdjęć Romana, Galaktyka z Orionem i zdjęciem środka, Grupa Lokalna (odległości prawdziwe, kierunki z długości galaktycznej), gromady (Panna, Fornax A, Laniakea, Abell 3128), sieć galaktyk z mapy DESI (powiększenie środka wycięte, skala przybliżona: ok. 19 mld lat świetlnych do najdalszych punktów), granica z pierścieniem z mapy Plancka i głębokim polem Webba, na koniec cała mapa promieniowania tła. Oś czasu w skali logarytmicznej (od Beta Carinae do promieniowania tła), na węższych ekranach lista, pełne opisy także w panelu. Testy: 57 kroków w 4 trybach bez błędów, układ podpisów sprawdzony na 1920, 1366 i telefonie.
- ok. 02:35 – odległość Mgławicy Oriona w Skali zmieniona z 1400 na 1300 lat świetlnych, tak jak w pokazie o Orionie. NASA podaje 1400–1500 lat świetlnych (starsze szacunki); pomiary paralaksy VLBA (Menten i in. 2007, Kounkel i in. 2017) dają 389–414 pc, czyli ok. 1270–1350 lat świetlnych.
