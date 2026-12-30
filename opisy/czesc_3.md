# Część 3 — zderzenie dwóch planet

## Cel i uruchomienie

Kliknij zderzenie.cmd w katalogu projektu. Wykres collision.png pokazuje położenie wzdłuż osi X w funkcji czasu. Linie wskazują środki planet, a zacieniowane pasma rozciągają się na promień po obu stronach środka. Pierwsze zetknięcie pasm wyznacza kontakt. Zielony pas przedstawia połączone ciało. Poprzedni eksperyment nadal uruchamia run.cmd.

## Co powstało

- backend/physics/body.py definiuje niezmienny obiekt CelestialBody z UUID, nazwą, typem, kolorem, masą, promieniem i dwoma wektorami 3D. BodyType rozróżnia gwiazdy, planety, księżyce, asteroidy, komety i obiekty własne.
- backend/physics/units.py zawiera convert, circular_speed i escape_speed. Przykład convert(1, "AU", "km") daje 149597870,7 km. Silnik używa SI.
- backend/physics/collisions.py zawiera simulate_bodies. Każda klatka Frame przechowuje czas, aktualne ciała oraz kontakty z danego kroku. Lista ciał może się skrócić, dlatego wcześniejsza symulacja tablicowa pozostała osobnym interfejsem.
- backend/impact.py definiuje dwa modelowe obiekty i tworzy wykres. backend/test_collisions.py dodaje osiem testów.

## Jak wykrywamy kontakt

Velocity Verlet można rozpisać na pół kroku zmiany prędkości, przesunięcie i drugie pół kroku zmiany prędkości. Podczas przesunięcia prędkość jest stała. Szukamy pierwszego czasu t, dla którego długość wektora r + v·t jest równa sumie promieni. Tutaj r i v są względnym położeniem i prędkością. Po podniesieniu do kwadratu dostajemy równanie kwadratowe. Wybieramy najwcześniejszy kontakt w pozostałej części kroku.

Tryb stop zwraca stan przy kontakcie z prędkościami z fazy przesunięcia. Tryb merge łączy parę i kontynuuje ruch. Kontakty jednoczesne rozpatrujemy kolejno. Czas kontaktu jest przybliżony, bo prawdziwy tor może się zakrzywiać. Warto powtórzyć eksperyment z mniejszym krokiem. Zderzenia działają w simulate_bodies z Velocity Verlet, bez obsługi Eulera.

## Wynik eksperymentu

Dla kroku 10 s i czasu 6000 s planeta A ma masę 6 × 10²⁴ kg, promień 6400 km i prędkość początkową +2000 m/s. Planeta B ma 3 × 10²⁴ kg, 5000 km i −3000 m/s. Odległość początkowa wynosi 36 000 km.

- Kontakt nastąpił po około 3758,81 s, czyli 62,65 min.
- Masa po połączeniu M = m₁ + m₂ wynosi 9 × 10²⁴ kg.
- Pęd na osi X przed zderzeniem i po nim wynosi 3 × 10²⁷ kg·m/s.
- Prędkość końcowa v = (m₁v₁ + m₂v₂)/M wynosi +333,33 m/s. Położenie liczymy analogicznie jako średnią ważoną masami.
- Promień R = ∛(R₁³ + R₂³) wynosi 7288,27 km. Zakładamy sumowanie objętości. Nowy obiekt otrzymuje typ i kolor cięższego ciała.

## Prędkości i testy

Dla dwóch ciał o łącznej masie M i odległości środków r względna prędkość kołowa wynosi √(GM/r), a ucieczki √(2GM/r). Dla pomijalnej masy towarzysza przy powierzchni Ziemi otrzymujemy około 7,91 i 11,19 km/s. Pomijamy atmosferę i obrót Ziemi.

W PowerShell uruchom

    .\.venv\Scripts\python.exe -m unittest discover -s backend -v

Przeszło 16 testów. Nowe obejmują bilans masy i pędu, objętość i środek masy, szybki przelot zakończony kontaktem, początkowe nakładanie się ciał, minięcie bez kontaktu, jednostki, prędkości i walidację.

## Pytania na obronie

**Dlaczego prędkości nie dodajemy bezpośrednio?** Zachowany jest pęd. Dlatego większa masa ma większy wpływ na końcową prędkość.

**Co dzieje się z energią kinetyczną?** Zderzenie jest doskonale niesprężyste. Część energii ruchu przechodzi w inne formy, np. ciepło. Model nie oblicza temperatury ani rozpadu planet.

**Ćwiczenie.** W backend/impact.py zmień prędkość B na −4000 m/s. Pęd początkowy będzie zerowy. Sprawdź, czy zielona linia pozostaje pozioma, a następnie przywróć −3000 m/s.
