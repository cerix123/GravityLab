# Część 8 — interfejs internetowy

## Uruchomienie

Zatrzymaj poprzedni serwer przez Ctrl+C. Kliknij GravityLab.cmd. Po starcie Uvicorn skrypt otworzy http://127.0.0.1:8000/ w domyślnej przeglądarce. Alternatywnie użyj serwer.cmd i wpisz adres ręcznie. Dokumentacja API pozostaje pod /docs.

## Projekt i obsługa

Ekran startowy od razu pokazuje symulator. Granatowe tło oddziela mapę od paneli. Turkus oznacza aktywną pozycję i główne działanie. Segoe UI korzysta z cyfr o równej szerokości w odczytach. Na węższych ekranach inspektor przenosi się pod mapę. Przyciski obsługują klawiaturę, a wybór obiektu jest też dostępny na liście.

1. Wybierz ciało na mapie albo w inspektorze. Przeciągnij mapę i użyj przycisków powiększenia. Układ Słoneczny pokazuje Słońce i osiem planet. Przełącznik w lewym dolnym rogu zmienia skalę schematyczną na liniową. Dopasowanie przywraca widok schematyczny.
2. Uruchom odtwarzanie. Suwak wybiera klatkę. Przycisk kroku przesuwa o jedną próbkę, która może obejmować wiele kroków fizyki.
3. Fizyka przelicza eksperyment od początku z nowym krokiem lub integratorem. Obsługa zderzeń wymaga Velocity Verlet.
4. Zapisz tworzy nowy wpis SQLite. W Moich zapisach można wznowić, skopiować lub usunąć zapis po potwierdzeniu.
5. Scenariusze zawierają wyszukiwarkę i ilustracje dziesięciu eksperymentów.

## Implementacja

frontend/index.html określa strukturę. style.css definiuje paletę, układ, stany fokusowania i reguły responsywne. art.js generuje tekstury, tło i miniatury. app.js pobiera dane przez fetch, zarządza widokami i rysuje klatki przez requestAnimationFrame. backend/api.py serwuje pliki przez StaticFiles po zarejestrowaniu tras API. backend/launch.py otwiera przeglądarkę po starcie serwera.

Rejestr npm był niedostępny, więc użyliśmy modułów JavaScript i Canvas 2D bez Reacta, TypeScriptu i kompilacji. Mapa przedstawia rzut skośny XY. Położenia pochodzą z silnika. Rozmiary i tekstury są ilustracyjne. Linie orbit w schematycznym widoku słonecznym Velocity Verlet są kołowymi prowadnicami, w innych przebiegach pokazują próbki torów. Miniatury nie służą do pomiarów. Pełny widok 3D pozostaje osobnym etapem.

## Testy i obrona

W Edge sprawdzono 320, 390, 820, 1200 oraz 1440 px, odtwarzanie, formularz, zapis, wznowienie i bibliotekę. Użyto tymczasowej bazy. Poprawiono adresy API, położenie podpisów i widoczność przy oddaleniu. Zestaw 28 testów obejmuje odpowiedzi HTTP dla strony oraz plików CSS i JS.

**Dlaczego jeden serwer?** Strona i API mają ten sam adres i port, więc przeglądarka może używać względnych adresów bez dodatkowej konfiguracji CORS.

**Czy zmiana tempa wpływa na dokładność?** Nie. Tempo wybiera szybkość odtwarzania gotowych klatek. Zmiana kroku fizyki wymaga nowych obliczeń.

## Korekta widoczności obiektów

Poprzedni widok startowy kadrował tylko planety wewnętrzne, a przy oddaleniu filtr usuwał ich znaczniki. W trybie schematycznym promień na ekranie jest proporcjonalny do logarytmu z 1 + 30r/AU. Zmienia to wyłącznie prezentację. Do porównań odległości użyj danych inspektora. W trybie liniowym przy dużym oddaleniu planety bliskie Słońcu mogą dzielić kilka pikseli.

Podpisy szukają wolnego miejsca wokół obiektów, a znaczniki maleją przy zbliżeniu. W eksperymencie z sondą skala podąża za lotem. Przy wznawianiu efektu motyla opis wyjaśnia, że zapis obejmuje tylko przebieg zaburzony.

Test regresji w Edge przy szerokościach 320 i 1280 pikseli obejmował wszystkie 10 scenariuszy. Co dziesiątą klatkę od 0 do 600 porównano liczbę narysowanych znaczników i podpisów z listą ciał. W zderzeniu oczekiwana liczba maleje z dwóch do jednego. Wszystkie 1220 porównań przeszło.
