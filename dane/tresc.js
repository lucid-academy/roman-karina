/* Treść pokazu. Współrzędne w pikselach pełnego kadru NASA (45 680 × 28 406), początek w lewym górnym rogu.
   view: x, y – środek tego, co ma być widoczne; w – szerokość widocznego fragmentu; rot – obrót widoku w stopniach.
   Pola tekstowe kroku: hak (zdanie otwierające), liczba [wartość, opis], sekcje [{p, t}], pytanie {p, odp[], ok, wyj},
   zobacz / etapZycia (id kroku, do którego prowadzi przycisk), dociekliwi (szczegóły dla liceum i nauczycieli).
   Krok kinowy: kino (panel się chowa), licznik (szerokość widoku), czas, opoznienie, ruch: "sinus", przenikanie (ms). */
window.TRESC = {
  tytul: "Mgławica Carina oczami Teleskopu Romana",
  adres: "https://lucid-academy.github.io/roman-karina/",

  moduly: [
    { id: "start", nazwa: "Start", krotka: "Start" },
    { id: "spacer", nazwa: "Spacer po zdjęciu", krotka: "Spacer" },
    { id: "skala", nazwa: "Skala", krotka: "Skala" },
    { id: "kolory", nazwa: "Filtry i kolory", krotka: "Kolory" },
    { id: "widmo", nazwa: "Światło i widmo", krotka: "Widmo" },
    { id: "teleskopy", nazwa: "Od Hubble'a do Romana", krotka: "Hubble → Roman" },
    { id: "trzy", nazwa: "Trzy teleskopy", krotka: "Teleskopy" },
    { id: "gwiazdy", nazwa: "Życie gwiazd", krotka: "Gwiazdy" },
    { id: "jak", nazwa: "Jak to powstało", krotka: "Jak powstało" },
    { id: "koniec", nazwa: "Koniec", ukryta: true }
  ],

  kroki: [
    /* ---------- START ---------- */
    {
      id: "start", modul: "start",
      tytul: "Mgławica Carina oczami Teleskopu Romana",
      hak: "Za chwilę zajrzysz tam, gdzie rodzą się gwiazdy. Ten obraz ma ponad miliard pikseli.",
      lead: "To jeden z pierwszych obrazów Kosmicznego Teleskopu Nancy Grace Roman, pokazanych przez NASA 7 grudnia 2026 r. Widać na nim obrzeża Mgławicy Carina.",
      fakty: [
        ["ponad 2 mln", "gwiazd w jednym obrazie"],
        ["ok. 7600", "lat świetlnych od Ziemi"],
        ["ok. 180", "lat świetlnych szerokości"],
        ["9 godzin", "na trzy ujęcia teleskopu"]
      ],
      sekcje: [
        { p: "Jak oglądać", t: "Strzałki, spacja lub pilot – następny i poprzedni krok. Obraz możesz w każdej chwili przybliżać i przesuwać myszką lub palcami. Po pierwszym kliknięciu włączy się spokojny dźwięk tła (klawisz M go wycisza)." }
      ],
      pytanie: {
        p: "Jak myślisz: ile gwiazd jest na tym jednym obrazie?",
        odp: ["ok. 2 tysiące", "ok. 200 tysięcy", "ponad 2 miliony"], ok: 2,
        wyj: "Ponad 2 miliony. Roman zebrał je w 9 godzin – starszym teleskopom zajęłoby to ponad miesiąc."
      },
      dociekliwi: "Teleskop Romana wystartował w sierpniu 2026 r. Ma lustro o średnicy 2,4 m, takie jak Hubble, ale jego kamera obejmuje jednym ujęciem znacznie większy kawałek nieba. To teleskop przeglądowy: ma szybko fotografować duże obszary, a najciekawsze miejsca mogą potem dokładniej badać inne teleskopy.",
      view: { x: 22840, y: 14203, w: 45680 }
    },

    /* ---------- SPACER ---------- */
    {
      id: "gum31", modul: "spacer", nr: 1,
      tytul: "Gum 31", podtytul: "bańka wokół młodej gromady gwiazd",
      punkt: [21763, 16762],
      hak: "Ta bańka jest tak wielka, że światło przelatuje przez nią 40 lat.",
      liczba: ["40 lat świetlnych", "średnica bańki"],
      sekcje: [
        { p: "Co to jest?", t: "Bańka gazu i pyłu wokół młodej gromady gwiazd NGC 3324." },
        { p: "Dlaczego tak wygląda?", t: "Gwiazdy w środku są młode, gorące i świecą tak mocno, że ich promieniowanie i wiatr rozpychają gaz na boki. W środku zostaje świecący gaz (tu niebieski), a na brzegach piętrzy się brązowy pył." }
      ],
      pytanie: {
        p: "Co wydmuchało tę bańkę?",
        odp: ["Wybuch supernowej", "Światło i wiatr młodych gwiazd", "Czarna dziura"], ok: 1,
        wyj: "Gorące, młode gwiazdy z gromady NGC 3324. Ich promieniowanie i wiatr gwiazdowy od milionów lat rozpychają gaz na boki."
      },
      etapZycia: "g-zaplon",
      dociekliwi: "Kolory na tym obrazie są przetłumaczone. Roman rejestruje bliską podczerwień, której oko nie widzi, a najkrótszym falom przypisano kolor niebieski. Zjonizowany wodór świeci głównie czerwonym światłem H-alfa (656 nm), ale ta długość fali trafia do najkrótszego filtra Romana (F062), dlatego na tym obrazie zjonizowany gaz jest niebieski. Gaz ściśnięty na brzegu bańki może zapaść się pod własnym ciężarem – tak promieniowanie jednych gwiazd może wywołać powstawanie kolejnych. NASA zwraca uwagę na pyłową kolumnę w lewej górnej części bańki: prawdopodobnie wyrzeźbiło ją światło masywnych gwiazd gromady i możliwe, że rodzą się w niej nowe gwiazdy.",
      view: { x: 21763, y: 17200, w: 14000 }
    },
    {
      id: "klify", modul: "spacer", nr: 2,
      tytul: "Kosmiczne Klify", podtytul: "tu w 2022 r. patrzył Webb",
      punkt: [22457, 20197], obrysWebb: true,
      hak: "Słynne zdjęcie Webba, które w 2022 r. obiegło świat, to tylko ten prostokąt.",
      liczba: ["16 lat świetlnych", "szerokość zdjęcia Webba"],
      sekcje: [
        { p: "Co to jest?", t: "Dolna krawędź bańki Gum 31. Przerywana linia pokazuje, ile z niej sfotografował Teleskop Jamesa Webba." },
        { p: "Dlaczego tak wygląda?", t: "Światło gwiazd z wnętrza bańki powoli „zjada” ścianę pyłu. Gęstsze kawałki opierają się dłużej, dlatego sterczą z niej szczyty i kolumny – trochę jak skały wyrzeźbione przez wiatr." }
      ],
      pytanie: {
        p: "Te „klify” nie są ze skały. Z czego są?",
        odp: ["Z lodu", "Z gazu i pyłu", "Z metalu"], ok: 1,
        wyj: "Z gazu i pyłu – tak rzadkiego, że na Ziemi uznalibyśmy go za próżnię. Wygląda na lity, bo patrzymy przez warstwę grubą na lata świetlne."
      },
      etapZycia: "g-zapadanie",
      dociekliwi: "Ten sam fragment fotografował wcześniej Hubble (w 2006 i 2008 r., dwa ujęcia) i Webb (w 2022 r., cztery ujęcia). Roman objął go w jednym ze swoich trzech ujęć, razem z dużym otoczeniem. Wszystkie trzy obrazy można porównać w części „Od Hubble'a do Romana”.",
      view: { x: 22457, y: 20197, w: 6500 }
    },
    {
      id: "promienie", modul: "spacer", nr: 3,
      tytul: "Promienie wokół gwiazd", podtytul: "dlaczego jest ich dwanaście?",
      punkt: [14552, 12381],
      hak: "Gwiazdy nie mają „promieni”. Te kreski powstają w samym teleskopie.",
      liczba: ["12", "promieni wokół każdej jasnej gwiazdy"],
      sekcje: [
        { p: "Skąd się biorą?", t: "Światło ugina się na sześciu podporach, które trzymają małe lustro teleskopu. Każda podpora daje dwa promienie – razem dwanaście. To zjawisko nazywa się dyfrakcją." },
        { p: "Odcisk palca teleskopu", t: "Roman: 12 promieni, Webb: 8, Hubble: 4. Po gwiazdach rozpoznasz, który teleskop zrobił zdjęcie." }
      ],
      pytanie: {
        p: "Ile promieni mają gwiazdy na zdjęciach Hubble'a?",
        odp: ["4", "8", "12"], ok: 0,
        wyj: "Cztery. Podpory lustra Hubble'a są ułożone w krzyż, więc promienie z par podpór nakładają się na siebie."
      },
      dociekliwi: "Każda podpora tworzy wzór dyfrakcyjny ustawiony prostopadle do niej. U Hubble'a cztery podpory układają się w krzyż, więc wzory par podpór nakładają się i powstają tylko 4 promienie. U Romana sześć podpór nie leży parami na jednej linii, dlatego promieni jest dwa razy więcej niż podpór. U Webba 6 głównych promieni wynika głównie z sześciokątnych segmentów lustra, a 2 słabsze z pionowej podpory. Okrągłe lustro Romana dodaje jeszcze słabe pierścienie wokół gwiazd.",
      view: { x: 14552, y: 12381, w: 4500 }
    },
    {
      id: "pioropusz", modul: "spacer", nr: 4,
      tytul: "Ciemny pióropusz pyłu", podtytul: "kryjówka rodzących się gwiazd",
      punkt: [12081, 17300],
      hak: "W tej ciemnej chmurze właśnie rodzą się gwiazdy – a Roman widzi je przez pył.",
      liczba: ["10 lat świetlnych", "długość pióropusza"],
      sekcje: [
        { p: "Co to jest?", t: "Gęsty obłok pyłu. Zasłania to, co jest za nim, więc wygląda jak ciemna sylwetka." },
        { p: "Co się tu dzieje?", t: "W prawej kolumnie młoda gwiazda wystrzeliwuje strumień materii – dżet. Drąży on wnękę i ją oświetla. Czerwone grudki u góry to jasne obiekty schowane za pyłem." }
      ],
      pytanie: {
        p: "Dlaczego obiekty schowane za pyłem wyglądają na czerwone?",
        odp: ["Bo są bardzo gorące", "Bo pył przepuszcza głównie dłuższe fale światła", "Bo się od nas oddalają"], ok: 1,
        wyj: "Pył zatrzymuje krótsze fale mocniej niż dłuższe, więc przechodzi głównie „czerwona” część światła. Ten sam efekt sprawia, że Słońce przy zachodzie jest czerwone."
      },
      etapZycia: "g-zapadanie",
      dociekliwi: "Pył rozprasza i pochłania krótsze fale silniej niż dłuższe, więc światło, które przez niego przejdzie, jest bardziej czerwone. Bliska podczerwień przechodzi przez pył łatwiej niż światło widzialne, dlatego Roman widzi rodzące się gwiazdy, których nie widać w zwykłym świetle.",
      view: { x: 12081, y: 17760, w: 4600 }
    },
    {
      id: "planetarna", modul: "spacer", nr: 5,
      tytul: "Mgławica planetarna", podtytul: "pozostałość po umierającej gwieździe",
      punkt: [9985, 20265],
      hak: "Tak kiedyś skończy nasze Słońce.",
      liczba: ["ok. 5 mld lat", "za tyle Słońce zrobi to samo"],
      sekcje: [
        { p: "Co to jest?", t: "Gaz odrzucony przez gwiazdę podobną do Słońca pod koniec jej życia. Gorące jądro gwiazdy oświetla tę gazową otoczkę." },
        { p: "Ciekawostka", t: "Mgławicę kilka lat temu zauważyli astronomowie amatorzy, ale dopiero Roman pokazał jej budowę. Blisko środka widać dwie gwiazdy – nie wiadomo jeszcze, czy są ze sobą związane." }
      ],
      pytanie: {
        p: "Co mgławica planetarna ma wspólnego z planetami?",
        odp: ["Powstają z niej planety", "Nic – to myląca nazwa", "Krążą w niej planety"], ok: 1,
        wyj: "Nic. W XVIII w. William Herschel widział takie mgławice w lunecie jako okrągłe tarcze, podobne do tarcz planet – i nazwa została."
      },
      etapZycia: "g-slonce",
      dociekliwi: "Jeśli mgławica leży w tej samej odległości co Mgławica Carina, ma ok. 0,3 roku świetlnego średnicy. Jej odległość nie jest jednak znana, więc to tylko przybliżenie. Na jednym obrazie widać więc oba końce życia gwiazd: miejsca ich narodzin i pozostałość po umierającej gwieździe.",
      view: { x: 9985, y: 20265, w: 480 }
    },
    {
      id: "galaktyki", modul: "spacer", nr: 6,
      tytul: "Galaktyki w tle", podtytul: "daleko za Drogą Mleczną",
      punkt: [4100, 22780],
      hak: "Te rozmyte plamki to nie gwiazdy, tylko całe galaktyki – każda z miliardami gwiazd.",
      liczba: ["miliony lat świetlnych", "i więcej – tak daleko są galaktyki"],
      sekcje: [
        { p: "Jak je widać?", t: "Patrzymy przez dysk naszej Galaktyki, pełen pyłu. Bliska podczerwień przechodzi przez pył, więc Roman je dostrzega. Jedna z galaktyk jest bardzo czerwona – według NASA prawdopodobnie leży dalej niż większa, żółta po lewej." },
        { p: "Płaskie zdjęcie, głęboki kosmos", t: "Gwiazdy w tym kadrze są od nas zwykle o tysiące lat świetlnych, a galaktyki – o miliony lub miliardy. Na zdjęciu wyglądają, jakby były obok siebie." }
      ],
      pytanie: {
        p: "Co jest dalej od nas?",
        odp: ["Gwiazdy na tym obrazie", "Rozmyte plamki, czyli galaktyki", "Są tak samo daleko"], ok: 1,
        wyj: "Galaktyki – setki lub tysiące razy dalej niż gwiazdy tego kadru. Zdjęcie jest płaskie, więc tego nie widać."
      },
      dociekliwi: "Im dalej galaktyka, tym bardziej jej światło jest przesunięte ku czerwieni przez rozszerzanie się Wszechświata. Czerwony kolor może jednak wynikać także z pyłu, dlatego NASA pisze ostrożnie: „prawdopodobnie”. Pewną odległość daje dopiero widmo galaktyki.",
      view: { x: 4300, y: 22850, w: 1300 }
    },
    {
      id: "wlokna", modul: "spacer", nr: 7,
      tytul: "Niebieskie włókna", podtytul: "ślad Eta Carinae",
      punkt: [14587, 3551],
      hak: "Te włókna oświetla gwiazda, której nawet nie ma w kadrze.",
      liczba: ["kilka mln", "Słońc – tak jasno świeci Eta Carinae"],
      sekcje: [
        { p: "Co to jest?", t: "Niebieskie włókna gazu ze środkowej części Mgławicy Carina. Naukowcy sądzą, że oświetla je Eta Carinae – jeden z najmasywniejszych układów gwiazd w Drodze Mlecznej, leżący poza kadrem." },
        { p: "Zagadka", t: "Po lewej stronie widoku jest zielonkawy trójkąt. Nikt jeszcze nie wie, dlaczego wyróżnia się na tle otoczenia. Może ma inny skład chemiczny." }
      ],
      pytanie: {
        p: "W latach 40. XIX w. Eta Carinae na pewien czas stała się…",
        odp: ["…niewidoczna", "…drugą najjaśniejszą gwiazdą nocnego nieba", "…planetą"], ok: 1,
        wyj: "Przeszła tzw. Wielką Erupcję i przez pewien czas świeciła jaśniej niż prawie wszystkie gwiazdy na niebie."
      },
      etapZycia: "g-supernowa",
      dociekliwi: "Ten widok ma ok. 50 lat świetlnych szerokości. Eta Carinae leży ok. 1° stąd, czyli ok. 140 lat świetlnych w rzucie na niebo (mierząc w poprzek pola widzenia – rzeczywista odległość w przestrzeni może być większa). Kolor zielony na tym obrazie oznacza fale z filtrów F106 i F129 (ok. 1,1–1,3 µm), więc zielony trójkąt jest jaśniejszy w tym zakresie niż otoczenie.",
      view: { x: 14587, y: 5729, w: 13000 }
    },
    {
      id: "ul", modul: "spacer", nr: 8,
      tytul: "Czerwony Ul", podtytul: "pękająca skorupa pyłu",
      punkt: [31350, 11700],
      hak: "Ten obłok przypomina ul. Możliwe, że też jest wydrążony od środka.",
      liczba: ["6 lat świetlnych", "wysokość „ula”"],
      sekcje: [
        { p: "Dlaczego tak wygląda?", t: "Możliwe, że to skorupa pyłu, którą młode gwiazdy rozdmuchały od środka, aż pękła. NASA nazwała ją roboczo „Czerwonym Ulem”." },
        { p: "Jak czytać płaskie zdjęcie?", t: "Ciemna pozioma linia w połowie wysokości sugeruje, że górna część jest bliżej nas i zawija się wokół bańki gazu, a dolna jest otwarta w naszą stronę." }
      ],
      pytanie: {
        p: "Duże jasne gwiazdy na dole tego widoku są…",
        odp: ["…wewnątrz ula", "…przed mgławicą, bliżej Ziemi", "…za mgławicą"], ok: 1,
        wyj: "To gwiazdy pierwszego planu. Leżą między Ziemią a mgławicą, tylko na płaskim zdjęciu wyglądają, jakby były w środku."
      },
      etapZycia: "g-zaplon",
      dociekliwi: "Zdjęcie jest płaskie i nie pokazuje wprost, co jest bliżej, a co dalej. Astronomowie wnioskują o trójwymiarowym kształcie m.in. z tego, jak mocno pył zasłania tło.",
      view: { x: 31500, y: 11850, w: 3400 }
    },
    {
      id: "klejnot", modul: "spacer", nr: 9,
      tytul: "Gromada NGC 3293", podtytul: "po angielsku Gem Cluster, „gromada-klejnot”",
      punkt: [35979, 22362],
      hak: "Gdy na Ziemi żyły dinozaury, tych gwiazd jeszcze nie było.",
      liczba: ["10–20 mln lat", "wiek gromady"],
      sekcje: [
        { p: "Co to jest?", t: "Gromada młodych, w większości masywnych gwiazd. Wszystkie powstały mniej więcej w tym samym czasie z jednego obłoku – to rodzeństwo." },
        { p: "Dlaczego są niebieskie?", t: "Niebieskie gwiazdy są bardzo gorące i jasne. Niebieska mgiełka obok to wodór w tle oraz światło gwiazd odbite od pobliskiego pyłu." }
      ],
      pytanie: {
        p: "Słońce ma 4,6 mld lat. Ile razy młodsze są gwiazdy tej gromady?",
        odp: ["ok. 2 razy", "ok. 20 razy", "kilkaset razy"], ok: 2,
        wyj: "Kilkaset razy. Ta gromada ma 10–20 mln lat, a dinozaury wyginęły 66 mln lat temu – te gwiazdy są od nich młodsze."
      },
      etapZycia: "g-gromada",
      dociekliwi: "NASA podaje wiek ok. 20 mln lat, a wcześniejsze badania mówią raczej o ok. 10 mln lat. Wiek gromady szacuje się z modeli rozwoju gwiazd: najmasywniejsze gwiazdy żyją najkrócej, więc to, które z nich już „zeszły” z ciągu głównego (przestały spalać wodór w jądrze), mówi, ile czasu minęło. Niepewności takich szacunków są duże. Najgęstsza część gromady ma ok. 11 lat świetlnych średnicy.",
      view: { x: 36300, y: 22100, w: 7000 }
    },
    {
      id: "gwiazdy", modul: "spacer", nr: 10,
      tytul: "Ile tu gwiazd?", podtytul: "zwykły kawałek nieba",
      punkt: [40500, 9000], kwadrat: true,
      hak: "W tym małym kwadracie jest ok. 2000 gwiazd. A cały obraz to ponad tysiąc takich kwadratów.",
      liczba: ["ok. 2000", "gwiazd w kwadracie 4 × 4 lata świetlne"],
      sekcje: [
        { p: "Dlaczego tak gęsto?", t: "Patrzymy wzdłuż dysku Drogi Mlecznej. Kwadrat na zdjęciu to w rzeczywistości bardzo długi „tunel” w przestrzeni, pełen gwiazd na różnych głębokościach. Większość z nich nie należy do Mgławicy Carina." }
      ],
      pytanie: {
        p: "Ile gwiazd jest wokół Słońca w sześcianie o boku 4 lat świetlnych?",
        odp: ["Średnio mniej niż jedna", "Ok. 100", "Ok. 2000"], ok: 0,
        wyj: "Średnio mniej niż jedna! Tu widać 2000, bo kwadrat na zdjęciu to tunel ciągnący się przez tysiące lat świetlnych."
      },
      dociekliwi: "Kwadrat ma 1000 × 1000 pikseli. Gwiazdy liczyliśmy automatycznie, szukając lokalnych maksimów jasności. Słabe gwiazdy przy jasnych mogą zostać pominięte, a niektóre plamki pyłu policzone, dlatego wynik jest przybliżony. Według NASA Roman ma w ok. miesiąc skatalogować ok. 20 mld obiektów w Drodze Mlecznej.",
      view: { x: 40500, y: 9000, w: 1700 }
    },

    /* ---------- SKALA ---------- */
    {
      id: "rozmiar", modul: "skala",
      tytul: "Jak duży jest ten obraz?",
      hak: "Światło potrzebuje 180 lat, żeby przelecieć przez ten obraz od brzegu do brzegu.",
      liczba: ["ok. 180", "lat świetlnych szerokości"],
      sekcje: [
        { p: "Na niebie i w przestrzeni", t: "Na niebie obraz ma 1,4° szerokości. Mgławica jest ok. 7600 lat świetlnych od nas, więc w przestrzeni to ok. 180 lat świetlnych. Podziałka w prawym dolnym rogu zmienia się przy przybliżaniu." }
      ],
      pytanie: {
        p: "Ile lat leci do nas światło z tej mgławicy?",
        odp: ["8 minut", "180 lat", "ok. 7600 lat"], ok: 2,
        wyj: "Ok. 7600 lat. Światło, które dziś widzi Roman, wyruszyło, zanim ludzie wynaleźli pismo. 8 minut leci do nas światło Słońca."
      },
      dociekliwi: "Rozmiar liczymy z kąta i odległości: 1,4° to 0,0244 radiana, a 0,0244 × 7600 ≈ 185 lat świetlnych. To przybliżenie: odległość do mgławicy znamy z dokładnością do kilku procent, a różne jej części mogą leżeć w różnych odległościach. Środek obrazu pokazujemy w pełnej rozdzielczości (wersja NASA przycięta o czarne brzegi). Brzegi pełnego kadru pochodzą z mniejszego podglądu, dlatego po przybliżeniu są rozmyte.",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "ksiezyc", modul: "skala",
      tytul: "Księżyc dla porównania",
      hak: "Na niebie ten obraz zajmuje tyle miejsca, co prawie trzy Księżyce w pełni.",
      liczba: ["ok. 0,5°", "średnica tarczy Księżyca"],
      sekcje: [
        { p: "Czy można to zobaczyć?", t: "Mgławica Carina leży na niebie półkuli południowej. Z Polski nigdy nie wschodzi nad horyzont." }
      ],
      pytanie: {
        p: "Gdzie trzeba pojechać, żeby zobaczyć Mgławicę Carina na własne oczy?",
        odp: ["Wystarczy wyjść w nocy za miasto", "Na półkulę południową, np. do Chile albo Australii", "Na biegun północny"], ok: 1,
        wyj: "Na półkulę południową. Tam przy ciemnym niebie mgławica jest widoczna nawet gołym okiem jako jasna mgiełka w Drodze Mlecznej."
      },
      dociekliwi: "Tarcze są narysowane w skali obrazu: średnica 0,52° to ok. 17 tys. pikseli. Jedno ujęcie kamery Romana (18 detektorów) obejmuje ok. 0,28 stopnia kwadratowego, czyli więcej niż powierzchnia tarczy Księżyca (ok. 0,21 stopnia kwadratowego).",
      view: { x: 22840, y: 14203, w: 52000 }
    },
    {
      id: "pola", modul: "skala",
      tytul: "Pola widzenia teleskopów",
      hak: "Jedno ujęcie Romana obejmuje ok. 100 razy więcej nieba niż jedno ujęcie kamery Webba.",
      liczba: ["ok. 100 ×", "więcej nieba w jednym ujęciu niż u Webba"],
      sekcje: [
        { p: "Co pokazują ramki?", t: "Ile nieba widzi naraz kamera Hubble'a, kamera Webba i jeden z 18 detektorów Romana. Wszystko w tej samej skali, w miejscu zdjęcia Kosmicznych Klifów." },
        { p: "A szczegóły?", t: "Roman pokazuje szczegóły z ostrością podobną jak Hubble. Jego siła to zasięg: fotografuje ogromne obszary nieba naraz." }
      ],
      dociekliwi: "Liczyliśmy z rozmiarów pól widzenia: Roman WFI ok. 0,281 stopnia kwadratowego (ok. 1010 minut kątowych kwadratowych), Webb NIRCam dwa moduły po 2,2′ × 2,2′ (ok. 9,7), Hubble WFC3/IR 136″ × 123″ (ok. 4,6), Hubble ACS 202″ × 202″ (ok. 11,3). Całe ujęcie Romana to więc ok. 100 razy więcej nieba niż NIRCam i ok. 200 razy więcej niż WFC3/IR. Ramki ustawiono równolegle do krawędzi obrazu. Prawdziwe ujęcia mogą być obrócone. Przerywana linia to obrys zdjęcia Webba z 2022 r.",
      view: { x: 22457, y: 20197, w: 8600 }
    },
    {
      id: "detektory", modul: "skala",
      tytul: "18 detektorów",
      hak: "Kamera Romana ma ok. 300 milionów pikseli. Jedno ujęcie wygląda jak kosmita z gry Space Invaders z 1978 r.",
      liczba: ["18 × 16 mln", "pikseli w kamerze Romana"],
      sekcje: [
        { p: "Przerwy", t: "Między detektorami są przerwy. Teleskop robi więc kilka ujęć lekko przesuniętych względem siebie i w ten sposób wypełnia luki." }
      ],
      pytanie: {
        p: "Po co teleskop robi kilka lekko przesuniętych ujęć tego samego miejsca?",
        odp: ["Żeby wypełnić przerwy między detektorami", "Żeby zrobić zdjęcie 3D", "Żeby oszczędzić prąd"], ok: 0,
        wyj: "Żeby wypełnić przerwy między detektorami. Przy okazji poprawia to ostrość i pozwala usunąć wady pojedynczych pikseli."
      },
      dociekliwi: "Przesuwanie teleskopu o niewielkie odległości między ujęciami nazywa się po angielsku dithering. Położenie ujęcia na obrazie pochodzi z wycieczki NASA po tym zdjęciu. Porównanie do Space Invaders pochodzi od NASA.",
      view: { x: 22840, y: 14203, w: 52000 }
    },
    {
      id: "mozaika", modul: "skala",
      tytul: "Mozaika z trzech ujęć",
      hak: "Trzy ujęcia, 9 godzin. Starszym teleskopom zajęłoby to ponad miesiąc.",
      liczba: ["9 godzin", "na cały obraz"],
      sekcje: [
        { p: "Jak powstał obraz?", t: "Złożono go z trzech ujęć ustawionych obok siebie. Linia pokazuje granicę sfotografowanego obszaru, a schodkowe brzegi to kształt pola widzenia kamery." }
      ],
      dociekliwi: "Roman to teleskop przeglądowy: ma szybko fotografować duże obszary nieba. Ciekawe miejsca mogą potem dokładnie zbadać inne teleskopy, np. Hubble i Webb. W przeglądzie płaszczyzny Galaktyki (Galactic Plane Survey) Roman ma wrócić także do Mgławicy Carina.",
      view: { x: 22840, y: 14203, w: 49000 }
    },
    {
      id: "piksel", modul: "skala", uklad: [21800, 17000], kino: true, licznik: true, czas: 16000, ruch: "sinus", pion: { w: 0.34 },
      tytul: "Jeden piksel",
      hak: "Cały Układ Słoneczny, aż po Neptuna, zmieściłby się w ćwierci jednego piksela tego obrazu.",
      liczba: ["ok. 250 j.a.", "szerokość jednego piksela w odległości mgławicy"],
      sekcje: [
        { p: "Co to j.a.?", t: "Jednostka astronomiczna: średnia odległość Ziemi od Słońca, ok. 150 mln km." },
        { p: "Voyager 1", t: "Najdalszy obiekt wysłany przez ludzi leci od 1977 r. 18 listopada 2026 r. oddalił się od Ziemi na jedną dobę świetlną (ok. 173 j.a.). To wciąż mniej niż szerokość jednego piksela." }
      ],
      pytanie: {
        p: "Ile czasu leciałby Voyager 1 przez cały ten obraz?",
        odp: ["ok. 50 lat", "ok. 3 tysiące lat", "ok. 3 miliony lat"], ok: 2,
        wyj: "Ok. 3 milionów lat – choć pędzi z prędkością ok. 17 km/s, czyli ponad 60 tys. km/h."
      },
      dociekliwi: "Rachunek: jeden piksel to na niebie 0,11 sekundy kątowej, czyli 0,11 / 206 265 radiana. Po pomnożeniu przez 7600 lat świetlnych i 63 241 j.a. w roku świetlnym wychodzi ok. 256 j.a. Orbity planet są w skali, a same planety i Słońce są powiększone, żeby było je widać. To rysunek, nie zdjęcie.",
      view: { x: 21800.15, y: 17000.5, w: 0.62 }
    },
    {
      id: "odjazd", modul: "skala", uklad: [21800, 17000], kino: true, licznik: true,
      odWidoku: { x: 21800.15, y: 17000.5, w: 0.62 }, czas: 22000, opoznienie: 2500, ruch: "sinus",
      tytul: "Od Układu Słonecznego do całej mgławicy",
      hak: "Teraz w drugą stronę: oddalamy się od Układu Słonecznego, aż zobaczymy cały obraz Romana.",
      liczba: ["ok. 11,7 mln j.a.", "szerokość całego obrazu w odległości mgławicy"],
      sekcje: [
        { p: "Co pokazuje odjazd", t: "Zaczynamy od Układu Słonecznego narysowanego w skali zdjęcia i oddalamy się do całego obrazu. Kółko pokazuje, gdzie zmieściłby się Układ Słoneczny." },
        { p: "Licznik", t: "Duża liczba na ekranie to szerokość widoku: najpierw w jednostkach astronomicznych, potem w latach świetlnych." }
      ],
      pytanie: {
        p: "Ile jednostek astronomicznych ma jeden rok świetlny?",
        odp: ["ok. 365", "ok. 1000", "ok. 63 000"], ok: 2,
        wyj: "Ok. 63 000. Odległość Ziemia–Słońce światło pokonuje w ok. 8 minut, a w ciągu roku – ponad 63 tysiące takich odcinków."
      },
      dociekliwi: "Obraz ma 45 680 pikseli szerokości, a jeden piksel to w odległości mgławicy ok. 256 j.a. Razem: ok. 11,7 mln j.a., czyli ok. 185 lat świetlnych.",
      view: { x: 22840, y: 14203, w: 45680 }
    },

    /* ---------- SKALA MAKRO: od nieba do granicy widzialnego Wszechświata ---------- */
    {
      id: "m-niebo", modul: "skala", scena: "makro", widok: "niebo", krotki: "Na niebie",
      zdanie: "Przenieśliśmy się na mapę całego nieba – satelita Gaia złożył ją z pomiarów ponad 1,8 mld gwiazd.",
      tytul: "Gdzie to jest na niebie?",
      hak: "Tak wygląda całe niebo rozłożone jak mapa świata. Jasny pas to nasza Galaktyka widziana od środka.",
      liczba: ["7", "pierwszych zdjęć Romana zaznaczonych na mapie"],
      sekcje: [
        { p: "Gdzie jest mgławica", t: "W jasnym pasie Drogi Mlecznej, na niebie południowym. Pulsujące kółko pokazuje miejsce zdjęcia Romana – całe zdjęcie to na tej mapie maleńki prostokąt." },
        { p: "Siedem pierwszych zdjęć", t: "Małe kółka pokazują miejsca wszystkich siedmiu zdjęć, które NASA opublikowała 7 grudnia 2026 r. Z Polski dobrze widać tylko Mgławicę Oriona. Środek Drogi Mlecznej wschodzi latem bardzo nisko, a pozostałe cele leżą na niebie południowym." },
        { p: "Z Polski jej nie zobaczysz", t: "Mgławica Carina leży daleko na południowym niebie i nad Polską nigdy nie wschodzi. Widać ją dopiero z południa, np. z Australii, Chile albo RPA." },
        { p: "Dlaczego owal?", t: "Mapa świata pokazuje całą kulę ziemską, a ta mapa – całą sferę nieba wokół nas. Dlatego ma kształt owalu." }
      ],
      pytanie: {
        p: "Dlaczego Droga Mleczna wygląda na niebie jak pas?",
        odp: ["Bo Galaktyka jest płaska jak dysk, a my jesteśmy w jej środku", "Bo gwiazdy przypadkiem ułożyły się w linię", "Bo to smuga chmur w atmosferze"], ok: 0,
        wyj: "Patrzymy na płaski dysk od środka. W kierunku dysku widać mnóstwo gwiazd, które zlewają się w jasny pas."
      },
      uwaga: "Mapa: ESA/Gaia/DPAC (Gaia EDR3), podziękowania: A. Moitinho, licencja CC BY-SA 3.0 IGO. Kółka: współrzędne obiektów z pierwszych zdjęć Romana.",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "m-galaktyka", modul: "skala", scena: "makro", widok: "galaktyka", krotki: "W Galaktyce",
      zdanie: "Wznosimy się ponad Drogę Mleczną – to rysunek oparty na danych z Gai, bo z zewnątrz nikt jej nie sfotografował.",
      tytul: "Gdzie to jest w Drodze Mlecznej?",
      hak: "Mgławica Carina leży w sąsiednim ramieniu Galaktyki, bliżej jej środka niż my.",
      liczba: ["ok. 100 000", "lat świetlnych średnicy ma Droga Mleczna"],
      sekcje: [
        { p: "Gdzie jesteśmy", t: "Słońce leży ok. 26 000 lat świetlnych od środka Galaktyki, w niewielkim ramieniu Oriona." },
        { p: "Gdzie jest mgławica", t: "Ok. 7600 lat świetlnych od nas, w ramieniu Strzelca (ang. Carina–Sagittarius Arm). Całe zdjęcie Romana (ok. 180 lat świetlnych) byłoby w tej skali mniejsze niż kropka." },
        { p: "Inne cele Romana", t: "Mgławica Oriona leży ok. 1300 lat świetlnych od nas, w naszym ramieniu. Gwiazda Beta Carinae ze zdjęcia koronografu jest tylko 113 lat świetlnych stąd – w tej skali to prawie to samo miejsce co Słońce. Środek Galaktyki Roman sfotografował jako mozaikę z ok. 300 mln gwiazd." },
        { p: "To nie jest zdjęcie", t: "Nikt nie sfotografował Galaktyki z zewnątrz – żaden statek nie wyleciał tak daleko. To rysunek artysty oparty na danych z satelity Gaia, który zbadał prawie 2 mld gwiazd naszej Galaktyki." }
      ],
      pytanie: {
        p: "Ile czasu leciało do nas światło z Mgławicy Carina?",
        odp: ["ok. 8 minut", "ok. 7600 lat", "ok. 100 000 lat"], ok: 1,
        wyj: "Rok świetlny to odległość, którą światło pokonuje w rok. Mgławica jest ok. 7600 lat świetlnych od nas, więc jej światło leciało ok. 7600 lat. Przez 8 minut leci do nas światło Słońca."
      },
      uwaga: "Mapa: ESA/Gaia/DPAC, Stefan Payne-Wardenaar, licencja CC BY-SA 3.0 IGO. Środek Galaktyki: NASA, STScI, Caltech/IPAC (Roman). Położenia mgławic wyliczone z ich współrzędnych na niebie i odległości.",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "m-grupa", modul: "skala", scena: "makro", widok: "andromeda", krotki: "Grupa Lokalna",
      zdanie: "Opuszczamy Drogę Mleczną – najbliższa duża galaktyka, Andromeda, jest 2,5 mln lat świetlnych stąd.",
      tytul: "Poza Drogą Mleczną",
      hak: "Światło Andromedy leciało do nas 2,5 mln lat – dłużej, niż istnieje nasz gatunek.",
      liczba: ["2,5 mln", "lat świetlnych do najbliższej dużej galaktyki"],
      sekcje: [
        { p: "Andromeda", t: "Najbliższa duża galaktyka, podobna do naszej. W ciemną noc widać ją gołym okiem jako mglistą plamkę – to jeden z najdalszych obiektów, jakie można zobaczyć bez teleskopu." },
        { p: "Zdjęcie Andromedy", t: "To największa mozaika w historii Hubble'a: ok. 600 ujęć zbieranych przez ponad 10 lat. Widać na niej ok. 200 mln gwiazd. W planach Romana są panoramy Andromedy i galaktyki Trójkąta." },
        { p: "Wielki Obłok Magellana", t: "Galaktyka-satelita Drogi Mlecznej, ok. 163 000 lat świetlnych od nas. Roman sfotografował jej gęstą „poprzeczkę” z gwiazd – zdjęcie jest w kółku." },
        { p: "To wizualizacja w skali", t: "Patrzymy z góry na płaszczyznę Drogi Mlecznej. Kierunki odpowiadają położeniu galaktyk na niebie, a odległości od nas są prawdziwe. Zdjęcia w kółkach i zdjęcie Andromedy są prawdziwe; Drogę Mleczną pokazuje rysunek oparty na danych z Gai." }
      ],
      pytanie: {
        p: "Ile razy dalej od nas jest Andromeda niż Mgławica Carina?",
        odp: ["ok. 3 razy", "ok. 30 razy", "ok. 330 razy"], ok: 2,
        wyj: "2 500 000 : 7600 ≈ 330. Gdyby mgławica była 1 m od nas, Andromeda byłaby ok. 330 m od nas."
      },
      uwaga: "Droga Mleczna: ESA/Gaia/DPAC, Stefan Payne-Wardenaar (CC BY-SA 3.0 IGO). Andromeda: NASA, ESA, Benjamin F. Williams, Zhuo Chen (University of Washington), L. Clifton Johnson (Northwestern); opracowanie: Joseph DePasquale (STScI). Wielki Obłok Magellana: NASA, STScI, Caltech/IPAC (Roman). Galaktyka Trójkąta i Mały Obłok Magellana – rysunek w skali.",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "m-dalej", modul: "skala", scena: "makro", widok: "dalej", krotki: "Gromady",
      zdanie: "Dalej są gromady galaktyk. Dwie z nich sfotografował Roman: Fornax A i gromadę Abell 3128.",
      tytul: "Sąsiednie gromady galaktyk",
      hak: "Światło z Fornax A wyruszyło do nas mniej więcej wtedy, gdy na Ziemi wyginęły dinozaury.",
      liczba: ["ok. 800 mln", "lat świetlnych do gromady Abell 3128"],
      sekcje: [
        { p: "Fornax A", t: "Galaktyka ok. 65 mln lat świetlnych od nas, na skraju gromady galaktyk w gwiazdozbiorze Pieca. Rozmyte „muszle” z gwiazd wokół niej to ślady dawnych zderzeń z mniejszymi galaktykami." },
        { p: "Gromada w Pannie", t: "Najbliższa duża gromada galaktyk, ok. 54 mln lat świetlnych od nas. Należy do niej ponad tysiąc galaktyk." },
        { p: "Laniakea", t: "Supergromada, do której należy nasza Grupa Lokalna. Ma ok. 520 mln lat świetlnych średnicy, a my jesteśmy na jej obrzeżu. Linia pokazuje jej przybliżony zasięg." },
        { p: "Abell 3128", t: "Gromada kilkuset galaktyk ok. 800 mln lat świetlnych od nas. Na zdjęciu Romana widać też tysiące galaktyk położonych jeszcze dalej." },
        { p: "To wizualizacja w skali", t: "Kierunki odpowiadają położeniu na niebie, a odległości są prawdziwe. Zdjęcia w kółkach to prawdziwe zdjęcia Romana." }
      ],
      pytanie: {
        p: "Kiedy wyruszyło światło, które Roman złapał z Fornax A?",
        odp: ["ok. 6500 lat temu", "ok. 65 mln lat temu", "ok. 6,5 mld lat temu"], ok: 1,
        wyj: "Ok. 65 mln lat temu – mniej więcej wtedy, gdy na Ziemi wyginęły dinozaury (66 mln lat temu)."
      },
      uwaga: "Fornax A i NGC 1317, Abell 3128: NASA, STScI, Caltech/IPAC (Roman). Odległość Fornax A: NASA podaje 60–65 mln lat świetlnych. Zasięg Laniakei: R. B. Tully i in., Nature 513 (2014), w przybliżeniu.",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "m-siec", modul: "skala", scena: "makro", widok: "siec", krotki: "Sieć galaktyk",
      zdanie: "Tak rozkładają się galaktyki w największej skali. To prawdziwa mapa z przeglądu DESI, z Ziemią w środku.",
      tytul: "Kosmiczna sieć",
      hak: "Każdy punkt na tej mapie to galaktyka. Razem tworzą sieć nitek i pustek.",
      liczba: ["ponad 47 mln", "galaktyk i kwazarów zmierzył przegląd DESI"],
      sekcje: [
        { p: "Skąd ta mapa", t: "Przegląd DESI przez pięć lat mierzył odległości do galaktyk i kwazarów teleskopem w Arizonie. Ilustracja pokazuje cienki wycinek jego trójwymiarowej mapy." },
        { p: "Nitki i pustki", t: "Galaktyki skupiają się w gromadach i długich nitkach, a między nimi są ogromne pustki. Ten wzór zaczął się od drobnych nierówności tuż po Wielkim Wybuchu, a grawitacja przez miliardy lat go wzmacniała." },
        { p: "Czarne kliny", t: "W tych kierunkach patrzymy przez dysk naszej Galaktyki. Jej pył i gwiazdy zasłaniają dalekie obiekty." },
        { p: "Najdalsze punkty", t: "Światło najdalszych obiektów na tej mapie leciało do nas ok. 11 mld lat." }
      ],
      pytanie: {
        p: "Dlaczego na mapie są czarne kliny bez galaktyk?",
        odp: ["Bo tam nie ma galaktyk", "Bo zasłania je pył i gwiazdy naszej Galaktyki", "Bo tam kończy się Wszechświat"], ok: 1,
        wyj: "W tych kierunkach patrzymy przez dysk Drogi Mlecznej. Pył i gwiazdy zasłaniają dalekie galaktyki, więc przegląd ich tam nie mierzył."
      },
      uwaga: "Mapa: DESI Collaboration/NOIRLab, C. Lamman (CC BY 4.0). Usunęliśmy z niej powiększenie środka, które zasłaniało prawą część wycinka. Skala przybliżona: najdalsze punkty są dziś ok. 19 mld lat świetlnych od nas, a ich światło leciało ok. 11 mld lat.",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "m-krawedz", modul: "skala", scena: "makro", widok: "krawedz", krotki: "Granica",
      zdanie: "Jeszcze dalej leżą najdalsze znane galaktyki, a za nimi granica tego, co w ogóle możemy zobaczyć.",
      zdanie2: "To najstarsze światło we Wszechświecie. Wyruszyło ok. 380 000 lat po Wielkim Wybuchu, a satelita Planck zmierzył je na całym niebie.",
      tytul: "Granica widzialnego Wszechświata",
      hak: "Dalej już nie zajrzymy: światło spoza tej granicy nie zdążyło do nas dolecieć.",
      liczba: ["ok. 93 mld", "lat świetlnych średnicy ma obserwowalny Wszechświat"],
      sekcje: [
        { p: "Najdalsze galaktyki", t: "Pierwsze głębokie pole Teleskopu Webba (2022) to skrawek nieba wielkości ziarenka piasku trzymanego na wyciągnięcie ręki. Światło wielu galaktyk na tym zdjęciu leciało do nas ponad 13 mld lat." },
        { p: "Promieniowanie tła", t: "Najstarsze światło, jakie możemy zobaczyć, wyruszyło, gdy Wszechświat miał ok. 380 000 lat. Drobne różnice temperatury na mapie z satelity Planck to zalążki przyszłych gromad galaktyk." },
        { p: "Dlaczego 93, a nie 27,6 mld?", t: "Najstarsze światło leciało do nas ok. 13,8 mld lat, ale Wszechświat w tym czasie się rozszerzał. Miejsca, z których wyruszyło, są dziś znacznie dalej." },
        { p: "To wizualizacja w skali", t: "Granica i położenie zdjęcia Webba są w skali. Mapa Plancka to prawdziwe pomiary całego nieba." }
      ],
      pytanie: {
        p: "Jak daleko w przeszłość widzimy, patrząc na najdalsze galaktyki?",
        odp: ["ok. 13 mln lat", "ok. 13 mld lat", "ok. 13 bln lat"], ok: 1,
        wyj: "Światło najdalszych galaktyk wyruszyło ponad 13 mld lat temu, niedługo po powstaniu Wszechświata (ok. 13,8 mld lat temu)."
      },
      uwaga: "Głębokie pole: NASA, ESA, CSA, STScI (gromada SMACS 0723). Mapa promieniowania tła: ESA/Planck Collaboration (2018).",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "m-czas", modul: "skala", scena: "makro", widok: "czas", krotki: "W czasie",
      tytul: "Patrząc dalej, patrzymy wstecz",
      hak: "Im dalej coś jest, tym starsze światło od tego do nas dociera.",
      liczba: ["ok. 13,8 mld lat", "leciało najstarsze światło, jakie widzimy"],
      sekcje: [
        { p: "Jak czytać oś", t: "Każda kreska oznacza 10 razy dalej w przeszłość. Przy obiektach z tej podróży widać, co działo się na Ziemi, gdy wyruszało ich światło." },
        { p: "Mgławica Carina", t: "Widzimy ją taką, jaka była ok. 7600 lat temu, gdy w Europie powstawały pierwsze wioski rolników. Jak wygląda dziś, zobaczą ludzie za 7600 lat." }
      ],
      os: [
        ["13,8 mld lat temu", "Promieniowanie tła: Wszechświat ma ok. 380 000 lat."],
        ["ok. 4,6 mld lat temu", "Gromada z głębokiego pola Webba: powstaje Układ Słoneczny."],
        ["ok. 800 mln lat temu", "Abell 3128: na Ziemi żyją głównie organizmy jednokomórkowe."],
        ["ok. 65 mln lat temu", "Fornax A: tuż po wyginięciu dinozaurów."],
        ["ok. 2,5 mln lat temu", "Andromeda: pierwsi przedstawiciele rodzaju Homo."],
        ["ok. 163 tys. lat temu", "Wielki Obłok Magellana: Homo sapiens żyje tylko w Afryce."],
        ["ok. 26 tys. lat temu", "Środek Galaktyki: szczyt ostatniego zlodowacenia."],
        ["ok. 7600 lat temu", "Mgławica Carina: pierwsze wioski rolników w Europie Środkowej."],
        ["ok. 1300 lat temu", "Mgławica Oriona: wczesne średniowiecze."],
        ["ok. 113 lat temu", "Beta Carinae: tuż przed I wojną światową."]
      ],
      pytanie: {
        p: "Gdyby w Mgławicy Carina dziś wybuchła gwiazda, kiedy zobaczylibyśmy to na Ziemi?",
        odp: ["Od razu", "Za ok. 7600 lat", "Nigdy"], ok: 1,
        wyj: "Światło z wybuchu potrzebowałoby ok. 7600 lat, żeby do nas dolecieć."
      },
      dociekliwi: "Gwiazda Eta Carinae z tej mgławicy pojaśniała gwałtownie w latach 40. XIX wieku i przez chwilę była jedną z najjaśniejszych gwiazd nieba. Astronomowie widzieli to wtedy, ale naprawdę stało się to tysiące lat wcześniej. Dla dalekich galaktyk oś pokazuje, jak długo leciało światło, a nie dzisiejszą odległość.",
      view: { x: 22840, y: 14203, w: 45680 }
    },

    /* ---------- FILTRY I KOLORY (przełącznik kanałów na obrazie) ---------- */
    {
      id: "k-kanaly", modul: "kolory", kanaly: { start: { r: 1, g: 1, b: 1 } }, widmo: "roman",
      tytul: "Skąd biorą się kolory?",
      hak: "Kamera Romana nie widzi kolorów. Każde jej zdjęcie jest czarno-białe.",
      liczba: ["7", "filtrów, przez które sfotografowano ten obraz"],
      sekcje: [
        { p: "Filtr", t: "Przed kamerą obraca się koło z filtrami. Każdy przepuszcza tylko jeden zakres fal. Liczba w nazwie to długość fali w setnych częściach mikrometra: F062 to 0,62 µm, F213 to 2,13 µm." },
        { p: "Kolory umowne", t: "Zdjęcia z siedmiu filtrów połączono w trzy kanały: najkrótsze fale zabarwiono na niebiesko, średnie na zielono, najdłuższe na czerwono. Kolejność jest jak w tęczy, tylko przesunięta w podczerwień." },
        { p: "Spróbuj", t: "Włączaj i wyłączaj kanały przyciskami powyżej – także wszystkie naraz. Przycisk „czarno-biało” pokazuje kanał tak, jak widzi go kamera." }
      ],
      pytanie: {
        p: "Jakiego koloru jest podczerwień?",
        odp: ["Czerwonego", "Żadnego – nie widzimy jej, więc kolor nadaje się umownie", "Niebieskiego"], ok: 1,
        wyj: "Kolor to wrażenie, które powstaje w oku i mózgu tylko dla fal od ok. 0,4 do 0,7 µm. Podczerwieni nie widzimy, więc na zdjęciach dostaje kolory umowne."
      },
      dociekliwi: "Kanały tego obrazu: niebieski = F062 + F087, zielony = F106 + F129, czerwony = F158 + F184 + F213. NASA nie opublikowała osobnych zdjęć z poszczególnych filtrów, dlatego przełącznik rozdziela gotowy kolorowy obraz na trzy kanały. To przybliżenie surowych danych, a nie same dane.",
      view: { x: 22457, y: 20197, w: 9000 }
    },
    {
      id: "k-niebieski", modul: "kolory", kanaly: { start: { b: 1, szary: 1 } },
      tytul: "Najkrótsze fale",
      hak: "Na zwykłych zdjęciach ta mgławica jest różowa. Na zdjęciu Romana jest niebieska.",
      liczba: ["0,656 µm", "czerwone światło wodoru – u Romana trafia do kanału niebieskiego"],
      sekcje: [
        { p: "Dlaczego niebieska?", t: "Wodór oświetlony przez gorące gwiazdy świeci czerwonym światłem o długości 0,656 µm. U Romana to jedna z najkrótszych fal, więc trafia do kanału niebieskiego. Kolory przesunęły się razem z całą skalą." },
        { p: "Co widać w tym kanale", t: "Jasno świeci gaz ogrzany przez gorące gwiazdy. Gęsty pył zatrzymuje te fale najmocniej, dlatego obłoki wyglądają jak ciemne sylwetki." }
      ],
      pytanie: {
        p: "Dlaczego obłoki pyłu są w tym kanale ciemne?",
        odp: ["Bo pył jest czarny jak sadza", "Bo pył zatrzymuje krótkie fale, a gwiazdy za nim są zasłonięte", "Bo w obłokach nie ma gwiazd"], ok: 1,
        wyj: "W obłokach i za nimi są gwiazdy, ale krótkie fale nie przechodzą przez pył. Sprawdź kanał czerwony w następnym kroku."
      },
      view: { x: 22457, y: 20197, w: 9000 }
    },
    {
      id: "k-czerwony", modul: "kolory", kanaly: { start: { r: 1, szary: 1 } },
      tytul: "Najdłuższe fale",
      hak: "W kanale czerwonym pył prawie znika, a w obłokach pojawiają się gwiazdy.",
      liczba: ["2,13 µm", "najdłuższa fala w tym obrazie (filtr F213)"],
      sekcje: [
        { p: "Co widać", t: "Ciemne pasma pyłu są tu dużo jaśniejsze, a w miejscach, które w kanale niebieskim były ciemne, widać gwiazdy. Przełącz kanały i porównaj." },
        { p: "Ile przechodzi", t: "Weźmy obłok, przez który przechodzi tylko 1 na 10 000 fotonów światła widzialnego. Z fotonów o długości 2,1 µm przejdzie mniej więcej co trzeci." },
        { p: "Dlaczego", t: "Drobinki pyłu są mniejsze od długości tych fal, więc słabo je rozpraszają. Dlatego teleskopy na podczerwień zaglądają tam, gdzie rodzą się gwiazdy." }
      ],
      pytanie: {
        p: "Ta sama zasada działa na Ziemi. Dlaczego zachodzące Słońce jest czerwone?",
        odp: ["Bo wieczorem Słońce stygnie", "Bo powietrze rozprasza krótsze fale, a dłuższe, czerwone przechodzą", "Bo odbija się w morzu"], ok: 1,
        wyj: "Wieczorem światło idzie przez grubą warstwę powietrza. Krótsze fale (niebieskie) rozpraszają się po drodze, dłuższe (czerwone) docierają do nas. W pyle kosmicznym dzieje się to samo, tylko silniej."
      },
      view: { x: 22457, y: 20197, w: 9000 }
    },
    {
      id: "k-hubble", modul: "kolory", warstwy: { hubble: 1 }, widmo: "hubble",
      kanaly: { start: { r: 1, g: 1, b: 1 }, etykiety: { r: ["siarka", "filtr F673N"], g: ["wodór i azot", "filtr F658N"], b: ["tlen", "filtr F502N"] } },
      tytul: "Kolory Hubble'a znaczą coś innego",
      hak: "Na zdjęciu Hubble'a z 2008 r. kolor nie oznacza długości fali, tylko rodzaj gazu.",
      liczba: ["3", "wąskie filtry: tlen, wodór, siarka"],
      sekcje: [
        { p: "Wąskie filtry", t: "Każdy przepuszcza tylko światło jednego gazu: tlenu (F502N), wodoru z domieszką azotu (F658N) i siarki (F673N). Wszystkie trzy leżą w zakresie, który widzimy." },
        { p: "Mapa gazów", t: "Kolory umówiono tak: tlen niebieski, wodór zielony, siarka czerwona. Tlen świeci blisko gorących gwiazd, siarka na brzegach obłoków." },
        { p: "Spróbuj", t: "Wyłącz tlen albo siarkę i zobacz, gdzie który gaz znika." }
      ],
      pytanie: {
        p: "Co oznacza niebieski kolor na tym zdjęciu Hubble'a?",
        odp: ["Że jest tam zimno", "Że świeci tam tlen", "Że jest tam woda"], ok: 1,
        wyj: "Kanał niebieski to filtr F502N, który przepuszcza tylko światło tlenu. Kolor oznacza tu rodzaj gazu, a nie temperaturę."
      },
      dociekliwi: "Takie ułożenie kolorów (siarka, wodór, tlen jako czerwony, zielony, niebieski) nazywa się paletą Hubble'a. Na zdjęciach Romana i Webba kolory są ułożone według długości fali, więc nie można ich porównywać jeden do jednego z kolorami Hubble'a.",
      view: { x: 21853, y: 19906, w: 3700, h: 1450, rot: 20.0 }
    },

    /* ---------- ŚWIATŁO I WIDMO ---------- */
    {
      id: "k-widmo", modul: "widmo", scena: "widmo", widok: "widmo", krotki: "Widmo",
      tytul: "Światło, którego nie widzimy",
      hak: "Oko widzi tylko wąski pasek światła. Roman i Webb patrzą dalej – w podczerwień.",
      liczba: ["0,38–0,75 µm", "tyle z widma światła widzi ludzkie oko"],
      sekcje: [
        { p: "Fala i kolor", t: "Światło to fala. Krótsze fale widzimy jako fiolet i niebieski, dłuższe jako czerwień. Fal dłuższych niż ok. 0,75 µm (podczerwień) ani krótszych niż 0,38 µm (ultrafiolet) oko nie widzi." },
        { p: "Dlaczego podczerwień?", t: "Podczerwień łatwiej przechodzi przez pył, który w świetle widzialnym zasłania gwiazdy. Dlatego Roman i Webb widzą gwiazdy ukryte w obłokach." },
        { p: "Kto co widzi", t: "Hubble: od ultrafioletu do ok. 1,7 µm. Roman: od 0,48 do 2,3 µm, przez 7 filtrów. Webb: od 0,6 do ok. 28 µm." },
        { p: "Spróbuj", t: "Przesuwaj suwak albo przeciągnij po widmie: fala zmienia długość i kolor, a pod spodem widać, kto ją widzi." }
      ],
      pytanie: {
        p: "Dlaczego Roman i Webb widzą gwiazdy ukryte w pyle?",
        odp: ["Bo mają większe lustra", "Bo podczerwień łatwiej przechodzi przez pył niż światło widzialne", "Bo pył sam świeci na niebiesko"], ok: 1,
        wyj: "Ziarenka pyłu rozpraszają i pochłaniają głównie krótsze fale. Dłuższe fale – podczerwień – przechodzą przez obłok łatwiej."
      },
      view: { x: 22457, y: 20197, w: 9000 }
    },
    {
      id: "k-filtry", modul: "widmo", scena: "widmo", widok: "filtry", krotki: "Filtry",
      tytul: "Po co tyle filtrów?",
      hak: "Jeden kolorowy obraz to wiele czarno-białych zdjęć zrobionych przez różne filtry.",
      liczba: ["7 × 3 × 18", "filtry × ujęcia × detektory – to już 378 czarno-białych obrazów"],
      sekcje: [
        { p: "Kamera liczy światło, nie kolory", t: "Detektor zlicza fotony, ale nie wie, jakiej były barwy. Dlatego przed kamerą stawia się filtry – każdy przepuszcza jeden zakres fal." },
        { p: "Trzy to minimum", t: "Do kolorowego obrazu potrzeba co najmniej trzech zdjęć przez różne filtry – tak jak ekran telefonu miesza kolory z czerwonego, zielonego i niebieskiego." },
        { p: "Więcej filtrów, więcej wiedzy", t: "Każdy zakres fal pokazuje coś innego: gorący gaz, pył, chłodne gwiazdy. Siedem filtrów pozwala te rzeczy od siebie oddzielić." },
        { p: "A potem mozaika", t: "Roman zrobił trzy ujęcia obok siebie, każde przez 18 detektorów – i tak dla każdego filtra. Z tych kawałków składa się cały obraz." }
      ],
      pytanie: {
        p: "Co zobaczylibyśmy, gdyby kamera Romana nie miała żadnego filtra?",
        odp: ["Kolorowy obraz", "Czarno-biały obraz całego światła naraz", "Nic"], ok: 1,
        wyj: "Detektor zarejestrowałby całe światło naraz, ale bez informacji o kolorze. Możesz to sprawdzić w zakładce „Kolory”, wyłączając wszystkie kanały."
      },
      dociekliwi: "Animacja pokazuje trzy kanały wydzielone z gotowego obrazu (każdy łączy 2–3 filtry), bo NASA nie opublikowała osobnych zdjęć z filtrów. Rachunek 7 × 3 × 18 zakłada jedno naświetlenie na filtr i ujęcie – w praktyce zwykle jest ich więcej.",
      view: { x: 22457, y: 20197, w: 9000 }
    },
    {
      id: "k-oko", modul: "widmo", scena: "widmo", widok: "oko", krotki: "Oko",
      tytul: "Z bliska byłaby szara",
      hak: "Gdybyśmy polecieli do mgławicy, zobaczylibyśmy raczej szarawą poświatę niż te kolory.",
      liczba: ["ok. 120 mln", "pręcików w oku – widzą słabe światło, ale bez kolorów"],
      sekcje: [
        { p: "Nie jaśniej, tylko większa", t: "Im bliżej mgławicy, tym więcej nieba zajmuje, ale każdy jej kawałek świeci tak samo słabo. Jasność powierzchni nie zależy od odległości." },
        { p: "Oko w ciemności", t: "Kolory widzą czopki, ale potrzebują dużo światła. W ciemności pracują pręciki – bardzo czułe, ale ślepe na barwy. Dlatego nocą wszystko wydaje się szare." },
        { p: "Podczerwień", t: "Roman łapie głównie podczerwień, której oko w ogóle nie widzi. Kolory na zdjęciu to tłumaczenie tych fal na barwy, które znamy." },
        { p: "Skąd tak jasne zdjęcie?", t: "Teleskop zbiera światło przez długie minuty lustrem o średnicy 2,4 m. Oko – przez ułamek sekundy przez źrenicę szeroką na kilka milimetrów." }
      ],
      pytanie: {
        p: "Co się stanie, gdy zbliżymy się do mgławicy?",
        odp: ["Będzie jaśniejsza i bardziej kolorowa", "Będzie większa, ale każdy jej kawałek tak samo słabo świecący", "Zniknie"], ok: 1,
        wyj: "Z bliska mgławica zajmuje więcej nieba, ale jasność każdego jej fragmentu się nie zmienia. Dla oka to wciąż za mało światła, żeby zobaczyć kolory."
      },
      dociekliwi: "Suwak to symulacja: zdjęcie jest przyciemniane i odbarwiane, a w słabym świetle dostaje lekko niebieskawy odcień, bo pręciki są najczulsze na niebiesko-zielone światło.",
      view: { x: 22457, y: 20197, w: 9000 }
    },
    {
      id: "k-gwiazdy", modul: "widmo", scena: "widmo", widok: "gwiazdy", krotki: "Skład gwiazd",
      tytul: "Z czego są gwiazdy?",
      hak: "Światło gwiazdy niesie jej „kod kreskowy”: ciemne linie w widmie zdradzają, z czego jest zbudowana.",
      liczba: ["1868", "w widmie Słońca odkryto hel – 27 lat przed znalezieniem go na Ziemi"],
      sekcje: [
        { p: "Jak to działa", t: "Pryzmat rozszczepia światło gwiazdy na tęczę. Gazy w atmosferze gwiazdy pochłaniają fale o ściśle określonych długościach – w widmie zostają ciemne linie. Każdy pierwiastek ma własny zestaw linii, zmierzony w laboratorium." },
        { p: "Spróbuj", t: "Wybierz gwiazdę i klikaj pierwiastki. Jeśli ich linie z laboratorium trafiają w ciemne linie widma, ten pierwiastek jest w gwieździe." },
        { p: "Roman też to potrafi", t: "Kamera Romana ma pryzmat i siatkę dyfrakcyjną. Rozszczepia nimi światło tysięcy galaktyk i gwiazd naraz – tak mierzy się ich skład, ruch i odległość." }
      ],
      pytanie: {
        p: "Dlaczego w widmie gorącej gwiazdy widać linie helu, a w widmie Słońca nie?",
        odp: ["Bo w Słońcu nie ma helu", "Bo linie helu pojawiają się dopiero w bardzo gorących gwiazdach", "Bo hel jest tylko w mgławicach"], ok: 1,
        wyj: "Hel stanowi ok. jednej czwartej masy Słońca, ale jego powierzchnia jest za chłodna, żeby hel zostawił wyraźne linie w świetle widzialnym. W gwiazdach gorętszych niż ok. 10 000–20 000 °C linie helu są dobrze widoczne."
      },
      dociekliwi: "Widma są uproszczone: pokazujemy najsilniejsze linie wodoru, helu, sodu, wapnia, żelaza i magnezu. Długości fal pochodzą z pomiarów laboratoryjnych, a jasność tła z prawa promieniowania ciała doskonale czarnego dla danej temperatury.",
      view: { x: 22457, y: 20197, w: 9000 }
    },

    /* ---------- OD HUBBLE'A DO ROMANA ---------- */
    {
      id: "hubble", modul: "teleskopy", etykieta: "Hubble · 2008", warstwy: { hubble: 1 },
      tytul: "Hubble, 2008",
      hak: "Tak widział Kosmiczne Klify Hubble – w świetle widzialnym, czyli takim, jakie widzą nasze oczy.",
      sekcje: [
        { p: "Co znaczą kolory?", t: "Każdy kolor to inny pierwiastek: niebieski – tlen, zielony – wodór i azot, czerwony – siarka." },
        { p: "Dlaczego ściana jest ciemna?", t: "W świetle widzialnym pył jest nieprzezroczysty. Nie widać gwiazd, które są za nim ani w nim." }
      ],
      dociekliwi: "Hubble fotografował ten obszar w 2006 i 2008 r., a zdjęcie złożono z dwóch ujęć kamer ACS i WFPC2. Filtry: [O III] F502N, H-alfa + [N II] F658N, [S II] F673N. Dźwięk tła jest generowany w przeglądarce – to nie są „dźwięki kosmosu”.",
      view: { x: 21853, y: 19906, w: 3700, h: 1450, rot: 20.0 }
    },
    {
      id: "webb", modul: "teleskopy", etykieta: "Webb · 2022", warstwy: { webb: 1 }, przenikanie: 3500,
      tytul: "Webb, 2022",
      hak: "Webb patrzy w podczerwieni – i widzi przez pył. Nagle pojawiają się setki gwiazd.",
      sekcje: [
        { p: "Co widać?", t: "Ten sam fragment na zdjęciu Teleskopu Jamesa Webba z lipca 2022 r. Widać gwiazdy, których Hubble nie widział, i szczegóły wnętrza obłoków." },
        { p: "Co znaczą kolory?", t: "Tu kolor oznacza długość fali: niebieski to najkrótsze fale, czerwony – najdłuższe. Tak samo jest na obrazie Romana." }
      ],
      dociekliwi: "Zdjęcie Webba złożono z czterech ujęć. Webb ma lustro o średnicy 6,5 m, prawie trzy razy większe niż Hubble i Roman (po 2,4 m). Większe lustro zbiera więcej światła i pokazuje drobniejsze szczegóły. Najwyższe „szczyty” klifów mają ok. 7 lat świetlnych wysokości.",
      view: { x: 22457, y: 20192, w: 4150, h: 2400, rot: 22.975 }
    },
    {
      id: "roman", modul: "teleskopy", etykieta: "Roman · 2026", warstwy: { roman: 1 }, przenikanie: 7000,
      tytul: "Roman, 2026",
      hak: "Roman widzi to miejsce mniej szczegółowo niż Webb. Ale zaraz zobaczysz, co potrafi.",
      sekcje: [
        { p: "Mniej szczegółów", t: "Jeden piksel tego obrazu odpowiada na niebie ok. 3,7 raza większemu kątowi niż piksel zdjęcia Webba." },
        { p: "Siła Romana", t: "To, co Webb sfotografował w czterech ujęciach, u Romana jest małym fragmentem jednego z trzech ujęć." }
      ],
      dociekliwi: "Roman i Webb się uzupełniają. Roman szybko przegląda duże obszary nieba, a Webb i Hubble mogą potem dokładnie zbadać to, co Roman znajdzie. Wszystkie trzy obrazy nałożyliśmy na siebie, dopasowując położenia gwiazd. Webba dopasowaliśmy z dokładnością do ułamka piksela obrazu Romana.",
      view: { x: 22457, y: 20192, w: 4150, h: 2400, rot: 22.975 }
    },
    {
      id: "odjazd", modul: "teleskopy", obrysWebb: true,
      kino: true, licznik: true, czas: 48000, opoznienie: 1500, ruch: "sinus",
      tytul: "Cały obraz Romana",
      hak: "Słynne zdjęcie Webba to ten mały obrys. Cały obraz Romana jest ponad dziesięć razy szerszy.",
      liczba: ["ok. 180", "lat świetlnych szerokości – w 9 godzin"],
      sekcje: [
        { p: "Co się stało?", t: "Kamera powoli oddaliła się od Kosmicznych Klifów do pełnego obrazu Romana. Przerywana linia przy dolnej krawędzi bańki Gum 31 to całe zdjęcie Webba z 2022 r." }
      ],
      dociekliwi: "Obraz Romana jest obrócony o ok. 23° względem zdjęcia Webba, dlatego w czasie oddalania obraz się obraca. Odjazd trwa ok. 50 sekund. Można go przerwać, przechodząc do następnego kroku albo przesuwając obraz.",
      view: { x: 22840, y: 14203, w: 45680, rot: 0 }
    },
    {
      id: "eta", modul: "teleskopy", eta: true, obrysWebb: true, czas: 6500, ruch: "sinus",
      tytul: "Gdzie jest Eta Carinae?",
      hak: "Najjaśniejszy układ gwiazd tej mgławicy jest poza kadrem – i kiedyś wybuchnie.",
      sekcje: [
        { p: "Poza kadrem", t: "Mgławica Carina jest znacznie większa niż ten obraz. Jej środek i Eta Carinae leżą ok. 1,4° od bańki Gum 31. Pozycje zaznaczono według współrzędnych nieba." },
        { p: "Kierunki", t: "Strzałki N i E pokazują północ i wschód na niebie. Obraz Romana jest obrócony względem tych kierunków." }
      ],
      etapZycia: "g-supernowa",
      dociekliwi: "Na mapach nieba wschód jest po lewej, gdy północ jest u góry – odwrotnie niż na mapach Ziemi, bo niebo oglądamy „od spodu”. Okrąg pokazuje przybliżony zasięg Mgławicy Carina (NGC 3372, ok. 2°). To schemat oparty na katalogowej średnicy, nie granica obłoku.",
      view: { x: 7850, y: 10600, w: 80000, h: 41600, rot: 0 }
    },

    /* ---------- TRZY TELESKOPY (animacje NASA, Roman do obracania, schemat położeń) ---------- */
    {
      id: "t-hubble", modul: "trzy", scena: "teleskop", widok: "wideo", wideo: "hubble", krotki: "Hubble",
      tytul: "Hubble", podtytul: "Kosmiczny Teleskop Hubble'a · najstarszy z trzech, w kosmosie od 1990 r.",
      hak: "Weteran: Hubble wystartował w 1990 r. To najstarszy z trzech teleskopów i jedyny, do którego mogli polecieć astronauci.",
      liczba: ["36 lat", "w kosmosie – dłużej niż Webb i Roman razem"],
      sekcje: [
        { p: "Dlaczego wysłano go w kosmos?", t: "Powietrze faluje i rozmywa obraz gwiazd – dlatego migoczą. Część światła, np. ultrafiolet, w ogóle nie dociera do powierzchni Ziemi. Nad atmosferą obraz jest ostry." },
        { p: "Naprawiany w kosmosie", t: "Astronauci odwiedzili go pięć razy, między 1993 a 2009 r. Wymieniali kamery, akumulatory i żyroskopy. Za pierwszym razem założyli mu „okulary”, bo główne lustro miało błąd kształtu mniejszy niż 1/50 grubości kartki papieru." },
        { p: "Starzeje się", t: "Od 2009 r. nikt go już nie naprawia. Z sześciu żyroskopów, które pomagają mu celować, w pełni sprawne są dwa – od 2024 r. Hubble celuje, używając tylko jednego, a drugi trzyma w zapasie. Krąży niecałe 500 km nad Ziemią i powoli opada. Wciąż jednak pracuje: astronomowie co roku zgłaszają do niego nowe obserwacje." }
      ],
      pytanie: {
        p: "Po co wysyłać teleskop w kosmos, skoro na Ziemi są większe?",
        odp: ["W kosmosie jest bliżej do gwiazd", "Powietrze rozmywa obraz i zatrzymuje część światła", "W kosmosie teleskop nie potrzebuje prądu"], ok: 1,
        wyj: "Kilkaset kilometrów nic nie znaczy wobec odległości do gwiazd. Przeszkadza powietrze: faluje i pochłania np. ultrafiolet."
      },
      dociekliwi: "Hubble nie ma własnego silnika. Na jego wysokości powietrze jest bardzo rzadkie, ale wystarcza, żeby teleskop powoli opadał. Bez podniesienia orbity za kilka lat wejdzie w atmosferę. Pod koniec października 2026 r. NASA zapytała firmy, czy mogłyby go serwisować albo podnieść jego orbitę. Okrąża Ziemię w ok. 95 minut, czyli ok. 15 razy na dobę.",
      uwaga: "Film to animacja NASA, a nie nagranie z kosmosu.",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "t-webb", modul: "trzy", scena: "teleskop", widok: "wideo", wideo: "webb", krotki: "Webb",
      tytul: "Webb", podtytul: "Kosmiczny Teleskop Jamesa Webba · w kosmosie od 2021 r.",
      hak: "Lustro Webba ma 6,5 m i składa się z 18 sześciokątów pokrytych złotem.",
      liczba: ["ok. 48 g", "złota na całym lustrze – tyle waży piłeczka golfowa"],
      sekcje: [
        { p: "Dlaczego złoto?", t: "Złoto bardzo dobrze odbija podczerwień – światło, którego nie widzą nasze oczy, ale czujemy je jako ciepło. Warstwa złota ma grubość ok. 0,0001 mm." },
        { p: "Parasol wielkości kortu", t: "Pod lustrem jest osłona z pięciu cienkich warstw, duża jak kort tenisowy (21 × 14 m). Od strony Słońca ma ok. 85 °C, a po stronie lustra ok. –233 °C." },
        { p: "Daleko od Ziemi", t: "Webb pracuje 1,5 mln km od Ziemi, w okolicy punktu L2. Więcej w kroku „Gdzie są teraz?”." }
      ],
      pytanie: {
        p: "Po co Webbowi osłona wielkości kortu tenisowego?",
        odp: ["Chroni lustro przed meteorytami", "Utrzymuje teleskop w zimnie, bo ciepło zagłuszałoby obraz", "Działa jak żagiel i popycha teleskop"], ok: 1,
        wyj: "Webb ogląda podczerwień, a każdy ciepły przedmiot ją wysyła. Ciepły teleskop „świeciłby” sam sobie w kamerę, dlatego musi być bardzo zimny."
      },
      dociekliwi: "Webb wystartował 25 grudnia 2021 r. na rakiecie Ariane 5 z Gujany Francuskiej. Lustro i osłona nie mieściły się w rakiecie, więc poleciały złożone i rozkładały się przez ok. dwa tygodnie w drodze do L2. Każdy z 18 segmentów lustra ma 1,32 m szerokości. Instrumenty Webba rejestrują fale od 0,6 do 28 mikrometrów; nasze oczy widzą od ok. 0,4 do 0,7 mikrometra.",
      uwaga: "Film to animacja NASA, a nie nagranie z kosmosu.",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "t-roman", modul: "trzy", scena: "teleskop", widok: "wideo", wideo: "roman", krotki: "Roman",
      tytul: "Roman", podtytul: "Kosmiczny Teleskop Nancy Grace Roman · w kosmosie od 2026 r.",
      hak: "Roman ma lustro wielkości lustra Hubble'a, a jednym zdjęciem obejmuje ok. 100 razy większy kawałek nieba.",
      liczba: ["300 mln", "pikseli w jednym zdjęciu (18 detektorów)"],
      sekcje: [
        { p: "Kim była Nancy Grace Roman?", t: "Pierwszą szefową astronomii w NASA. Przez lata przekonywała, że warto zbudować teleskop w kosmosie, dlatego nazywano ją „matką Hubble'a”." },
        { p: "Szybki przegląd nieba", t: "Roman przegląda niebo do 1000 razy szybciej niż Hubble. Wysyła na Ziemię ok. 1,4 TB danych na dobę – Hubble ok. 3 GB, a Webb 50–60 GB." },
        { p: "Start", t: "30 sierpnia 2026 r., na rakiecie Falcon Heavy z Florydy. Podróż w okolice L2 trwała ok. 100 dni, do początku grudnia." }
      ],
      pytanie: {
        p: "Lustro Romana ma tę samą średnicę co lustro Hubble'a (2,4 m). Ile waży w porównaniu z nim?",
        odp: ["Tyle samo", "Dwa razy więcej", "Mniej niż jedną czwartą"], ok: 2,
        wyj: "Lustro Romana waży 186 kg, mniej niż jedną czwartą lustra Hubble'a. Przez 30 lat technika budowy luster bardzo się zmieniła."
      },
      dociekliwi: "Teleskop (lustra z konstrukcją) NASA dostała w 2012 r. od innej agencji rządowej USA, NRO, która miała dwa niewykorzystane teleskopy wielkości Hubble'a. Detektory kamery pracują w temperaturze ok. –178 °C. Roman ma też koronograf: przesłania blask gwiazdy, żeby było widać słabe planety wokół niej.",
      uwaga: "Film to animacja NASA, a nie nagranie z kosmosu.",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "t-liczby", modul: "trzy", scena: "teleskop", widok: "liczby", krotki: "W liczbach",
      tytul: "Hubble i Roman w liczbach",
      hak: "Lustro tej samej średnicy, 36 lat różnicy. Tak zmieniła się technika.",
      liczba: ["ok. 470 ×", "więcej danych na dobę wysyła Roman niż Hubble"],
      sekcje: [
        { p: "Dlaczego właśnie ta para?", t: "Oba teleskopy mają główne lustro tej samej średnicy, więc widzą równie ostro. Różni je to, ile nieba obejmują naraz i jak szybko pracują. Webb jest innym typem: jego lustro jest prawie trzy razy szersze." },
        { p: "Co dało 36 lat", t: "Lżejsze lustro, wielkie detektory, szybkie łącze z Ziemią. Dlatego Roman w jeden dzień robi przegląd, na który Hubble potrzebowałby lat." }
      ],
      pytanie: {
        p: "Ile dni pracy Hubble'a mieści się w jednej dobie danych Romana?",
        odp: ["ok. 5", "ok. 50", "ok. 470"], ok: 2,
        wyj: "Roman wysyła ok. 1,4 TB na dobę, Hubble ok. 3 GB. 1400 : 3 to ok. 470 – czyli ok. 1,3 roku pracy Hubble'a."
      },
      dociekliwi: "Porównanie pola widzenia dotyczy najszerszej kamery Hubble'a (ACS, 202 × 202 sekundy kątowe). Kamera Hubble'a na podczerwień (WFC3/IR) ma pole ok. 200 razy mniejsze niż Roman. Piksele: Roman ma 18 detektorów po ok. 16,8 mln pikseli; największe kamery Hubble'a mają ok. 16,8 mln pikseli w sumie.",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "t-obrot", modul: "trzy", scena: "teleskop", widok: "obrot", krotki: "Obróć Romana",
      tytul: "Roman z każdej strony",
      hak: "Przeciągnij myszką albo palcem, żeby obrócić teleskop.",
      liczba: ["12,7 m", "długość – mniej więcej jak naczepa ciężarówki"],
      sekcje: [
        { p: "Z przodu", t: "Otwór teleskopu. W środku widać podpory małego lustra wtórnego. To od nich biorą się promienie wokół jasnych gwiazd na zdjęciach Romana – po 12 przy każdej gwieździe." },
        { p: "Na górze", t: "Sześć paneli słonecznych. Są zawsze zwrócone do Słońca i przy okazji zasłaniają przed nim teleskop." },
        { p: "Z tyłu", t: "Antena o średnicy 1,7 m. Przez nią płyną na Ziemię wszystkie zdjęcia." }
      ],
      dociekliwi: "Bez paliwa Roman waży ok. 8 ton – według NASA mniej więcej tyle co tyranozaur. Sześć paneli słonecznych ma razem 3902 ogniwa. Po rozłożeniu teleskop ma ponad 4,4 m szerokości.",
      uwaga: "Obraz to klatki z animacji NASA (model bez kolorów, obrót co 3°).",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "t-skala", modul: "trzy", scena: "teleskop", widok: "skala", krotki: "Wielkość",
      tytul: "Jakie są duże?",
      hak: "Trzy teleskopy w tej samej skali, obok człowieka. Model można obracać i przybliżać.",
      liczba: ["21 × 14 m", "osłona Webba – jak kort tenisowy"],
      sekcje: [
        { p: "Hubble", t: "13,2 m długości i ok. 11 ton – rozmiar autobusu. Poleciał w 1990 r. w ładowni wahadłowca Discovery." },
        { p: "Webb", t: "Największy z trójki, a zarazem najlżejszy: ok. 6 ton. Lustro ma 6,5 m, a osłona przeciwsłoneczna jest wielkości kortu tenisowego." },
        { p: "Roman", t: "12,7 m długości i ok. 8 ton bez paliwa – według NASA mniej więcej tyle co tyranozaur." }
      ],
      pytanie: {
        p: "Który teleskop jest najcięższy?",
        odp: ["Hubble", "Webb", "Roman"], ok: 0,
        wyj: "Hubble, ok. 11 ton. Webb jest największy, ale waży ok. 6 ton: lustro i osłona musiały być lekkie, żeby zmieścić się w rakiecie i rozłożyć w kosmosie."
      },
      uwaga: "Modele 3D: NASA. Przeciągnij, aby obrócić; kółkiem myszy albo dwoma palcami przybliżysz.",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "t-gdzie", modul: "trzy", scena: "teleskop", widok: "gdzie", krotki: "Gdzie są teraz",
      tytul: "Gdzie są teraz?",
      hak: "Webb i Roman pracują 1,5 mln km od Ziemi, prawie cztery razy dalej niż Księżyc.",
      liczba: ["1,5 mln km", "od Ziemi do punktu L2"],
      sekcje: [
        { p: "Hubble", t: "Krąży nisko, niecałe 500 km nad Ziemią. W tej skali jego orbita byłaby cieńsza niż kreska, dlatego pokazujemy ją w powiększeniu." },
        { p: "Co to jest L2?", t: "Miejsce za Ziemią, patrząc od Słońca. Teleskop krąży tam wokół Słońca razem z Ziemią, a Słońce, Ziemia i Księżyc są zawsze po jednej stronie, więc łatwo się od nich osłonić." },
        { p: "Orbita wokół pustego miejsca", t: "Webb i Roman nie stoją w samym punkcie L2. Krążą wokół niego po wielkich pętlach, większych niż orbita Księżyca. Roman co ok. 4 tygodnie poprawia kurs krótkim włączeniem silnika." }
      ],
      pytanie: {
        p: "Dlaczego Webb i Roman polecieli aż do L2, a nie zostali blisko Ziemi jak Hubble?",
        odp: ["Tam jest mniej meteorytów", "Tam łatwo osłonić się od Słońca, Ziemi i Księżyca i utrzymać chłód", "Stamtąd jest bliżej do gwiazd"], ok: 1,
        wyj: "Teleskopy na podczerwień muszą być zimne. W L2 wszystkie ciepłe ciała są w jednym kierunku, więc wystarcza jedna osłona. Ziemia nie zasłania też nieba, można obserwować bez przerw."
      },
      uwaga: "Rysunek: odległości w skali, rozmiary Ziemi i teleskopów powiększone, położenia na orbitach schematyczne.",
      view: { x: 22840, y: 14203, w: 45680 }
    },

    /* ---------- ŻYCIE GWIAZD (animacje schematyczne) ---------- */
    {
      id: "g-oblok", modul: "gwiazdy", scena: "cykl", etap: 0, nrEtapu: "1", krotki: "Obłok",
      tytul: "Zimny obłok", podtytul: "etap 1 z 7",
      hak: "Każda gwiazda zaczyna się od ciemnego, lodowatego obłoku gazu i pyłu.",
      liczba: ["ok. −260 °C", "temperatura w takim obłoku"],
      sekcje: [
        { p: "Z czego?", t: "Głównie z wodoru i helu, z domieszką pyłu – drobinek wielkości cząstek dymu." },
        { p: "Co się dzieje?", t: "Obłok jest ogromny i bardzo rzadki. Wystarczy jednak pchnięcie, np. fala od pobliskiej gwiazdy, żeby jego gęstsze części zaczęły się zapadać pod własnym ciężarem." }
      ],
      pytanie: {
        p: "Co sprawia, że obłok zaczyna się zapadać?",
        odp: ["Grawitacja – ciężar samego gazu", "Magnes w środku obłoku", "Wiatr z Ziemi"], ok: 0,
        wyj: "Grawitacja. Gęstsze miejsca przyciągają coraz więcej gazu i zapadają się. Zimno pomaga – zimny gaz słabiej się opiera ściskaniu."
      },
      zobacz: "pioropusz",
      dociekliwi: "Takie obłoki nazywa się obłokami molekularnymi, bo wodór jest w nich w postaci cząsteczek H₂. Ich gęstość to zwykle od setek do milionów cząsteczek w centymetrze sześciennym – na Ziemi to byłaby lepsza próżnia niż w większości laboratoriów. Animacja jest schematem, nie obrazem z teleskopu.",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "g-zapadanie", modul: "gwiazdy", scena: "cykl", etap: 1, nrEtapu: "2", krotki: "Protogwiazda",
      tytul: "Protogwiazda", podtytul: "etap 2 z 7",
      hak: "Gdy obłok się zapada, w środku robi się coraz goręcej – rodzi się protogwiazda.",
      liczba: ["ok. 100 tys. lat", "tyle trwa zapadanie gęstej części obłoku"],
      sekcje: [
        { p: "Co widać?", t: "Gaz spada do środka i krąży wokół niego jak woda w odpływie, tworząc płaski dysk. W środku rośnie gorąca kula – protogwiazda." },
        { p: "Dżety", t: "Część materii zostaje wystrzelona dwoma wąskimi strumieniami. Taki dżet widać na zdjęciu Romana w ciemnym pióropuszu pyłu." },
        { p: "Planety", t: "Z pyłu w dysku mogą później powstać planety. Tak powstała Ziemia." }
      ],
      pytanie: {
        p: "Z czego powstała Ziemia?",
        odp: ["Z dysku gazu i pyłu wokół młodego Słońca", "Z kawałka, który odpadł od Słońca", "Z gazu, który ostygł na Słońcu"], ok: 0,
        wyj: "Z dysku gazu i pyłu wokół młodego Słońca. Drobinki pyłu zlepiały się w coraz większe bryły, aż powstały planety."
      },
      zobacz: "pioropusz",
      dociekliwi: "Gęste jądro obłoku zapada się w czasie rzędu stu tysięcy lat. Potem protogwiazda jeszcze długo się kurczy i rozgrzewa – w przypadku gwiazd takich jak Słońce przez dziesiątki milionów lat. Dżety pomagają pozbyć się nadmiaru obrotu: bez nich gaz krążyłby za szybko, żeby opaść na gwiazdę.",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "g-zaplon", modul: "gwiazdy", scena: "cykl", etap: 2, nrEtapu: "3", krotki: "Zapłon",
      tytul: "Zapłon", podtytul: "etap 3 z 7",
      hak: "Przy ok. 10 milionach stopni w środku zaczyna się synteza jądrowa – gwiazda się zapala.",
      liczba: ["ok. 10 mln °C", "temperatura zapłonu w jądrze"],
      sekcje: [
        { p: "Co się dzieje?", t: "Jądra wodoru zderzają się i łączą w hel. Uwalnia się przy tym ogromna energia – to dzięki niej gwiazdy świecą. Tak samo świeci Słońce." },
        { p: "Bańka", t: "Młode, masywne gwiazdy świecą tak mocno, że wydmuchują wokół siebie bańkę w resztkach obłoku. Taka bańka to Gum 31." }
      ],
      pytanie: {
        p: "Skąd Słońce bierze energię?",
        odp: ["Z łączenia wodoru w hel", "Ze spalania węgla, jak w piecu", "Z prądu płynącego w jego wnętrzu"], ok: 0,
        wyj: "Z łączenia jąder wodoru w hel, czyli z syntezy jądrowej. Zwykłe spalanie wystarczyłoby Słońcu najwyżej na kilka tysięcy lat, a świeci już 4,6 mld lat."
      },
      zobacz: "gum31",
      dociekliwi: "W jądrze Słońca jest ok. 15 mln °C. Co sekundę Słońce zamienia ok. 600 mln ton wodoru w hel, a ok. 4 mln ton materii zamienia się w energię (E = mc²). Na animacji gwiazda ma 12 promieni – tak wyglądałaby na zdjęciu Romana.",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "g-gromada", modul: "gwiazdy", scena: "cykl", etap: 3, nrEtapu: "4", krotki: "Gromada",
      tytul: "Gromada", podtytul: "etap 4 z 7",
      hak: "Gwiazdy rodzą się w grupach. Te z jednego obłoku to rodzeństwo.",
      liczba: ["setki", "gwiazd w typowej gromadzie"],
      sekcje: [
        { p: "Różne rodzeństwo", t: "Z jednego obłoku powstają gwiazdy duże i małe. Największe są niebieskie i gorące, mniejsze – żółte i pomarańczowe, chłodniejsze." },
        { p: "Na zdjęciu Romana", t: "Gromada NGC 3293 to właśnie takie rodzeństwo. Słońce też urodziło się w gromadzie, ale jego rodzeństwo dawno się rozproszyło po Galaktyce." }
      ],
      pytanie: {
        p: "Które gwiazdy są najgorętsze?",
        odp: ["Czerwone", "Żółte", "Niebieskie"], ok: 2,
        wyj: "Niebieskie. Kolor gwiazdy zdradza jej temperaturę: czerwone są najchłodniejsze, żółte (jak Słońce) – pośrodku, niebieskie – najgorętsze."
      },
      zobacz: "klejnot",
      dociekliwi: "Powierzchnia Słońca ma ok. 5500 °C, czerwonych karłów – ok. 3000 °C, a gorących niebieskich gwiazd – nawet 30 000 °C i więcej. Gromady otwarte, takie jak NGC 3293, z czasem się rozpadają, bo przyciąganie Galaktyki i przelatujących obłoków rozrywa je na części.",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "g-masa", modul: "gwiazdy", scena: "cykl", etap: 4, nrEtapu: "5", krotki: "Masa",
      tytul: "Masa decyduje o wszystkim", podtytul: "etap 5 z 7",
      hak: "Wielkie gwiazdy mają więcej paliwa, a mimo to żyją krócej. Dużo krócej.",
      liczba: ["ok. 1000 razy", "krócej żyje gwiazda 20 razy masywniejsza od Słońca"],
      sekcje: [
        { p: "Dlaczego?", t: "W masywnej gwieździe jądro jest bardziej ściśnięte i gorętsze, więc wodór „spala się” w zawrotnym tempie. Taka gwiazda świeci dziesiątki tysięcy razy jaśniej niż Słońce." },
        { p: "Liczby", t: "Słońce będzie świecić łącznie ok. 10 mld lat (prawie połowa już minęła). Gwiazda 20 razy masywniejsza – tylko ok. 10 mln lat." }
      ],
      pytanie: {
        p: "Która gwiazda żyje dłużej?",
        odp: ["Mała, jak Słońce", "Ogromna, 20 razy masywniejsza", "Obie tyle samo"], ok: 0,
        wyj: "Mała! Masywna gwiazda ma więcej paliwa, ale zużywa je tak szybko, że gaśnie mniej więcej tysiąc razy wcześniej."
      },
      zobacz: "klejnot",
      dociekliwi: "Jasność gwiazdy rośnie bardzo szybko z masą – w przybliżeniu jak masa do potęgi 3,5. Gwiazda 20 razy masywniejsza ma 20 razy więcej paliwa, ale świeci ok. 30–50 tys. razy jaśniej, więc zużywa je ponad tysiąc razy szybciej. Na animacji czas jest skrócony: 10 mln lat to kilka sekund.",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "g-slonce", modul: "gwiazdy", scena: "cykl", etap: 5, nrEtapu: "6a", krotki: "Jak Słońce",
      tytul: "Koniec gwiazdy takiej jak Słońce", podtytul: "etap 6 z 7 – mała gwiazda",
      hak: "Za ok. 5 mld lat Słońce napuchnie, a potem łagodnie odrzuci swoje zewnętrzne warstwy.",
      liczba: ["ok. 200 razy", "większe niż dziś będzie Słońce jako czerwony olbrzym"],
      sekcje: [
        { p: "Czerwony olbrzym", t: "Gdy w jądrze skończy się wodór, Słońce rozdmie się w czerwonego olbrzyma. Pochłonie Merkurego i Wenus, a może i Ziemię." },
        { p: "Mgławica planetarna", t: "Potem odrzuci zewnętrzne warstwy. Rozlecą się one jako świecąca mgławica planetarna – taka jak ta na zdjęciu Romana." },
        { p: "Biały karzeł", t: "Zostanie gorące jądro wielkości Ziemi – biały karzeł. Będzie stygnąć przez miliardy lat." }
      ],
      pytanie: {
        p: "Co zostanie po Słońcu?",
        odp: ["Czarna dziura", "Biały karzeł", "Nic – zniknie bez śladu"], ok: 1,
        wyj: "Biały karzeł. Słońce jest za lekkie, żeby wybuchnąć jako supernowa albo zmienić się w czarną dziurę."
      },
      zobacz: "planetarna",
      dociekliwi: "Łyżeczka materii białego karła ważyłaby na Ziemi kilka ton. Mgławica planetarna świeci tylko kilkadziesiąt tysięcy lat – potem gaz rozprasza się w przestrzeni. Czy Słońce pochłonie Ziemię, nie jest pewne: Słońce traci masę, więc orbity planet się oddalą.",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "g-supernowa", modul: "gwiazdy", scena: "cykl", etap: 6, nrEtapu: "6b", krotki: "Supernowa",
      tytul: "Koniec masywnej gwiazdy", podtytul: "etap 6 z 7 – wielka gwiazda",
      hak: "Masywna gwiazda kończy życie wybuchem, który przez kilka tygodni może świecić jak cała galaktyka.",
      liczba: ["ok. 20 km", "średnica gwiazdy neutronowej, która może zostać po wybuchu"],
      sekcje: [
        { p: "Supernowa", t: "Gwiazda puchnie w ogromnego nadolbrzyma. Gdy w jądrze nie ma już czego „spalać”, jądro w ułamku sekundy zapada się, a reszta gwiazdy wybucha." },
        { p: "Co zostaje?", t: "Gwiazda neutronowa – kula wielkości miasta, cięższa od Słońca. Czasem czarna dziura. Niektóre gwiazdy neutronowe wirują i omiatają przestrzeń promieniami jak latarnia morska – to pulsary." },
        { p: "Eta Carinae", t: "Astronomowie spodziewają się, że Eta Carinae kiedyś wybuchnie. Nie wiadomo kiedy." }
      ],
      pytanie: {
        p: "Czy wybuch Eta Carinae będzie groźny dla Ziemi?",
        odp: ["Tak, zniszczy Ziemię", "Nie – jest za daleko", "Tak, zgasi Słońce"], ok: 1,
        wyj: "Nie. Eta Carinae jest ok. 7500 lat świetlnych od nas – za daleko, żeby zaszkodzić Ziemi. Dla astronomów będzie to za to wielkie wydarzenie."
      },
      zobacz: "eta",
      dociekliwi: "Supernową kończą życie gwiazdy co najmniej ok. 8 razy masywniejsze od Słońca. Łyżeczka materii gwiazdy neutronowej ważyłaby miliardy ton. Najmasywniejsze gwiazdy mogą zapaść się w czarną dziurę. Eta Carinae to układ co najmniej dwóch gwiazd, a większa z nich ma prawdopodobnie ponad 90 mas Słońca.",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "g-obieg", modul: "gwiazdy", scena: "cykl", etap: 7, nrEtapu: "7", krotki: "Obieg",
      tytul: "Gwiezdny obieg", podtytul: "etap 7 z 7",
      hak: "Węgiel w twoim ciele i żelazo w twojej krwi powstały kiedyś we wnętrzu gwiazd.",
      liczba: ["4,6 mld lat temu", "z takiego wzbogaconego obłoku powstało Słońce"],
      sekcje: [
        { p: "Jak to działa?", t: "Umierające gwiazdy oddają przestrzeni gaz wzbogacony o nowe pierwiastki: węgiel, tlen, żelazo. Z takiego gazu powstają kolejne obłoki, a z nich nowe gwiazdy i planety." },
        { p: "Na zdjęciu Romana", t: "W Mgławicy Carina widać cały ten obieg naraz: obłoki, rodzące się gwiazdy, młode gromady i pozostałość po umierającej gwieździe." }
      ],
      pytanie: {
        p: "Skąd wziął się węgiel w twoim ciele?",
        odp: ["Powstał w gwiazdach", "Powstał w ziemskich wulkanach", "Był od początku, od Wielkiego Wybuchu"], ok: 0,
        wyj: "Powstał w gwiazdach. Po Wielkim Wybuchu był prawie wyłącznie wodór i hel – cięższe pierwiastki wytworzyły dopiero gwiazdy."
      },
      zobacz: "klify",
      dociekliwi: "Wodór w twoim ciele (np. w wodzie) pochodzi jeszcze z Wielkiego Wybuchu. Węgiel i tlen powstały głównie w gwiazdach średniej i dużej masy, a żelazo – w wybuchach supernowych. Mgławica Carina jest jednym z najbliższych nam miejsc, gdzie ten obieg widać w pełnym toku.",
      view: { x: 22840, y: 14203, w: 45680 }
    },

    /* ---------- JAK TO POWSTAŁO (dla nauczycieli) ---------- */
    {
      id: "j-os", modul: "jak",
      tytul: "Od publikacji do lekcji",
      hak: "Przygotowanie obecnej wersji pokazu zajęło 3 dni. Prostszą wersję da się zrobić szybciej.",
      liczba: ["3 dni", "tyle zajęło przygotowanie tej wersji pokazu"],
      sekcje: [
        { p: "Co zrobił człowiek", t: "Koncepcja strony i pomysły na jej części (m.in. wstęp jak w filmie, teleskopy jako bohaterowie, skala aż do całej Galaktyki), cel i odbiorcy, wybór materiałów, ocena każdej wersji i korekty – od tempa przejść po długość tekstów dla ósmej klasy." },
        { p: "Co zrobiła AI", t: "Propozycje rozwiązań, kod strony, pierwsze wersje tekstów, przycięcie filmów i obrazów, sprawdzanie faktów w źródłach i testy na różnych ekranach." },
        { p: "Ile to trwało", t: "Ta wersja powstawała 3 dni, w kilku rundach uwag i poprawek. Prostszą – np. sam spacer po zdjęciu z opisami – można przygotować szybciej." }
      ],
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "j-narzedzia", modul: "jak",
      tytul: "Z czego to jest zrobione",
      hak: "Wszystkie obrazy i animacje pochodzą z oficjalnych stron NASA i ESA. Narzędzia są bezpłatne, poza samą AI.",
      liczba: ["5717", "kafelków, z których przeglądarka składa obraz Romana"],
      sekcje: [
        { p: "Materiały", t: "Obraz Romana w pełnej rozdzielczości (39 242 × 27 743 pikseli, 123 MB), zdjęcia Webba (2022) i Hubble'a (2008), plik z wycieczką NASA (położenia punktów), animacje i modele 3D teleskopów, mapy nieba i Drogi Mlecznej z satelity Gaia (ESA)." },
        { p: "Narzędzia", t: "Claude (Anthropic) – propozycje rozwiązań, kod, teksty i sprawdzanie faktów. libvips – pocięcie obrazu na kafelki. OpenSeadragon – płynne przybliżanie. three.js – modele 3D. GitHub Pages – publikacja strony." },
        { p: "Dopasowanie zdjęć", t: "Zdjęcie Webba nałożono na obraz Romana według współrzędnych nieba zapisanych w plikach NASA i dopasowano co do piksela. Zdjęcie Hubble'a dopasowano po ok. 140 gwiazdach." }
      ],
      dociekliwi: "Dźwięk tła nie jest plikiem: przeglądarka składa go na bieżąco z prostych tonów. Animacje „Życia gwiazd” są rysowane w przeglądarce. Strona działa bez instalowania czegokolwiek, także na telefonie, a skopiowana na pendrive – bez internetu (poza modelami 3D).",
      view: { x: 22840, y: 14203, w: 45680 }
    },
    {
      id: "j-sam", modul: "jak",
      tytul: "Jak zrobić coś takiego na swoją lekcję",
      hak: "Pięć kroków, przez które przeszła ta strona.",
      kroki: [
        "Znajdź materiał. Duże obrazy z opisami publikują m.in. NASA (science.nasa.gov), STScI (webbtelescope.org), ESA (esawebb.org) i ESO (eso.org).",
        "Sprawdź licencję i zapisz źródło. Materiały NASA można zwykle wykorzystywać w edukacji; obrazy ESA i ESO mają licencję CC BY 4.0, więc trzeba podać autora.",
        "Opisz cel: dla której klasy, na ile minut lekcji i co uczniowie mają zrozumieć. Najpierw poproś AI o koncepcję, a kod dopiero po jej akceptacji.",
        "Sprawdź fakty. Każdą liczbę i datę porównaj ze źródłem – model AI też się myli.",
        "Opublikuj stronę (np. bezpłatnie na GitHub Pages) i daj uczniom link albo kod QR."
      ],
      sekcje: [
        { p: "Ile to trwa", t: "Tu: jeden wieczór na pierwszą wersję i kilka godzin poprawek następnego dnia. Najdłużej trwało pobieranie dużych plików z NASA." }
      ],
      view: { x: 22840, y: 14203, w: 45680 }
    },

    /* ---------- KONIEC ---------- */
    {
      id: "koniec", modul: "koniec", koniec: true,
      tytul: "Koniec pokazu",
      hak: "Obraz Romana NASA pokazała 7 grudnia 2026 r. Ta strona powstała w ciągu dwóch dni od tej publikacji.",
      sekcje: [
        { p: "Samodzielnie", t: "Stronę można przejść samodzielnie na komputerze lub telefonie. Przycisk „Udostępnij” daje link i kod QR do dowolnego widoku." },
        { p: "Drugi pokaz", t: "Mgławica Oriona oczami Teleskopu Romana – ten sam szablon, inne zdjęcie: mgławica, którą widać z Polski gołym okiem. Do tego lot nad zdjęciem z prawdziwymi odległościami i autopilotem." },
        { p: "Źródła", t: "Obrazy: Roman – NASA, STScI, Caltech/IPAC; Webb – NASA, ESA, CSA, STScI; Hubble – NASA, ESA i The Hubble Heritage Team (STScI/AURA). Pełne podpisy są w „O stronie”." }
      ],
      linki: [["https://lucid-academy.github.io/roman-orion/", "Pokaz o Mgławicy Oriona"]],
      view: { x: 22840, y: 14203, w: 45680 }
    }
  ]
};
