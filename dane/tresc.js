/* Treść pokazu. Współrzędne w pikselach pełnego kadru NASA (45 680 × 28 406), początek w lewym górnym rogu.
   view: x, y – środek tego, co ma być widoczne; w – szerokość widocznego fragmentu; rot – obrót widoku w stopniach. */
window.TRESC = {
  tytul: "Mgławica Karina oczami Teleskopu Romana",
  adres: "https://lucid-academy.github.io/roman-karina/",

  moduly: [
    { id: "start", nazwa: "Start", krotka: "Start" },
    { id: "spacer", nazwa: "Spacer po zdjęciu", krotka: "Spacer" },
    { id: "skala", nazwa: "Skala", krotka: "Skala" },
    { id: "teleskopy", nazwa: "Od Hubble'a do Romana", krotka: "Hubble → Roman" }
  ],

  kroki: [
    /* ---------- START ---------- */
    {
      id: "start", modul: "start",
      tytul: "Mgławica Karina oczami Teleskopu Romana",
      lead: "Jeden z pierwszych obrazów Kosmicznego Teleskopu Nancy Grace Roman, opublikowanych przez NASA 7 grudnia 2026 r. Pokazuje obrzeża Mgławicy Karina – ogromnego obszaru, w którym powstają gwiazdy.",
      fakty: [
        ["ponad 2 mln", "gwiazd w jednym obrazie"],
        ["ok. 7600", "lat świetlnych od Ziemi"],
        ["ok. 180", "lat świetlnych szerokości"],
        ["9 godzin", "na trzy ujęcia teleskopu"]
      ],
      sekcje: [
        { p: "Jak oglądać", t: "Strzałki, spacja lub pilot – następny i poprzedni krok. Myszką lub palcami można przybliżać i przesuwać obraz w każdej chwili. Przycisk „Udostępnij” daje link i kod QR do bieżącego widoku." }
      ],
      dociekliwi: "Teleskop Romana wystartował 30 sierpnia 2026 r. Ma lustro o średnicy 2,4 m, takie jak Hubble, ale jego kamera obejmuje jednym ujęciem znacznie większy kawałek nieba. To teleskop przeglądowy: ma szybko fotografować duże obszary, a najciekawsze miejsca mogą potem dokładniej badać inne teleskopy.",
      view: { x: 22840, y: 14203, w: 45680 }
    },

    /* ---------- SPACER ---------- */
    {
      id: "gum31", modul: "spacer", nr: 1,
      tytul: "Gum 31", podtytul: "bańka wokół młodej gromady gwiazd",
      punkt: [21763, 16762],
      sekcje: [
        { p: "Co to jest?", t: "Ogromna bańka gazu i pyłu wokół młodej gromady gwiazd NGC 3324. Gwiazdy tej gromady są gorące, masywne i bardzo jasne." },
        { p: "Dlaczego tak wygląda?", t: "Ultrafioletowe promieniowanie młodych gwiazd i wiejący od nich wiatr wypychają gaz i pył na zewnątrz – tak powstało wnętrze bańki. Gaz w środku jest zjonizowany przez ultrafiolet i świeci, na tym obrazie na niebiesko. Na brzegach zbiera się pył: rdzawobrązowe grzbiety i kolumny." },
        { p: "Jakie to duże?", t: "Bańka ma ok. 40 lat świetlnych średnicy. Światło przebywa ją w 40 lat." }
      ],
      dociekliwi: "Kolory na tym obrazie są przetłumaczone. Roman rejestruje bliską podczerwień, której oko nie widzi, a najkrótszym falom przypisano kolor niebieski. Zjonizowany wodór świeci głównie czerwonym światłem H-alfa (656 nm), ale ta długość fali trafia do najkrótszego filtra Romana (F062), dlatego na tym obrazie zjonizowany gaz jest niebieski. Gaz ściśnięty na brzegu bańki może zapaść się pod własnym ciężarem – tak promieniowanie jednych gwiazd może wywołać powstawanie kolejnych. NASA zwraca uwagę na pyłową kolumnę w lewej górnej części bańki: prawdopodobnie wyrzeźbiło ją światło masywnych gwiazd gromady i możliwe, że rodzą się w niej nowe gwiazdy.",
      view: { x: 21763, y: 17200, w: 14000 }
    },
    {
      id: "klify", modul: "spacer", nr: 2,
      tytul: "Kosmiczne Klify", podtytul: "tu w 2022 r. patrzył Webb",
      punkt: [22457, 20197], obrysWebb: true,
      sekcje: [
        { p: "Co to jest?", t: "Dolna krawędź bańki Gum 31. Ten fragment sfotografował w 2022 r. Kosmiczny Teleskop Jamesa Webba. Jego zdjęcie, nazwane „Kosmiczne Klify”, było jednym z pierwszych pokazanych przez Webba." },
        { p: "Dlaczego tak wygląda?", t: "Promieniowanie gwiazd z wnętrza bańki stopniowo odparowuje ścianę pyłu i gazu. Gęstsze fragmenty opierają się dłużej, dlatego z krawędzi sterczą wierzchołki i kolumny." },
        { p: "Jakie to duże?", t: "Zdjęcie Webba (przerywana linia) obejmuje pas o szerokości ok. 16 lat świetlnych. Na obrazie Romana to niewielki prostokąt przy dolnej krawędzi bańki." }
      ],
      dociekliwi: "Ten sam fragment fotografował wcześniej Hubble (w 2006 i 2008 r., dwa ujęcia) i Webb (w 2022 r., cztery ujęcia). Roman objął go w jednym ze swoich trzech ujęć, razem z dużym otoczeniem. Wszystkie trzy obrazy można porównać w części „Od Hubble'a do Romana”.",
      view: { x: 22457, y: 20197, w: 6500 }
    },
    {
      id: "promienie", modul: "spacer", nr: 3,
      tytul: "Promienie wokół gwiazd", podtytul: "dlaczego jest ich dwanaście?",
      punkt: [14552, 12381],
      sekcje: [
        { p: "Co to jest?", t: "Jasna gwiazda z wyraźnymi promieniami. Takie promienie ma każda gwiazda na tym obrazie, ale widać je tylko przy jaśniejszych." },
        { p: "Dlaczego tak wygląda?", t: "Tych promieni nie ma w kosmosie – powstają w teleskopie. Światło ugina się na sześciu podporach, które trzymają małe lustro wtórne, i na brzegu okrągłego lustra głównego. To zjawisko nazywa się dyfrakcją. Każda podpora daje dwa promienie, razem dwanaście. Okrągłe lustro dodaje słabe pierścienie wokół gwiazdy." },
        { p: "Po czym poznać teleskop?", t: "Po liczbie promieni: Roman ma ich 12, Webb 8, a Hubble 4." }
      ],
      dociekliwi: "Każda podpora tworzy wzór dyfrakcyjny ustawiony prostopadle do niej. U Hubble'a cztery podpory układają się w krzyż, więc wzory par podpór nakładają się i powstają tylko 4 promienie. U Romana sześć podpór nie leży parami na jednej linii, dlatego promieni jest dwa razy więcej niż podpór. U Webba 6 głównych promieni wynika głównie z sześciokątnych segmentów lustra, a 2 słabsze z pionowej podpory.",
      view: { x: 14552, y: 12381, w: 4500 }
    },
    {
      id: "pioropusz", modul: "spacer", nr: 4,
      tytul: "Ciemny pióropusz pyłu", podtytul: "kryjówka rodzących się gwiazd",
      punkt: [12081, 17300],
      sekcje: [
        { p: "Co to jest?", t: "Gęsty obłok pyłu. W jego wnętrzu powstają nowe gwiazdy." },
        { p: "Dlaczego tak wygląda?", t: "Pył zasłania światło gwiazd i mgławicy, które są za nim, więc wygląda jak ciemna sylwetka. W prawej kolumnie pyłu widać strumień materii wyrzucany przez młodą gwiazdę (dżet). Drąży on wnękę i ją oświetla. Czerwone grudki, najlepiej widoczne u góry, to jasne obiekty schowane za pyłem." },
        { p: "Jakie to duże?", t: "Pióropusz ma ok. 10 lat świetlnych długości." }
      ],
      dociekliwi: "Dlaczego obiekty za pyłem są czerwone? Pył rozprasza i pochłania krótsze fale silniej niż dłuższe, więc światło, które przez niego przejdzie, jest bardziej czerwone. Ten sam efekt sprawia, że Słońce przy horyzoncie jest czerwone. Bliska podczerwień przechodzi przez pył łatwiej niż światło widzialne, dlatego Roman widzi rodzące się gwiazdy, których nie widać w zwykłym świetle.",
      view: { x: 12081, y: 17760, w: 4600 }
    },
    {
      id: "planetarna", modul: "spacer", nr: 5,
      tytul: "Mgławica planetarna", podtytul: "pozostałość po umierającej gwieździe",
      punkt: [9985, 20265],
      sekcje: [
        { p: "Co to jest?", t: "Mała, okrągła mgiełka – mgławica planetarna. To gaz odrzucony przez gwiazdę podobną do Słońca pod koniec jej życia." },
        { p: "Dlaczego tak wygląda?", t: "Umierająca gwiazda odrzuca zewnętrzne warstwy, a jej gorące jądro oświetla odrzucony gaz. Mgławicę kilka lat temu zauważyli astronomowie amatorzy, ale dopiero Roman pokazał jej budowę. Blisko środka widać dwie gwiazdy. Nie wiadomo jeszcze, czy są ze sobą związane." },
        { p: "Jakie to duże?", t: "Jeśli leży w tej samej odległości co Mgławica Karina, ma ok. 0,3 roku świetlnego średnicy. Jej odległość nie jest jednak znana, więc to tylko przybliżenie." }
      ],
      dociekliwi: "Nazwa jest myląca: mgławice planetarne nie mają nic wspólnego z planetami. W XVIII w. William Herschel widział je w lunecie jako okrągłe tarcze podobne do tarcz planet. Za ok. 5 mld lat podobnie skończy Słońce. Na jednym obrazie widać więc oba końce życia gwiazd: miejsca ich narodzin i pozostałość po umierającej gwieździe.",
      view: { x: 9985, y: 20265, w: 480 }
    },
    {
      id: "galaktyki", modul: "spacer", nr: 6,
      tytul: "Galaktyki w tle", podtytul: "daleko za Drogą Mleczną",
      punkt: [4100, 22780],
      sekcje: [
        { p: "Co to jest?", t: "Rozmyte plamki wśród gwiazd to odległe galaktyki – ogromne zbiorowiska miliardów gwiazd, leżące daleko poza naszą Galaktyką." },
        { p: "Dlaczego tak wygląda?", t: "Patrzymy na nie przez dysk Drogi Mlecznej, pełen gwiazd i pyłu. Bliska podczerwień przechodzi przez pył, dlatego Roman je widzi. Jedna z galaktyk jest bardzo czerwona. Według NASA prawdopodobnie leży dalej niż większa, żółta galaktyka po lewej." },
        { p: "Jak daleko?", t: "Gwiazdy w tym kadrze są oddalone od nas zwykle o tysiące lat świetlnych, a galaktyki – o miliony lub miliardy. Płaskie zdjęcie łączy obiekty z bardzo różnych głębokości." }
      ],
      dociekliwi: "Im dalej galaktyka, tym bardziej jej światło jest przesunięte ku czerwieni przez rozszerzanie się Wszechświata. Czerwony kolor może jednak wynikać także z pyłu, dlatego NASA pisze ostrożnie: „prawdopodobnie”. Pewną odległość daje dopiero widmo galaktyki.",
      view: { x: 4300, y: 22850, w: 1300 }
    },
    {
      id: "wlokna", modul: "spacer", nr: 7,
      tytul: "Niebieskie włókna", podtytul: "ślad Eta Carinae",
      punkt: [14587, 3551],
      sekcje: [
        { p: "Co to jest?", t: "Rozległy grzbiet niebieskich włókien gazu – fragment środkowej części Mgławicy Karina." },
        { p: "Dlaczego tak wygląda?", t: "Naukowcy sądzą, że włókna oświetla Eta Carinae – jeden z najmasywniejszych układów gwiazd w Drodze Mlecznej. Sama Eta Carinae jest poza kadrem, ale jej światło jest tak silne, że widać jego skutki tutaj. W środkowej części widoku, po lewej, jest zielonkawa trójkątna struktura. Nie wiadomo jeszcze, dlaczego wyróżnia się na tle otoczenia – może ma inny skład chemiczny." },
        { p: "Jakie to duże?", t: "Ten widok ma ok. 50 lat świetlnych szerokości. Eta Carinae leży ok. 1° stąd, czyli ok. 140 lat świetlnych w rzucie na niebo." }
      ],
      dociekliwi: "Eta Carinae świeci jak kilka milionów Słońc. W latach 40. XIX w. przeszła tzw. Wielką Erupcję i na pewien czas stała się drugą najjaśniejszą gwiazdą nocnego nieba. Kolor zielony na tym obrazie oznacza fale z filtrów F106 i F129 (ok. 1,1–1,3 µm). Zielony trójkąt jest więc jaśniejszy w tym zakresie niż otoczenie. Odległość „w rzucie na niebo” to odległość mierzona w poprzek pola widzenia – rzeczywista odległość w przestrzeni może być większa.",
      view: { x: 14587, y: 5729, w: 13000 }
    },
    {
      id: "ul", modul: "spacer", nr: 8,
      tytul: "Czerwony Ul", podtytul: "pękająca skorupa pyłu",
      punkt: [31350, 11700],
      sekcje: [
        { p: "Co to jest?", t: "Obłok pyłu i gazu przypominający ul. NASA nazwała go roboczo „Czerwonym Ulem”." },
        { p: "Dlaczego tak wygląda?", t: "Możliwe, że to rozerwana skorupa pyłu, wydrążona od środka przez młode gwiazdy. W połowie wysokości biegnie ciemniejsza pozioma linia. Sugeruje, że górna część jest bliżej nas i zakrzywia się wokół bańki gorącego gazu, a dolna jest otwarta i zwrócona w naszą stronę." },
        { p: "Jakie to duże?", t: "Ul ma ok. 6 lat świetlnych wysokości." }
      ],
      dociekliwi: "Zdjęcie jest płaskie i nie pokazuje wprost, co jest bliżej, a co dalej. Astronomowie wnioskują o trójwymiarowym kształcie m.in. z tego, jak mocno pył zasłania tło. Duże jasne gwiazdy na dole widoku leżą między Ziemią a mgławicą – to gwiazdy pierwszego planu.",
      view: { x: 31500, y: 11850, w: 3400 }
    },
    {
      id: "klejnot", modul: "spacer", nr: 9,
      tytul: "Gromada NGC 3293", podtytul: "po angielsku Gem Cluster, „gromada-klejnot”",
      punkt: [35979, 22362],
      sekcje: [
        { p: "Co to jest?", t: "Gromada młodych gwiazd, w większości masywnych. Wszystkie powstały mniej więcej w tym samym czasie z jednego obłoku gazu." },
        { p: "Dlaczego tak wygląda?", t: "Niebieskie gwiazdy są gorące i jasne. Niebieska mgiełka na prawo od gromady to wodór w tle oraz światło gwiazd odbite od pobliskiego pyłu." },
        { p: "Wiek i rozmiar", t: "Gromada ma ok. 10–20 mln lat – w skali kosmosu to bardzo młode gwiazdy. Słońce ma ok. 4,6 mld lat. Najgęstsza część gromady ma ok. 11 lat świetlnych średnicy." }
      ],
      dociekliwi: "NASA podaje wiek ok. 20 mln lat, a wcześniejsze badania mówią raczej o ok. 10 mln lat. Wiek gromady szacuje się z modeli rozwoju gwiazd: najmasywniejsze gwiazdy żyją najkrócej, więc to, które z nich już „zeszły” z ciągu głównego (przestały spalać wodór w jądrze), mówi, ile czasu minęło. Niepewności takich szacunków są duże.",
      view: { x: 36300, y: 22100, w: 7000 }
    },
    {
      id: "gwiazdy", modul: "spacer", nr: 10,
      tytul: "Ile tu gwiazd?", podtytul: "zwykły kawałek nieba",
      punkt: [40500, 9000], kwadrat: true,
      sekcje: [
        { p: "Co to jest?", t: "Fragment obrazu bez mgławic i gromad – same gwiazdy. Większość z nich nie należy do Mgławicy Karina. Leżą bliżej lub dalej, na tej samej linii widzenia." },
        { p: "Ile ich jest?", t: "Kwadrat ma 1000 × 1000 pikseli, czyli ok. 4 × 4 lata świetlne. Program automatycznie naliczył w nim ok. 2000 gwiazd (to przybliżenie). Cały obraz to ponad tysiąc takich kwadratów, stąd ponad 2 mln gwiazd." },
        { p: "Dlaczego tak gęsto?", t: "Patrzymy wzdłuż dysku Drogi Mlecznej. Kwadrat na zdjęciu to w rzeczywistości bardzo długi „tunel” przestrzeni, od nas aż do Mgławicy Karina i dalej." }
      ],
      dociekliwi: "W otoczeniu Słońca na sześcian o boku 4 lat świetlnych przypada średnio mniej niż jedna gwiazda. Według NASA Roman ma w ok. miesiąc skatalogować ok. 20 mld obiektów w Drodze Mlecznej. Gwiazdy liczyliśmy, szukając lokalnych maksimów jasności. Słabe gwiazdy przy jasnych mogą zostać pominięte, a niektóre plamki pyłu policzone, dlatego wynik jest przybliżony.",
      view: { x: 40500, y: 9000, w: 1700 }
    },

    /* ---------- SKALA ---------- */
    {
      id: "rozmiar", modul: "skala",
      tytul: "Jak duży jest ten obraz?",
      sekcje: [
        { p: "Na niebie", t: "Cały obraz ma ok. 1,4° szerokości na niebie." },
        { p: "W przestrzeni", t: "Mgławica jest ok. 7600 lat świetlnych od nas, więc obraz ma ok. 180 lat świetlnych szerokości. Podziałka w prawym dolnym rogu zmienia się przy przybliżaniu." }
      ],
      dociekliwi: "Rozmiar liczymy z kąta i odległości: 1,4° to 0,0244 radiana, a 0,0244 × 7600 ≈ 185 lat świetlnych. To przybliżenie: odległość do mgławicy znamy z dokładnością do kilku procent, a różne jej części mogą leżeć w różnych odległościach. Środek obrazu pokazujemy w pełnej rozdzielczości (wersja NASA przycięta o czarne brzegi). Brzegi pełnego kadru pochodzą z mniejszego podglądu, dlatego po przybliżeniu są rozmyte.",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "ksiezyc", modul: "skala",
      tytul: "Księżyc dla porównania",
      sekcje: [
        { p: "Ile Księżyców?", t: "Tarcza Księżyca w pełni ma ok. 0,5° średnicy. Na szerokość tego obrazu zmieściłyby się prawie trzy takie tarcze." },
        { p: "Czy można to zobaczyć?", t: "Mgławica Karina jest widoczna z półkuli południowej. Z Polski nigdy nie wschodzi nad horyzont." }
      ],
      dociekliwi: "Tarcze są narysowane w skali obrazu: średnica 0,52° to ok. 17 tys. pikseli. Jedno ujęcie kamery Romana (18 detektorów) obejmuje ok. 0,28 stopnia kwadratowego, czyli więcej niż powierzchnia tarczy Księżyca (ok. 0,21 stopnia kwadratowego).",
      view: { x: 22840, y: 14203, w: 52000 }
    },
    {
      id: "piksel", modul: "skala", piksel: [21800, 17000],
      tytul: "Jeden piksel",
      sekcje: [
        { p: "Ile to jest?", t: "Siatka pokazuje pojedyncze piksele obrazu. Jeden piksel to na niebie 0,11 sekundy kątowej. W odległości mgławicy oznacza to ok. 250 jednostek astronomicznych (j.a.). Jedna jednostka astronomiczna to średnia odległość Ziemi od Słońca." },
        { p: "Co by się zmieściło?", t: "Orbita Neptuna zajęłaby ok. ¼ szerokości piksela. Voyager 1, najdalszy obiekt wysłany przez ludzi, 18 listopada 2026 r. oddalił się od Ziemi na jedną dobę świetlną (ok. 173 j.a.). To wciąż mniej niż szerokość jednego piksela." }
      ],
      dociekliwi: "Rachunek: 0,11″ to 0,11 / 206 265 radiana. Po pomnożeniu przez 7600 lat świetlnych i 63 241 j.a. w roku świetlnym wychodzi ok. 256 j.a. Voyager 1 leci z prędkością ok. 17 km/s. Przelot przez cały obraz zająłby mu ok. 3 mln lat. Rysunek Układu Słonecznego w pikselu jest schematem w skali, a nie zdjęciem.",
      view: { x: 21800.5, y: 17000.5, w: 2.4 }
    },
    {
      id: "pola", modul: "skala",
      tytul: "Pola widzenia teleskopów",
      sekcje: [
        { p: "Co pokazują ramki?", t: "Ile nieba obejmuje jedno ujęcie kamer Hubble'a (ACS i WFC3/IR) i Webba (NIRCam) w porównaniu z jednym z 18 detektorów Romana. Wszystko w tej samej skali, w miejscu zdjęcia Kosmicznych Klifów." },
        { p: "Porównanie", t: "Całe ujęcie Romana obejmuje ok. 100 razy więcej nieba niż jedno ujęcie kamery NIRCam Webba i ok. 200 razy więcej niż kamera podczerwona Hubble'a. Szczegóły Roman pokazuje z ostrością podobną jak Hubble." }
      ],
      dociekliwi: "Liczyliśmy z rozmiarów pól widzenia: Roman WFI ok. 0,281 stopnia kwadratowego (ok. 1010 minut kątowych kwadratowych), Webb NIRCam dwa moduły po 2,2′ × 2,2′ (ok. 9,7), Hubble WFC3/IR 136″ × 123″ (ok. 4,6), Hubble ACS 202″ × 202″ (ok. 11,3). Ramki ustawiono równolegle do krawędzi obrazu. Prawdziwe ujęcia mogą być obrócone. Przerywana linia to obrys zdjęcia Webba z 2022 r.",
      view: { x: 22457, y: 20197, w: 8600 }
    },
    {
      id: "detektory", modul: "skala",
      tytul: "18 detektorów",
      sekcje: [
        { p: "Jedno ujęcie", t: "Kamera Romana ma 18 detektorów po ok. 16 mln pikseli – razem ok. 300 mln pikseli. Jedno ujęcie ma charakterystyczny kształt. NASA porównuje go do kosmity z gry Space Invaders (1978)." },
        { p: "Przerwy", t: "Między detektorami są przerwy. Teleskop robi więc kilka ujęć lekko przesuniętych względem siebie i w ten sposób wypełnia luki." }
      ],
      dociekliwi: "Przesuwanie teleskopu o niewielkie odległości między ujęciami nazywa się po angielsku dithering. Pomaga też poprawić ostrość i usunąć wady pojedynczych pikseli. Położenie ujęcia na obrazie pochodzi z wycieczki NASA po tym zdjęciu.",
      view: { x: 22840, y: 14203, w: 52000 }
    },
    {
      id: "mozaika", modul: "skala",
      tytul: "Mozaika z trzech ujęć",
      sekcje: [
        { p: "Jak powstał obraz?", t: "Cały obraz złożono z trzech takich ujęć ustawionych obok siebie. Linia pokazuje granicę sfotografowanego obszaru. Schodkowe brzegi po bokach to kształt pola widzenia kamery." },
        { p: "Ile to trwało?", t: "Trzy ujęcia zajęły 9 godzin. Według NASA starszym teleskopom zajęłoby to ponad miesiąc." }
      ],
      dociekliwi: "Roman to teleskop przeglądowy: ma szybko fotografować duże obszary nieba. Ciekawe miejsca mogą potem dokładnie zbadać inne teleskopy, np. Hubble i Webb. W przeglądzie płaszczyzny Galaktyki (Galactic Plane Survey) Roman ma wrócić także do Mgławicy Karina.",
      view: { x: 22840, y: 14203, w: 49000 }
    },

    /* ---------- OD HUBBLE'A DO ROMANA ---------- */
    {
      id: "hubble", modul: "teleskopy", etykieta: "Hubble · 2008", warstwy: { hubble: 1 },
      tytul: "Hubble, 2008",
      sekcje: [
        { p: "Co widać?", t: "Kosmiczne Klify na zdjęciu Kosmicznego Teleskopu Hubble'a. Hubble fotografował ten obszar w 2006 i 2008 r., a zdjęcie złożono z dwóch ujęć. To obraz w świetle widzialnym." },
        { p: "Co znaczą kolory?", t: "Hubble patrzył przez filtry przepuszczające światło konkretnych pierwiastków. Niebieski to tlen, zielony – wodór i azot, czerwony – siarka." }
      ],
      dociekliwi: "Zdjęcie łączy dane z dwóch kamer Hubble'a, ACS i WFPC2. Filtry: [O III] F502N, H-alfa + [N II] F658N, [S II] F673N. W świetle widzialnym pył jest nieprzezroczysty, dlatego ściana klifów jest ciemna, a gwiazd za nią nie widać. Dźwięk tła jest generowany w przeglądarce – to nie są „dźwięki kosmosu”.",
      view: { x: 21853, y: 19906, w: 3700, h: 1450, rot: 20.0 }
    },
    {
      id: "webb", modul: "teleskopy", etykieta: "Webb · 2022", warstwy: { webb: 1 },
      tytul: "Webb, 2022",
      sekcje: [
        { p: "Co widać?", t: "Ten sam fragment na zdjęciu Kosmicznego Teleskopu Jamesa Webba z lipca 2022 r., złożonym z czterech ujęć. Webb patrzy w podczerwieni, która przechodzi przez pył. Widać setki gwiazd, których Hubble nie widział, i szczegóły wnętrza obłoków." },
        { p: "Co znaczą kolory?", t: "Tu kolor oznacza długość fali: niebieski to najkrótsze fale, czerwony najdłuższe. Tak samo jest na obrazie Romana." }
      ],
      dociekliwi: "Webb ma lustro o średnicy 6,5 m, prawie trzy razy większe niż Hubble i Roman (po 2,4 m). Większe lustro zbiera więcej światła i pokazuje drobniejsze szczegóły. Najwyższe „szczyty” klifów mają ok. 7 lat świetlnych wysokości.",
      view: { x: 22457, y: 20192, w: 4150, h: 2400, rot: 22.975 }
    },
    {
      id: "roman", modul: "teleskopy", etykieta: "Roman · 2026", warstwy: { roman: 1 },
      tytul: "Roman, 2026",
      sekcje: [
        { p: "Co widać?", t: "Ten sam fragment na obrazie Romana. Tu Roman pokazuje mniej szczegółów niż Webb: jeden piksel tego obrazu odpowiada na niebie ok. 3,7 raza większemu kątowi niż piksel zdjęcia Webba." },
        { p: "Na czym polega przewaga Romana?", t: "Na zasięgu. To, co Webb sfotografował w czterech ujęciach, u Romana jest małym fragmentem jednego z trzech ujęć. Zaraz to zobaczymy." }
      ],
      dociekliwi: "Roman i Webb się uzupełniają. Roman szybko przegląda duże obszary nieba, a Webb i Hubble mogą potem dokładnie zbadać to, co Roman znajdzie. Wszystkie trzy obrazy nałożyliśmy na siebie, dopasowując położenia gwiazd. Webba dopasowaliśmy z dokładnością do ułamka piksela obrazu Romana.",
      view: { x: 22457, y: 20192, w: 4150, h: 2400, rot: 22.975 }
    },
    {
      id: "odjazd", modul: "teleskopy", obrysWebb: true, czas: 9000,
      tytul: "Cały obraz Romana",
      sekcje: [
        { p: "Co widać?", t: "Kamera oddala się do pełnego obrazu Romana: ok. 180 lat świetlnych szerokości. Zdjęcie Webba to mały obrys przy dolnej krawędzi bańki Gum 31." },
        { p: "Ile to trwało?", t: "Roman wykonał trzy ujęcia tego obszaru w 9 godzin." }
      ],
      dociekliwi: "Obraz Romana jest obrócony o ok. 23° względem zdjęcia Webba, dlatego w czasie oddalania obraz się obraca.",
      view: { x: 22840, y: 14203, w: 45680, rot: 0 }
    },
    {
      id: "eta", modul: "teleskopy", eta: true, obrysWebb: true, czas: 4500,
      tytul: "Gdzie jest Eta Carinae?",
      sekcje: [
        { p: "Poza kadrem", t: "Mgławica Karina jest znacznie większa niż ten obraz. Jej środek i najjaśniejszy układ gwiazd, Eta Carinae, leżą poza kadrem, ok. 1,4° od bańki Gum 31. Pozycje zaznaczono według współrzędnych nieba." },
        { p: "Kierunki", t: "Strzałki N i E pokazują północ i wschód na niebie. Obraz Romana jest obrócony względem tych kierunków." }
      ],
      dociekliwi: "Na mapach nieba wschód jest po lewej, gdy północ jest u góry – odwrotnie niż na mapach Ziemi, bo niebo oglądamy „od spodu”. Okrąg pokazuje przybliżony zasięg Mgławicy Karina (NGC 3372, ok. 2°). To schemat oparty na katalogowej średnicy, nie granica obłoku.",
      view: { x: 7850, y: 10600, w: 80000, h: 41600, rot: 0 }
    },

    /* ---------- KONIEC ---------- */
    {
      id: "koniec", modul: "teleskopy", koniec: true,
      tytul: "Koniec pokazu",
      sekcje: [
        { p: "Samodzielnie", t: "Stronę można przejść samodzielnie na komputerze lub telefonie. Przycisk „Udostępnij” daje link i kod QR do dowolnego widoku." },
        { p: "Źródła", t: "Obrazy: Roman – NASA, STScI, Caltech/IPAC; Webb – NASA, ESA, CSA, STScI; Hubble – NASA, ESA i The Hubble Heritage Team (STScI/AURA). Pełne podpisy są w „O stronie”." }
      ],
      view: { x: 22840, y: 14203, w: 45680 }
    }
  ]
};
