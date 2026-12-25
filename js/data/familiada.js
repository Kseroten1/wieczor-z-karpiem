const R=s=>s.trim().split('\n').map(l=>{const[q,...a]=l.split('|');return{q,a:a.map(x=>{const[n,p]=x.split(':');return{al:n.split(','),p:+p}}).sort((x,y)=>y.p-x.p)}});
// pierwszy wariant jest wyświetlany, kolejne to synonimy
export const Q=R(`
Co Polacy robią zaraz po wigilijnej kolacji?|Otwierają prezenty,prezenty,rozpakowują prezenty,podarunki:34|Oglądają telewizję,telewizja,film,Kevin:22|Śpiewają kolędy,kolędy,kolędowanie,śpiewają:16|Idą na pasterkę,pasterka,kościół,msza:12|Sprzątają,zmywają naczynia,zmywanie:9|Śpią,kładą się spać,drzemka,idą spać,leżą:7
Podaj potrawę, której nie może zabraknąć na Wigilii.|Karp,ryba smażona,ryba:30|Barszcz z uszkami,barszcz,uszka:27|Pierogi:21|Kapusta z grochem,kapusta,bigos:9|Śledź:8|Kompot z suszu,kompot:5
Co ludzie wieszają na choince?|Bombki:41|Lampki,światełka,oświetlenie:23|Łańcuch:14|Cukierki,słodycze,czekoladki:10|Gwiazda,szpic,czubek,anioł,aniołek:7|Pierniki,ciasteczka:5
Jaki prezent świąteczny rozczarowuje najbardziej?|Skarpety,skarpetki:38|Sweter,ubranie,ciuchy:18|Kosmetyki,zestaw kosmetyków,mydło,dezodorant:15|Rózga,węgiel,nic:12|Kubek:9|Książka:8
Co robi się, gdy ciocia pyta: „A kiedy ślub?”|Zmieniam temat,zmiana tematu,inny temat:32|Uśmiecham się,uśmiech,śmieję się:21|Wychodzę,uciekam,idę do kuchni:18|Żartuję,żart:13|Jem dalej,jem,nakładam jedzenie:10|Odpowiadam „niedługo”,niedługo,wkrótce:6
Co najczęściej psuje się tuż przed świętami?|Piekarnik,kuchenka:26|Samochód,auto:23|Lampki,światełka,światełka choinkowe:18|Pralka,zmywarka:14|Humor,nastrój,atmosfera:11|Telewizor:8
Podaj powód spóźnienia na kolację wigilijną.|Korki,korek,ruch na drodze:35|Śnieg,pogoda,ślisko:21|Praca:17|Długie szykowanie się,szykowanie,makijaż,ubieranie,zaspałem,zaspanie:12|Zakupy,sklep:9|Autobus,pociąg,spóźniony pociąg:6
Co tata robi w święta najczęściej?|Śpi na kanapie,śpi,drzemka,leży:33|Je,podjada,jedzenie:22|Ogląda telewizję,telewizja:19|Ubiera choinkę,choinka:11|Pomaga w kuchni,gotuje,kuchnia:8|Zabija karpia,karp,ryba:7
Co mama powtarza w każde święta?|Jedzcie,zjedz jeszcze,jedz,nałóż sobie:36|Posprzątaj,sprzątajcie,porządek:22|Nie podjadaj,nie jedz,zostaw to na święta,nie ruszaj:17|Pomóż mi,pomóżcie,niech ktoś pomoże:12|Ubierz się ładnie,ubierz się,przebierz się:7|Jestem zmęczona,zmęczona,nogi mnie bolą:6
Co sprawdzasz zaraz po wyjściu z domu?|Klucze:32|Telefon,komórka:27|Czy drzwi są zamknięte,drzwi,zamek:18|Portfel,pieniądze,dokumenty:13|Żelazko,kuchenka,gaz:6|Pogoda:4
Gdzie Polacy chowają prezenty przed rodziną?|Szafa,w szafie:43|Pod łóżkiem,łóżko:18|Piwnica,garaż:12|Samochód,bagażnik,auto:11|Strych:9|U sąsiada,sąsiad,babcia:7
Co stoi w każdej polskiej kuchni?|Lodówka:29|Kuchenka,piekarnik,płyta:22|Stół,krzesła:17|Czajnik:16|Kosz na śmieci,śmietnik,kosz:9|Reklamówka z reklamówkami,reklamówki,torby,siatka:7
Czego ludzie szukają w lodówce o północy?|Ciasto,sernik,coś słodkiego,słodycze:27|Szynka,wędlina,kiełbasa:24|Ser:16|Picie,napój,woda,piwo:14|Sałatka jarzynowa,sałatka:12|Sensu życia,sens,natchnienie:7
Podaj coś, co kojarzy się z zimą.|Śnieg:39|Mróz,zimno:21|Sanki,narty,łyżwy:15|Bałwan:11|Święta,Boże Narodzenie,choinka:9|Czapka,szalik,rękawiczki,kurtka:5
Co ludzie obiecują sobie w Nowy Rok?|Schudnę,dieta,odchudzanie,schudnąć:34|Będę ćwiczyć,ćwiczyć,siłownia,sport,ćwiczenia:25|Rzucę palenie,palenie,papierosy:17|Oszczędzanie,pieniądze,oszczędzać:11|Nauka języka,uczyć się,nauczę się,język,nauka:8|Mniej telefonu,telefon,internet:5
Co robisz, gdy nie ma prądu?|Zapalam świeczki,świeczka,świece:35|Idę spać,śpię,spanie:22|Szukam latarki,latarka:16|Sprawdzam korki,korki,bezpieczniki:13|Dzwonię do elektrowni,dzwonię,elektrownia:8|Rozmawiam z rodziną,rozmowa,rozmawiam:6
Jakie zwierzę najtrudniej trzymać w bloku?|Koń:29|Krowa:20|Duży pies,pies,psa:19|Świnia:13|Wąż,węża:11|Kura,kogut:8
Za co Polacy najbardziej kochają babcie?|Za jedzenie,obiad,gotowanie,pierogi,rosół:42|Za dobroć,dobroć,miłość,serce:19|Za pieniądze,pieniądze,kieszonkowe:15|Za ciasto,ciasto,wypieki:11|Za opowieści,historie,opowiadanie:8|Za cierpliwość,cierpliwość,czas:5
Co trzeba zabrać na plażę nad Bałtykiem?|Ręcznik,koc:31|Parawan:27|Krem z filtrem,krem:16|Strój kąpielowy,strój,kąpielówki,bikini:12|Kurtka,bluza,sweter:8|Jedzenie,picie,kanapki,woda:6
Co ludzie robią w kolejce do lekarza?|Patrzą w telefon,telefon:34|Rozmawiają,rozmowa,gadają:20|Narzekają,narzekanie,kłócą się:18|Czytają,gazeta,książka:14|Pytają o kolejkę,kto ostatni,pytają kto ostatni:9|Śpią,drzemią:5
Podaj coś, co zawsze się gubi.|Klucze:30|Skarpetka,skarpetki,rękawiczki,rękawiczka:25|Pilot,pilot od telewizora:18|Telefon:12|Okulary:10|Długopis:5
O czym rozmawia się przy świątecznym stole?|O polityce,polityka:33|O rodzinie,rodzina,plotki,dzieci:23|O jedzeniu,jedzenie,przepisy:15|O pracy,praca,szkoła,studia:13|O zdrowiu,zdrowie,choroby:9|O pogodzie,pogoda:7
Co robi pies albo kot w Wigilię?|Żebrze przy stole,żebra,żebranie,prosi o jedzenie:31|Zrzuca bombki,bombki,choinka,przewraca choinkę:27|Mówi ludzkim głosem,mówi,gada:19|Śpi:12|Kradnie jedzenie,kradnie,je:8|Bawi się papierem,bawi się,papier,karton:3
Co kupuje się w ostatniej chwili przed świętami?|Prezenty,prezent:33|Majonez:18|Chleb,pieczywo:17|Papier do pakowania,papier,papier ozdobny:14|Choinka:10|Karp,ryba:8
Podaj coś, co robisz po cichu, żeby nikt nie słyszał.|Podjadam,jem,jedzenie:32|Wracam do domu,wracam w nocy,wracam:21|Puszczam bąka,bąk,pierdzę:17|Rozmawiam przez telefon,rozmawiam,plotkuję:12|Płaczę:10|Śpiewam:8
Czego nie wypada robić przy stole?|Bekać,bekanie:29|Mówić z pełną buzią,mówić z pełnymi ustami,pełna buzia,pełne usta:22|Patrzeć w telefon,telefon:19|Mlaskać,mlaskanie,siorbać:14|Dłubać w nosie,dłubanie w nosie,nos:10|Przeklinać,przekleństwa,kłócić się:6
Co ludzie robią podczas długiej jazdy samochodem?|Słuchają muzyki,muzyka,radio,słuchają radia,śpiewają:33|Śpią,spanie,drzemka,drzemią:24|Rozmawiają,rozmowa,gadają:17|Jedzą kanapki,kanapki,jedzenie,jedzą,przekąski:12|Patrzą przez okno,okno,widoki,podziwiają widoki:8|Pytają „daleko jeszcze?”,daleko jeszcze,kiedy dojedziemy,pytają czy daleko:6
Co robisz, gdy goście dzwonią, że będą za pięć minut?|Sprzątam,sprzątanie,odkurzam,chowam bałagan:39|Przebieram się,ubieram się,przebranie,zmieniam ubranie:21|Nastawiam wodę,czajnik,robię herbatę,herbata,kawa:15|Szukam czegoś do jedzenia,jedzenie,szykuję jedzenie,przekąski,ciastka:11|Udaję nieobecność,udaję że mnie nie ma,nie otwieram,gaszę światło:8|Panikuję,panika,stresuję się:6
Co naprawdę jest w babcinym pudełku po ciastkach?|Nici,igły,igła,przybory do szycia,szycie:41|Guziki,guzik,guziczki:24|Ciastka,ciasteczka,herbatniki:12|Zdjęcia,fotografie,stare zdjęcia:10|Leki,lekarstwa,tabletki:7|Pocztówki,kartki,listy,pamiątki:6
Co ludzie robią na weselu?|Tańczą,taniec,tańce:36|Jedzą,jedzenie,rosół,obiad:22|Wznoszą toasty,toast,piją,wódka,alkohol:17|Śpiewają,śpiew,gorzko gorzko,krzyczą gorzko:10|Robią zdjęcia,zdjęcia,fotki,selfie:9|Plotkują,plotki,rozmawiają,obgadują:6
O co mama pyta przez telefon?|O jedzenie,jedzenie,czy coś jadłem,czy jadłam,obiad:34|O przyjazd,kiedy przyjedziesz,kiedy wpadniesz,kiedy będziesz:25|O zdrowie,zdrowie,jak się czujesz,samopoczucie:16|O pracę,praca,szkoła,studia,jak w pracy:11|O czapkę,czapka,ubranie,czy ciepło się ubierasz:8|Czemu nie dzwonisz,dlaczego nie odbierasz,czemu się nie odzywasz:6
Co ludzie zabierają na pamiątkę z hotelu?|Mydełko,mydło,mydełka,żel pod prysznic:34|Ręcznik,ręczniki,ręcznik kąpielowy:22|Szampon,szampony,szamponik:17|Kapcie,hotelowe kapcie,klapki:12|Długopis,długopisy,ołówek:9|Herbatę w torebkach,herbata,torebki herbaty,kawa,cukier:6
Co najbardziej denerwuje w sąsiadach z bloku?|Wiercenie,wiertarka,remont,remonty:33|Głośna muzyka,muzyka,hałas,głośne imprezy,imprezy:28|Szczekający pies,pies,szczekanie:14|Zapachy z kuchni,zapach,zapachy,smród:10|Wścibskość,wścibstwo,podglądanie,ciekawość,plotkowanie:9|Złe parkowanie,parkowanie,parking,zajmują miejsce:6
Co mama mówi, kiedy wychodzisz z domu?|Załóż czapkę,czapka,ubierz się ciepło,ubierz się,szalik:35|Uważaj na siebie,uważaj,bądź ostrożny,ostrożnie:24|Daj znać,zadzwoń,zadzwoń jak dojedziesz,napisz:15|Nie wracaj późno,wróć przed dziesiątą,o której wrócisz,nie wracaj za późno:12|Weź klucze,klucze,masz klucze:8|Zjedz coś,zjedz śniadanie,jedzenie,weź kanapkę:6
Co dzieci robią ze śniegiem?|Lepią bałwana,bałwan,lepienie bałwana:38|Rzucają się śnieżkami,śnieżki,bitwa na śnieżki,rzucają:29|Zjeżdżają na sankach,sanki,jeżdżą na sankach,zjeżdżają z górki:12|Jedzą go,jedzą śnieg,jedzą,zjadają:9|Robią aniołka,aniołek,aniołki,orzełek,orzeł:7|Budują igloo,igloo,budują zamek,tunel:5
Co najtrudniej ładnie zapakować na prezent?|Piłkę,piłka,piłka nożna:29|Rower,hulajnoga,rowerek:24|Gitarę,gitara,instrument:14|Pluszaka,pluszak,miś,maskotka,pluszowy miś:13|Kwiat w doniczce,kwiat,kwiatek,roślina,doniczka:11|Butelkę,butelka,wino,butelka wina:9
Gdzie ludzie zasypiają, choć nie powinni?|W pracy,praca,przy biurku:27|W autobusie,autobus,pociąg,w pociągu,tramwaj:23|Na lekcji,szkoła,w szkole,na wykładzie,wykład:18|W kinie,kino,na filmie,teatr:15|W kościele,kościół,na kazaniu,msza:11|Przed telewizorem,telewizor,na kanapie,kanapa:6
Podaj wymówkę, żeby nie zmywać naczyń.|Zmęczenie,jestem zmęczony,jestem zmęczona,nie mam siły:28|Zrobię to później,później,zaraz,za chwilę,jutro:24|Teraz twoja kolej,twoja kolej,nie moja kolej,zmywałem wczoraj,ja zmywałam ostatnio:18|Muszę wyjść,wychodzę,spieszę się,nie mam czasu,brak czasu:12|Bolą mnie ręce,boli mnie ręka,bolące ręce,plecy,skaleczony palec:10|Naczynia muszą się odmoczyć,odmoczyć,niech się odmoczą,muszą odmoknąć:8
`);
export const FINAL=R(`
Podaj kolor kojarzący się ze świętami.|Czerwony:48|Zielony:27|Złoty:13|Biały:9|Srebrny:3
Podaj składnik sałatki jarzynowej.|Majonez:24|Groszek:21|Marchewka,marchew:19|Ziemniaki,ziemniak:15|Jajka,jajko:12|Ogórek:6|Jabłko:3
Ulubione polskie ciasto.|Sernik:44|Szarlotka,jabłecznik:28|Makowiec:15|Piernik:8|Karpatka:5
Zwierzę ze stajenki betlejemskiej.|Osioł,osiołek:37|Owca,baranek,owieczka:27|Wół,krowa:21|Wielbłąd:9|Koń:3
O której wstajesz w wolny dzień?|Dziewiąta,9:31|Dziesiąta,10:26|Ósma,ósmej,8:22|Siódma,7:9|Jedenasta,11:7|Dwunasta,12,południe:5
Podaj popularne imię dla psa.|Reks,Rex:27|Burek:24|Azor:17|Luna:13|Max:10|Fafik:6
Podaj tytuł znanej kolędy.|Cicha noc:33|Wśród nocnej ciszy:21|Bóg się rodzi:17|Lulajże Jezuniu:13|Przybieżeli do Betlejem:9|Dzisiaj w Betlejem:6
Co pijesz rano?|Kawa:52|Herbata:27|Woda:13|Sok:4|Mleko,kakao:4
Najpopularniejsze polskie góry.|Tatry:51|Bieszczady:21|Karkonosze,Sudety:13|Beskidy,Beskid:9|Pieniny:4
Podaj zupę, którą robi babcia.|Rosół:43|Pomidorowa:22|Żurek:12|Ogórkowa:10|Barszcz:8|Grzybowa:4
Ile razy można odgrzać bigos?|Trzy,3:29|Bez końca,nieskończoność,ile się chce,zawsze:26|Dwa,2:15|Pięć,5:13|Siedem,7:9|Raz,jeden,1:5
Sport zimowy oglądany w telewizji.|Skoki narciarskie,skoki:57|Narciarstwo alpejskie,narty,slalom:15|Łyżwiarstwo,łyżwy:11|Hokej:8|Biathlon:6
Podaj rzecz, którą masz zawsze w kieszeni.|Telefon,komórka:39|Klucze:25|Chusteczki,chusteczka:16|Pieniądze,drobne,portfel,dokumenty:13|Paragon,śmieci,papierek:5
Podaj rodzaj pierogów.|Ruskie:41|Z kapustą i grzybami,kapusta,grzyby:26|Z mięsem,mięso:18|Z serem,na słodko,ser:7|Z jagodami,jagody,owoce,truskawki:6
Miasto idealne na wyjazd sylwestrowy.|Zakopane:42|Kraków:19|Warszawa:13|Gdańsk,Trójmiasto,Sopot:12|Wrocław:9|Paryż:4
Podaj dodatek do pizzy.|Ser,mozzarella:31|Pieczarki,grzyby:24|Szynka:18|Salami,pepperoni:15|Ananas:7|Oliwki:5
Podaj owoc na kompot.|Jabłko,jabłka:34|Truskawki,truskawka:23|Wiśnie,wiśnia,czereśnie:17|Śliwki,śliwka:14|Porzeczki,porzeczka:6|Gruszki,gruszka:4
Polskie miasto nad morzem.|Gdańsk:36|Gdynia:19|Sopot:18|Kołobrzeg:14|Międzyzdroje:7|Ustka:5
Zwierzę z polskiego lasu.|Dzik,dziki:31|Lis:21|Sarna:19|Jeleń:15|Wilk:8|Zając:5
Czym smarujesz chleb?|Masło,masłem:43|Dżem,dżemem,powidła:18|Nutella,czekolada,krem czekoladowy:14|Pasztet,pasztetem:11|Miód,miodem:7|Smalec,smalcem:6
Najgorszy dzień tygodnia.|Poniedziałek:71|Niedziela:11|Wtorek:7|Środa:5|Czwartek:4
Podaj instrument muzyczny.|Gitara:37|Pianino,fortepian:27|Skrzypce:14|Perkusja,bębny:11|Flet:6|Trąbka:4
Podaj kwiat z imieninowego bukietu.|Róża,róże:45|Tulipan,tulipany:22|Goździk,goździki:12|Storczyk,storczyki,orchidea:9|Słonecznik,słoneczniki:6|Frezja,frezje:4
Podaj grę planszową albo karcianą.|Monopoly,Monopol,Eurobiznes:32|Chińczyk:20|Szachy:16|Makao:13|Scrabble:10|Uno:7
Co stoi w łazience?|Pralka:29|Wanna:21|Sedes,toaleta,muszla,kibel:20|Umywalka:13|Prysznic,kabina:10|Kosz na pranie,kosz,pranie:5
Co dodajesz do herbaty?|Cytryna,cytrynę:38|Cukier:29|Miód:15|Sok malinowy,sok,maliny,syrop malinowy:10|Imbir:5|Mleko:2
Podaj kraj na letnie wakacje.|Chorwacja:26|Grecja:23|Włochy:18|Hiszpania:15|Turcja:10|Egipt:6
Podaj danie z grilla.|Kiełbasa,kiełbaska:44|Karkówka:26|Szaszłyk,szaszłyki:11|Kaszanka:8|Kurczak,skrzydełka:6|Oscypek:4
Ile minut trwa „zaraz wychodzę”?|Piętnaście,15,kwadrans:28|Trzydzieści,30,pół godziny:25|Dziesięć,10:18|Pięć,5:14|Sześćdziesiąt,60,godzina,godzinę:12
Podaj smak lodów.|Czekolada,czekoladowe,czekoladowy:28|Wanilia,waniliowe,waniliowy:24|Truskawka,truskawkowe,truskawkowy:18|Śmietanka,śmietankowe,śmietankowy:13|Pistacja,pistacjowe,pistacjowy:11|Cytryna,cytrynowe,cytrynowy:4
`);
