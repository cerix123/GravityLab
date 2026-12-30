# Część 7 — zapisywanie eksperymentów w SQLite

## Pierwszy zapis

Uruchom serwer.cmd. Jeśli serwer działał przed aktualizacją, zatrzymaj go przez Ctrl+C i uruchom ponownie. W osobnym oknie PowerShell wykonaj

    $api = 'http://127.0.0.1:8000/api/v1'
    $run = (Invoke-RestMethod "$api/scenarios/solar").request
    $payload = @{name='Moje planety'; initial=$run} | ConvertTo-Json -Depth 15
    $save = Invoke-RestMethod "$api/simulations" -Method Post -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes($payload))
    $url = "$api/simulations/$($save.id)"
    (Invoke-RestMethod $url).current.bodies.name
    Invoke-WebRequest "$url/export" -UseBasicParsing -OutFile "$($save.id).json"

Plik eksportu trafi do bieżącego folderu PowerShell. Import tworzy nowy zapis

    Invoke-RestMethod "$api/simulations/import" -Method Post -InFile "$($save.id).json" -ContentType 'application/json'

## API

Wszystkie ścieżki poniżej zaczynają się od /api/v1/simulations. Identyfikator to UUID. Swagger UI zawiera sekcję Simulations.

| Metoda | Końcówka | Wynik |
|---|---|---|
| GET | ?q=planety | Lista od ostatnio zmienionych, opcjonalny fragment nazwy |
| POST | brak | Nowy zapis, 201 |
| GET | /{key} | Pełny zapis |
| PUT | /{key} | Zastąpienie całej konfiguracji |
| DELETE | /{key} | Usunięcie, 204 bez treści |
| POST | /{key}/duplicate | Niezależna kopia, 201 |
| GET | /{key}/export | Plik JSON z wersją formatu 1 |
| POST | /import | Treść eksportu jako JSON, 201 |

POST i PUT przyjmują name oraz initial w formacie Run z części 6. Opcjonalne pola to description, current i time_s. Pominięcie current oznacza start od initial. PUT wymaga całego zapisu bez id i znaczników czasu. Do wznowienia skopiuj current do /api/v1/physics/simulate. Aby zapisać postęp, zastąp current.bodies ciałami z ostatniej klatki i dodaj jej czas do time_s. Samo obliczenie trajektorii nie zmienia bazy. Identyfikator spoza bazy daje 404, a błędne dane 422.

## Implementacja

backend/models.py zawiera współdzielone modele Pydantic. backend/storage.py używa standardowego modułu sqlite3. W środowisku nie było SQLAlchemy, a pobranie pakietu nie powiodło się. backend/api.py rejestruje router operacji na zapisach. Nie trzeba instalować serwera baz danych.

Plik backend/data/gravitylab.sqlite3 powstaje przy pierwszym użyciu magazynu. Git pomija ten katalog. Przed przeniesieniem projektu zatrzymaj serwer i skopiuj również katalog data lub wyeksportuj zapisy. Publiczne repozytorium samo nie odtworzy prywatnej bazy.

- simulations zawiera nazwę, opis, czas fizyczny, daty UTC i początkową konfigurację JSON.
- settings przechowuje bieżące ustawienia JSON. Klucz główny jest też kluczem obcym do simulations (1:1).
- bodies zawiera osobny wiersz JSON dla każdego bieżącego ciała (1:N). Numer ordinal zachowuje kolejność nawet po zmianie liczby ciał.

## Testy i obrona

Wykonaj .\.venv\Scripts\python.exe -m unittest discover -s backend w PowerShell. Przeszło 27 testów. backend/test_api.py podmienia ścieżkę bazy na tymczasową. Testy obejmują zapis, zmianę stanu, kopię, eksport, import, walidację, usuwanie i kaskady. Odrębna próba potwierdziła odczyt dziewięciu ciał po zakończeniu procesu zapisującego.

**Po co transakcja?** Jeśli zapis któregoś ciała zawiedzie, cofamy również zmiany w ustawieniach i metadanych. Zapytania wykorzystują parametry SQL.

**Czym różni się kopia od aktualizacji?** Kopia dostaje nowy identyfikator symulacji. Aktualizacja zachowuje identyfikator i datę utworzenia.

**Dlaczego dwa stany?** initial służy do resetu, a current do wznowienia. Nie przechowujemy całej historii klatek.
