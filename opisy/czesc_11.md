# Część 11 – analiza danych i eksport CSV

## Jak przeprowadzić eksperyment

Uruchom GravityLab.cmd. W scenariuszu Układu Słonecznego zaznacz Ziemię i otwórz **Analiza danych** na dole inspektora. Wybierz odległość względem Słońca. Oś pozioma pokazuje czas, a pionowa obejmuje zakres od najmniejszego do największego pomiaru. Sprawdź wartości nad wykresem, ponieważ automatyczna skala może uwydatnić nawet niewielkie wahania.

Kliknij punkt wykresu lub przesuwaj suwak strzałkami. **Pokaż w symulatorze** przenosi do próbki. **Zamknij** pozostawia czas bez zmian. Odtwarzanie pozostaje wstrzymane.

Aby porównać metody numeryczne, utwórz gwiazdę i planetę zgodnie z [częścią 10](czesc_10.md). Dla orbity kołowej sprawdź zmianę energii i pobierz CSV. Wróć do pierwszej klatki, otwórz edytor i zmień Velocity Verlet na Eulera. Zachowaj identyczny krok i liczbę kroków. Porównaj maksymalne bezwzględne odchylenia procentowe obu przebiegów. Zwróć uwagę na różne zakresy osi pionowej.

## Implementacja

- backend/api.py oblicza energię dla każdej zwracanej klatki za pomocą funkcji energy z backend/physics/analytics.py. Korzysta z aktualnego składu układu, także po połączeniu obiektów.
- frontend/app.js wstrzymuje odtwarzanie i przekazuje klatki, przesunięcie czasu wznowionego zapisu oraz identyfikator obiektu.
- frontend/series.js wyznacza odległość euklidesową między środkami w 3D i moduł prędkości względem układu współrzędnych symulacji. Dzieli metry i metry na sekundę przez 1000.
- frontend/analysis.js rysuje wykres na Canvas, wybiera najbliższą czasowo próbkę i obsługuje pobieranie pliku. frontend/index.html i frontend/style.css definiują okno oraz układ mobilny.

## API i dane

POST /api/v1/physics/simulate oraz POST /api/v1/scenarios/{key}/run zwracają w obiektach tablicy frames dodatkowe pole energy_J. Jest to energia mechaniczna układu w dżulach lub null przy braku skończonego wyniku. Dotyczy to także klatek perturbed, jeśli występują. Panel analizuje przebieg widoczny jako główna symulacja. Schemat żądania można sprawdzić w [Swagger UI](http://127.0.0.1:8000/docs).

CSV zawiera time_s i jedną wybraną wielkość (distance_km, speed_km_s, energy_J albo energy_change_pct). Separatorem jest przecinek, a znakiem dziesiętnym kropka. Puste pole oznacza brak pomiaru. Warto zapisać nazwy porównywanych ciał w nazwie pliku, ponieważ kolumny zawierają tylko czas i pomiar.

## Pytania na obronę

**Jak liczona jest energia?** Sumujemy energie kinetyczne mv²/2 oraz potencjalne −Gm₁m₂/r dla każdej nieuporządkowanej pary. Zmiana procentowa wynosi 100 × (E(t) − E₀) / |E₀|. E₀ pochodzi z pierwszej próbki aktualnego przebiegu, także po wznowieniu. Przy E₀ równym zero iloraz jest nieokreślony.

**Czy zmiana energii zawsze świadczy o błędzie numerycznym?** Połączenie ciał jest zderzeniem niesprężystym. Zmienia się energia mechaniczna modelowanego układu. Dokładność integratorów najlepiej porównywać bez kolizji.

**Czy minimum to największe zbliżenie w całej symulacji?** To minimum wśród zapisanych próbek. Rzeczywiste minimum może wypaść pomiędzy nimi. Po zniknięciu obiektu seria ma przerwę.

## Weryfikacja

    .\.venv\Scripts\python.exe -m unittest discover -s backend
    npm.cmd test

29 testów Pythona i 12 JavaScript. backend/test_api.py porównuje energię klatek z osobną analizą API. tests/series.test.mjs sprawdza jednostki, brak danych, znak zmiany energii i CSV. W Edge sprawdzono też cztery widoki, przejście do klatki, eksport 601 próbek i układ z jednym nieruchomym ciałem.
