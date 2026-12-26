# Wieczór z Karpiem

Osiem gier na telewizor. Laptop pokazuje grę (`index.html`), telefony są pilotami i mikrofonami (`p.html`).

1. Otwórz stronę na laptopie, najlepiej w Edge, i kliknij „Zaczynamy”.
2. Zeskanujcie kod QR telefonami.
3. Osoba z pilotem wybiera grę.

Test bez telefonów: dopisz `?bots=6` do adresu.

Mowę z telefonów rozpoznaje przeglądarka laptopa (`js/ear.js`), najlepiej Microsoft Edge.

Biblioteki w `vendor/`: PeerJS i qrcode-generator (licencja MIT), canvas-confetti (licencja ISC).

Wyniki i trwająca gra zapisują się w przeglądarce laptopa (`karp-wieczor`, `karp-gra`). `js/wersja.js` ma numer wersji i listę plików: zmiana numeru sprawia, że otwarte strony proponują wczytanie nowej wersji.
