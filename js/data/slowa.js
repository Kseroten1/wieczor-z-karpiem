// hasło|zakazane
export const WORDS=`choinka|drzewko,bombki,święta,igły
barszcz|uszka,buraki,czerwony,zupa
pasterka|kościół,północ,msza,noc
Kevin|sam,dom,film,włamywacze
opłatek|życzenia,łamać,dzielić,wigilia
renifer|sanie,Rudolf,rogi,nos
bałwan|śnieg,marchewka,garnek,lepić
piernik|ciasto,Toruń,korzenny,miód
kolęda|śpiewać,Cicha noc,piosenka,święta
prezent|Mikołaj,dostać,papier,choinka
karp|ryba,wanna,wigilia,łuska
sałatka jarzynowa|majonez,groszek,marchewka,kroić
sylwester|fajerwerki,północ,szampan,rok
teściowa|mama,żona,mąż,rodzina
paczkomat|paczka,InPost,kod,odebrać
odkurzacz|sprzątać,kurz,rura,dywan
grzybobranie|las,koszyk,zbierać,borowik
parawan|plaża,Bałtyk,wiatr,morze
remont|malować,ściana,ekipa,dom
korki|samochód,stać,droga,miasto
kebab|mięso,sos,bułka,Turcja
dentysta|zęby,boleć,lekarz,wiercić
wesele|ślub,tańczyć,para,wódka
disco polo|muzyka,wesele,tańczyć,piosenka
grill|kiełbasa,węgiel,lato,ogień
siłownia|ćwiczyć,mięśnie,sztanga,trener
drzemka|spać,obiad,kanapa,łóżko
pilot|telewizor,samolot,kanał,przycisk
termofor|ciepły,woda,brzuch,łóżko
babcia|dziadek,wnuki,starsza,mama
narty|śnieg,góry,zjeżdżać,kijki
ślizgawka|lód,łyżwy,upaść,zima
czajnik|woda,herbata,gotować,gwizdać
selfie|zdjęcie,telefon,siebie,aparat
influencer|Instagram,internet,sławny,reklama
memy|śmieszny,internet,obrazek,wysyłać
hulajnoga|jechać,elektryczna,kółka,chodnik
papier toaletowy|łazienka,rolka,wycierać,sedes
zakwasy|ćwiczenia,boleć,mięśnie,siłownia
maluch|Fiat,mały,samochód,dziecko
trzepak|dywan,podwórko,PRL,wisieć
kartki na mięso|PRL,sklep,kolejka,wojenny
Zenek Martyniuk|disco polo,śpiewać,oczy,Akcent
Adam Małysz|skoki,narty,bułka,Wisła
Robert Lewandowski|piłka,gol,napastnik,mecz
Wiedźmin|Geralt,potwory,miecz,gra
Shrek|zielony,ogr,osioł,bagno
Titanic|statek,góra lodowa,tonąć,film
Harry Potter|czarodziej,różdżka,Hogwart,okulary
wampir|krew,zęby,noc,Drakula
kosmonauta|kosmos,rakieta,księżyc,skafander
strażak|ogień,wąż,gasić,wóz
kominiarz|komin,szczęście,guzik,czarny
listonosz|list,poczta,torba,pies
fryzjer|włosy,obcinać,nożyczki,salon
magik|sztuczki,królik,kapelusz,czary
pingwin|ptak,Antarktyda,czarno-biały,zimno
żyrafa|szyja,Afryka,długi,zwierzę
kangur|Australia,skakać,torba,zwierzę
nietoperz|noc,Batman,latać,jaskinia
jeż|kolce,jesień,liście,zwierzę
fajerwerki|sylwester,strzelać,niebo,wybuch
karuzela|kręcić,wesołe miasteczko,koniki,dzieci
trampolina|skakać,ogród,wysoko,dzieci
spowiedź|ksiądz,grzechy,kościół,konfesjonał
kac|alkohol,głowa,pić,rano
bigos|kapusta,kiełbasa,gotować,mięso
pierogi|ciasto,farsz,lepić,ruskie
makowiec|mak,ciasto,święta,rolada
sernik|ser,ciasto,rodzynki,piec
rosół|zupa,niedziela,kura,makaron
Święty Mikołaj|prezenty,broda,czerwony,sanie
elf|Mikołaj,uszy,pomocnik,mały
szopka|Jezus,stajenka,Betlejem,Kraków
łańcuch|choinka,rower,pies,ozdoba
skarpety|stopy,buty,prezent,para
kolejka|czekać,sklep,stać,ostatni
wróżka|przyszłość,kula,karty,zęby
lunatyk|spać,chodzić,noc,księżyc
kulig|sanie,konie,śnieg,ognisko`.split('\n').map(l=>{const[w,t]=l.split('|');return{w,t:t.split(',')}});
