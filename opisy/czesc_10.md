# Część 10 – edytor własnych układów

## Cel i uruchomienie

W przygotowanym środowisku uruchom GravityLab.cmd. Instalację od zera opisuje [README](../README.md). Edytor korzysta z lokalnego serwera FastAPI. Nie potrzebujesz Dockera.

## Dwa doświadczenia do pokazania

1. Wybierz **Nowy układ**. Kliknij **+ Dodaj** dwukrotnie. Powstaną gwiazda i planeta w odległości 1 au. Zaznacz planetę, wybierz gwiazdę jako ciało centralne i kliknij **Orbita kołowa**. Otrzymasz około 29,79 km/s. Kliknij **Przelicz układ** i uruchom odtwarzanie. Domyślne 2922 kroki po 10 800 s dają 365,25 dnia. Zapisz wynik przez **Zapisz**. W **Moje zapisy** wybierz **Wznów**.
2. Otwórz Układ Słoneczny, zatrzymaj symulację i wybierz **Edytuj układ**. Zaznacz Słońce, kliknij **Zmniejsz masę o 50%** i **Przelicz układ**. Pozostaw prędkości planet bez zmian. Porównaj tory w skali liniowej. Przy tej samej odległości mniejsza masa Słońca oznacza słabsze przyciąganie. Dla początkowej orbity kołowej i pomijalnej masy planety poprzednia prędkość staje się prędkością ucieczki. W układzie wielu ciał wynik zależy też od pozostałych planet.

## Co dzieje się w kodzie

- frontend/index.html i style.css zawierają okno edytora. Na wąskim ekranie lista ciał przewija się poziomo.
- frontend/editor.js kopiuje stan do osobnej listy. Zmiana typu podpowiada masę, promień i kolor. Dostępne są gwiazda, planeta, księżyc, planetoida, kometa i własny obiekt. Można cofnąć usunięcie w obrębie sesji edycji. Anulowanie porzuca szkic.
- frontend/orbit.js sprawdza nazwy, liczby i położenia. Promień i współrzędne podajemy w km, prędkości w km/s. Edytor mnoży te wartości przez 1000 przed wysłaniem. Masa pozostaje w kg, a krok w sekundach.
- frontend/app.js przekazuje do edytora bieżącą zapisaną klatkę. Po przeliczeniu uruchamia nowy eksperyment od czasu zero. Aby zachować oba warianty, zapisz pierwszy przed edycją, a drugi po przeliczeniu.

## Kalkulator i API

Żądania POST do /api/v1/physics/circular-orbit oraz /api/v1/physics/escape-velocity zawierają mass, companion i distance w SI. Zwrócone speed_m_s to wartość prędkości względnej. Dla odległości r i mas M, m otrzymujemy v = √(G(M+m)/r). Prędkość ucieczki jest √2 razy większa.

Dla względnego położenia (x, y, z) edytor normalizuje wektor (−y, x, 0). Na osi Z wybiera (1, 0, 0). Mnoży ten kierunek przez obliczoną szybkość i dodaje wektor prędkości ciała centralnego. Możesz ręcznie zmienić składowe, aby wybrać inną płaszczyznę. Kalkulator uwzględnia dwa ciała. POST /api/v1/physics/simulate oblicza oddziaływania całego układu.

## Ograniczenia i pytania na obronę

- **Dlaczego ograniczamy liczbę kroków?** Koszt kroku rośnie w przybliżeniu jak kwadrat liczby ciał. Edytor dopuszcza do 50 obiektów i dostosowuje limit kroków do trybu. Po zmianie sprawdź czas eksperymentu.
- **Kiedy ma znaczenie promień?** Masy punktowe pomijają kontakt. Pozostałe tryby zatrzymują symulację lub łączą ciała i używają metody Velocity Verlet. Rozmiary na ekranie są umowne.
- **Dlaczego orbita może odbiegać od koła?** Wpływają na nią inne ciała i błędy numeryczne. Zmniejsz krok i proporcjonalnie zwiększ liczbę kroków, aby porównać ten sam czas. Przy dodawaniu księżyca ustaw samodzielnie odległość od planety i odpowiednio krótki krok.

## Weryfikacja

Polecenia z katalogu projektu

    .\.venv\Scripts\python.exe -m unittest discover -s backend
    npm.cmd test

Przeszło 29 testów Pythona i 8 JavaScript. tests/editor.test.mjs sprawdza prostopadłość kierunku, walidację szkicu i limity. backend/test_api.py sprawdza też dostępność nowych modułów. W Edge sprawdzono zmianę masy Słońca, utworzenie pary, oba kalkulatory, usunięcie i przywrócenie planety, zapis, wznowienie oraz przeliczenie w trybie łączenia.
