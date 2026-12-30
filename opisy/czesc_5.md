# Część 5 — biblioteka eksperymentów

## Obsługa

Uruchom scenariusze.cmd, wpisz numer i zatwierdź Enterem. Pauza zatrzymuje odtwarzanie. Suwak pozwala wybrać klatkę. Zamknij okno wykresu, aby wrócić do listy. Wpisz 0, aby zakończyć.

| Plik JSON | Co sprawdzić |
|---|---|
| solar | Przełącz skalę na ±2 AU. W ciągu dwóch lat Merkury wykonuje wiele obiegów, a Neptun pokonuje tylko niewielki łuk. |
| earth-moon | Ziemia także się porusza. Przybliż środek lupą. |
| binary | Równe masy mają jednakowe promienie orbit. |
| circumbinary | Porównaj czas obiegu planety z okresem gwiazd. |
| comet | Porównaj odległości pokonywane w tym samym czasie blisko i daleko od Słońca. |
| escape | Sonda startuje z prędkością ucieczki. |
| flyby | Śledź odchylenie toru Słońca podczas przelotu. |
| figure-eight | Porównaj pierwszą i ostatnią klatkę. |
| butterfly | Obręcze to rozwiązanie odniesienia, pełne punkty to układ zaburzony. |
| collision | Po kontakcie dwóch planet pozostaje jedno ciało. |

## Jak to działa

backend/physics/library.py odczytuje pliki z backend/scenarios. Funkcja parse sprawdza metadane, krok, liczbę kroków, nazwy, kolory oraz parametry ciał przez CelestialBody. Funkcja tracks liczy trajektorie metodą Velocity Verlet. backend/gallery.py rysuje rzut XY. Kolory i wielkości kropek służą czytelności. Scenariusze są obliczane po wyborze. Zmiana skali i przewijanie wykorzystują już obliczone dane.

## Jak dodać przykład

1. Skopiuj binary.json do nowego pliku w tym samym folderze, np. binary-slow.json. Zmień title i description. Zapisuj w UTF-8.
2. Zmniejsz obie niezerowe składowe velocity o 10%. Zachowaj przeciwne znaki. Sprawdź, jak zmienia się kształt orbity.
3. Uruchom ponownie scenariusze.cmd. Nazwa pliku bez rozszerzenia jest kluczem katalogu.

dt to krok w sekundach, steps to wielokrotność 600 od 600 do 60000. Czas eksperymentu wynosi dt × steps. bodies zawiera 2–50 ciał o unikalnych nazwach. Używaj kg, m i m/s oraz trzech współrzędnych. mode domyślnie wynosi point (masy punktowe). merge uruchamia obsługę zderzeń. Opcjonalny offset przesuwa pierwsze ciało wzdłuż X o podaną liczbę metrów i dodaje przebieg kontrolny w trybie point.

## Testy i ograniczenia

W PowerShell w katalogu projektu wykonaj

    .\.venv\Scripts\python.exe -m unittest discover -s backend -v

21 testów przeszło. backend/test_library.py sprawdza pełne trajektorie, liczbę klatek, połączenie planet, dwa przebiegi trójkąta oraz odrzucanie niepoprawnych ustawień. Dodatkowo sprawdzono renderowanie wszystkich widoków poza ekranem. Walidacja formatu nie gwarantuje stabilności fizycznej dowolnej konfiguracji.

## Pytania na obronie

**Dlaczego 601 klatek?** Obejmują stan początkowy i 600 równych odstępów. Przy 12 000 kroków zachowujemy co dwudziesty wynik.

**Czy planety są tam, gdzie dzisiaj?** Nie. Przyjęliśmy wspólną płaszczyznę, umowne fazy i prędkości początkowe oszacowane dla orbit kołowych. Układ jest modelem dydaktycznym.

## Źródła

- [JPL — parametry fizyczne planet](https://ssd.jpl.nasa.gov/planets/phys_par.html). Masy i promienie są zaokrąglone.
- [JPL — przybliżone elementy orbit](https://ssd.jpl.nasa.gov/planets/approx_pos.html).
- [Dane początkowe ósemki i opis trójkąta](czesc_4.md).
