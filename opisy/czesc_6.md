# Część 6 — lokalne REST API

## Pierwsze zapytanie

Uruchom serwer.cmd w folderze projektu. Gdy pojawi się komunikat o uruchomieniu Uvicorn, otwórz http://127.0.0.1:8000/docs. Wybierz POST /api/v1/scenarios/{key}/run → Try it out. W pole key wpisz earth-moon i kliknij Execute. Odpowiedź 200 zawiera 601 klatek w frames. Pierwsza opisuje chwilę 0, ostatnia chwilę 2 419 200 s. To dane liczbowe do późniejszej wizualizacji. Serwer zatrzymasz przez Ctrl+C w oknie konsoli.

Swagger UI i ReDoc pobierają skrypty z CDN. Samo API działa lokalnie. Bez internetu użyj PowerShell

    $base = 'http://127.0.0.1:8000/api/v1'
    $config = (Invoke-RestMethod "$base/scenarios/earth-moon").request
    $config.steps = 7
    $config.sample_every = 3
    $json = $config | ConvertTo-Json -Depth 10
    $result = Invoke-RestMethod "$base/physics/simulate" -Method Post -ContentType 'application/json' -Body $json
    $result.frames.time

Oczekiwane czasy to 0, 3dt, 6dt i 7dt. Ostatni krok zapisujemy zawsze.

## Interfejs

Wszystkie ścieżki z tabeli mają prefiks /api/v1. Specyfikacja JSON jest dostępna pod /openapi.json, a drugi widok dokumentacji pod /redoc.

| Metoda i ścieżka | Zastosowanie |
|---|---|
| GET /health | Sprawdzenie działania serwera |
| GET /constants | G, jednostka astronomiczna w metrach, doba w sekundach |
| GET /scenarios | Lista identyfikatorów i opisów |
| GET /scenarios/{key} | Pole request zawiera gotowe wejście dla simulate |
| POST /scenarios/{key}/run | Uruchomienie bez treści żądania. Dla butterfly również pole perturbed |
| POST /physics/simulate | Seria kroków, wynik frames i events |
| POST /physics/step | Jeden krok, nawet gdy podano więcej |
| POST /physics/compare | Dwie serie klatek dla euler i velocity_verlet w trybie point |
| POST /physics/analyze | Obiekt z polem bodies. Wynik to energia w J, pęd w kg·m/s i środek masy w m |
| POST /physics/circular-orbit | Prędkość względna orbity kołowej w m/s |
| POST /physics/escape-velocity | Prędkość ucieczki w m/s |

Oba kalkulatory przyjmują np. {"mass":5972200000000000000000000,"distance":6371000,"companion":0}. Masy podajemy w kg, odległość między środkami w m. Pusty obiekt {} włącza domyślne parametry Ziemi.

## Jak działa backend/api.py

Uvicorn odbiera HTTP. FastAPI wybiera funkcję według metody i ścieżki. Pydantic sprawdza typy i zakresy przed przekazaniem danych do silnika. execute uruchamia istniejące funkcje symulacji i wybiera klatki do odpowiedzi JSON. W trybie point działają obie metody. Tryby merge oraz stop wymagają Velocity Verlet. Kolizje mogą zmienić liczbę obiektów. Identyfikatory są ważne w obrębie przebiegu.

Ustawienia obejmują bodies (1–50 ciał), dt (sekundy), steps (1–60000), sample_every (co ile kroków zapisać stan), integrator i mode. Limit 1001 klatek na przebieg ogranicza rozmiar odpowiedzi. Iloczyn steps i kwadratu liczby ciał nie może przekraczać 3 000 000 dla point lub 100 000 dla kolizji. Katalog jest ładowany przy starcie, więc zmiany JSON wymagają restartu. Endpointy obliczeniowe nie zapisują wyników automatycznie. Osobny zapis opisuje część 7.

## Testy i pytania na obronie

Uruchom w katalogu projektu

    .\.venv\Scripts\python.exe -m unittest discover -s backend -v

backend/test_api.py uruchamia tymczasowy serwer na wolnym porcie lokalnym. Cztery testy sprawdzają dokumentację, wykonanie wszystkich scenariuszy, operacje silnika, kalkulatory i błędy. Łącznie przeszło 25 testów.

**Dlaczego POST przy obliczeniach?** Pozwala przekazać rozbudowaną konfigurację w treści JSON. GET wystarcza do pobrania istniejącego opisu.

**Co oznaczają błędy?** 404 sygnalizuje brak scenariusza. 422 oznacza niepoprawne parametry, stan fizyczny lub przekroczenie limitu. Sprawdź pole detail.

**Jak kontynuować symulację?** Przekaż bodies z ostatniej klatki do następnego żądania. Czas kolejnej partii liczy się od zera. Klient dodaje czas poprzednich partii.
