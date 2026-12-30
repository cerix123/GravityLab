# Część 9.3 — powierzchnie planet i zakończenie wizualizacji

## Jak obejrzeć wynik

Uruchom GravityLab.cmd. W Układzie Słonecznym włącz 3D, wybierz Jowisza i kliknij Zbliżenie. Obróć kamerę, aby zobaczyć pasy i czerwoną plamę. Następnie wybierz Ziemię i porównaj stronę dzienną z nocną. W scenariuszu Ziemia i Księżyc sprawdź kratery w zbliżeniu. Tryb 2D zachowuje statyczne miniatury.

## Realizacja

frontend/surfaces.js tworzy lokalnie mapy 512 × 256 pikseli, współdzielone przez widok WebGL, awaryjne renderowanie programowe i miniatury. Identyczny klucz stylu i koloru wykorzystuje tę samą mapę w obrębie otwartej strony. Generator o stałym ziarnie daje powtarzalne szczegóły. Nie trzeba pobierać zdjęć ani kolejnych bibliotek.

- Na Ziemi wielokąty przybliżają wybrzeża. Osobna maska świateł jest widoczna po ciemnej stronie. Shader dodaje chmury i rozjaśnienie krawędzi atmosfery.
- Jowisz ma pasy zależne od szerokości i stylizowaną Wielką Czerwoną Plamę. Pasma Saturna i Wenus mają inne kolory oraz kontrast.
- Księżyc i Merkury mają kratery z radialnych gradientów. Mars ma rdzawe obszary i jasne bieguny. Uran i Neptun mają delikatniejsze pasy.
- graphics/webgl.js zamienia kierunek normalnej powierzchni na współrzędne mapy. Długość wynika z funkcji atan, szerokość z asin. Karta graficzna może korzystać z pomniejszonych wersji tekstur przy oddaleniu kamery.

## Uproszczenia i obrona

Kontynenty, światła i formacje powierzchniowe są ilustracjami. Przesunięcie tekstury wykonuje dwa obroty na 600 próbek. Nie modeluje fizycznych okresów rotacji. Analityczne parametry orbit, mas i promieni pozostają niezależne od warstwy graficznej.

**Dlaczego 512 × 256?** Większość planet na mapie ma kilkanaście pikseli średnicy. Taki rozmiar pozwala też uzyskać szczegóły w zbliżeniu przy niewielkim koszcie pamięci.

**Co się stanie bez WebGL?** Interfejs wybierze Canvas. Modele będą miały te same mapy, ale prostsze światło i poświatę.

## Kontrola końcowa

Po zmianach w module WebGL wykonaj npm.cmd run build. Testy to npm.cmd test oraz .\.venv\Scripts\python.exe -m unittest discover -s backend. W Edge sprawdzono zbliżenia, przełączenie na 2D, widok mobilny i uruchomienie z wyłączonym WebGL. WebGL testowano z programowym sterownikiem. Nie mierzono wydajności konkretnej karty graficznej.
