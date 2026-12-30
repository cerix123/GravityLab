# Instalacja i rozwój

[Start](../README.md) · [API](api.md) · [Współpraca](../CONTRIBUTING.md)

## Środowisko

Sprawdzone lokalnie na Windows z Pythonem 3.14.3 i Node.js 22.16.0. Potrzebne są pip, npm i przeglądarka z obsługą modułów JavaScript. WebGL 2 pozwala korzystać z renderera Three.js. Docker i sprzętowa wirtualizacja są zbędne. Polecenia wykonuj w katalogu głównym rozpakowanego projektu lub po sklonowaniu repozytorium.

### Windows PowerShell

~~~powershell
python --version
node --version
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
npm.cmd ci
npm.cmd run build
.\.venv\Scripts\python.exe -m uvicorn api:app --app-dir backend --reload --host 127.0.0.1 --port 8000
~~~

Podczas pracy nad Pythonem opcja --reload automatycznie wznawia serwer. Do zwykłego uruchamiania możesz zamiast ostatniej komendy wybrać GravityLab.cmd. Nie włączaj obu serwerów na tym samym porcie.

### Linux i macOS

~~~bash
python3.14 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
npm ci
npm run build
.venv/bin/python -m uvicorn api:app --app-dir backend --host 127.0.0.1 --port 8000
~~~

Otwórz [kontrolę stanu](http://127.0.0.1:8000/api/v1/health). Oczekiwany wynik to {"status":"ok"}. Otwórz [stronę główną](http://127.0.0.1:8000/) i sprawdź obecność ośmiu planet oraz Słońca. Ctrl+C kończy działanie procesu.

## Architektura

~~~mermaid
flowchart TD
    UI[Przeglądarka] -->|HTTP| API[FastAPI i Uvicorn]
    API --> F[Pliki frontend]
    API --> M[Walidacja Pydantic]
    M --> P[Silnik NumPy]
    M --> S[Zapisy SQLite]
    API --> C[Scenariusze JSON]
~~~

| Miejsce | Odpowiedzialność |
|---|---|
| backend/api.py i models.py | Routing, walidacja, limity pracy i przygotowanie klatek |
| backend/physics/ | Siły, całkowanie, zdarzenia kontaktowe i diagnostyka |
| backend/scenarios/ | Presety w jednostkach SI. Nazwa pliku bez rozszerzenia jest kluczem |
| backend/storage.py | Zapisy i archiwa JSON, transakcje SQLite |
| frontend/app.js | Stan widoku, pobieranie przebiegu, czas, wybór i zapis |
| frontend/editor.js oraz orbit.js | Formularze, konwersja jednostek i kierunek prędkości |
| frontend/analysis.js oraz series.js | Wykresy, pomiary i eksport CSV |
| graphics/webgl.js | Źródło renderera Three.js budowane przez Vite |

FastAPI udostępnia zarówno API, jak i katalog frontend. Serwer wylicza przebieg po otrzymaniu żądania. Przeglądarka interpoluje klatki na potrzeby animacji. Zmiana tempa odtwarzania nie zmienia kroku fizyki. Zwykłe pliki JS i CSS wystarczy odświeżyć w przeglądarce. Po zmianie graphics/webgl.js wykonaj ponownie npm run build. Nie edytuj frontend/generated/webgl.js ręcznie.

## Baza i kopia zapasowa

Pierwsze wywołanie operacji zapisu lub listy tworzy backend/data/gravitylab.sqlite3. Tabela simulations zawiera metadane i stan początkowy. settings zawiera bieżące ustawienia, a bodies zachowuje kolejność ciał dzięki ordinal. Identyfikator symulacji łączy tabele. Usunięcie rekordu nadrzędnego usuwa zależne wiersze.

Przed skopiowaniem całej bazy zatrzymaj serwer. Aby odtworzyć bazę, zachowaj kopię bieżącego pliku i umieść wybraną kopię w tej samej lokalizacji przy zatrzymanym serwerze. Pojedynczy eksperyment przeniesiesz [przez API](api.md#archiwum-json). Baza nie podlega kontroli wersji.

## Testy

~~~powershell
.\.venv\Scripts\python.exe -m unittest discover -s backend -v
npm.cmd test
~~~

Na systemach uniksowych zastąp ścieżkę interpretera przez .venv/bin/python i npm.cmd przez npm. Testy API uruchamiają własny serwer na wolnym porcie i tymczasową bazę. Testy JavaScript działają w Node.js. Sprawdź również ręcznie działanie kamery, tworzenie dwóch ciał, wyświetlenie wykresu i wznowienie zapisu. [GitHub Actions](../.github/workflows/tests.yml) zawiera konfigurację budowania i testów dla push oraz pull request.

## Typowe problemy

| Objaw | Rozwiązanie |
|---|---|
| PowerShell blokuje npm.ps1 | Użyj npm.cmd. Aktywacja venv nie jest wymagana |
| Brak modułu api lub physics | Uruchamiaj Uvicorn z katalogu projektu z opcją --app-dir backend |
| Port 8000 jest zajęty | Użyj --port 8001 i otwórz http://127.0.0.1:8001/ |
| Brak pełnego 3D | Wykonaj npm ci oraz npm run build. Sprawdź obsługę WebGL i odśwież stronę |
| Błąd zapisu | Sprawdź uprawnienia do backend/data i wolne miejsce |
| Odpowiedź 422 | Przeczytaj detail w odpowiedzi i porównaj parametry z [limitami](api.md#fizyka) |

## Zależności

| Biblioteka | Zastosowanie | Licencja główna |
|---|---|---|
| [NumPy](https://numpy.org/) | Obliczenia wektorowe | BSD-3-Clause |
| [Matplotlib](https://matplotlib.org/) | Pomocnicze wykresy i animacje Python | Matplotlib License |
| [FastAPI](https://fastapi.tiangolo.com/) | HTTP i OpenAPI | MIT |
| [Pydantic](https://docs.pydantic.dev/) | Modele i walidacja | MIT |
| [Uvicorn](https://www.uvicorn.org/) | Serwer ASGI | BSD-3-Clause |
| [Three.js](https://threejs.org/) | Grafika 3D | MIT |
| [Vite](https://vite.dev/) | Budowanie modułu WebGL | MIT |

Wersje bezpośrednich zależności Pythona zapisano w [requirements.txt](../requirements.txt). npm ci korzysta z [package-lock.json](../package-lock.json). Przy redystrybucji gotowego modułu graficznego dołącz [informację licencyjną Three.js](three-license.txt). Pozostałe warunki zależności są dostarczane z pakietami.
