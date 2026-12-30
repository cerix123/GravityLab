# REST API GravityLab

[Start](../README.md) · [Instalacja](developer.md) · [Model](fizyka.md)

Po włączeniu serwera użyj [Swagger UI](http://127.0.0.1:8000/docs) lub [schematu OpenAPI](http://127.0.0.1:8000/openapi.json). Adres bazowy wszystkich operacji poniżej to **http://127.0.0.1:8000/api/v1**. Treści żądań i odpowiedzi mają format JSON, a wielkości fizyczne są w SI. Serwer lokalny nie wymaga logowania.

## Pierwsze zapytanie

W PowerShell pobierz konfigurację pary Ziemia–Księżyc i wykorzystaj ją do porównania metod.

~~~powershell
$base = 'http://127.0.0.1:8000/api/v1'
Invoke-RestMethod "$base/health"
$scene = Invoke-RestMethod "$base/scenarios/earth-moon"
$run = $scene.request
$run.steps = 24
$run.sample_every = 4
$json = $run | ConvertTo-Json -Depth 12
$result = Invoke-RestMethod "$base/physics/compare" -Method Post -ContentType 'application/json; charset=utf-8' -Body $json
$result.velocity_verlet.frames | Select-Object time, energy_J
$result.euler.frames | Select-Object time, energy_J
~~~

Każda seria zawiera siedem próbek łącznie ze stanem początkowym. Przy stałym kroku czas ostatniej próbki wynosi 24 × dt.

## Katalog i stan serwera

| Metoda | Ścieżka | Wynik |
|---|---|---|
| GET | /health | {"status":"ok"} |
| GET | /constants | G, AU_m, day_s |
| GET | /scenarios | Lista z id, title, description i liczbą ciał count |
| GET | /scenarios/{key} | title, description, offset_m i gotowy obiekt request |
| POST | /scenarios/{key}/run | Przebieg scenariusza bez parametrów wejściowych. Dla butterfly również perturbed z przesunięciem pierwszego ciała |

Klucze scenariuszy to binary, butterfly, circumbinary, collision, comet, earth-moon, escape, figure-eight, flyby i solar.

## Fizyka

| Metoda | Ścieżka | Dane wejściowe | Wynik |
|---|---|---|---|
| POST | /physics/simulate | Run | Przebieg |
| POST | /physics/step | Run | Jeden krok po walidacji Run |
| POST | /physics/compare | Run w trybie point | Dwa przebiegi pod kluczami euler i velocity_verlet |
| POST | /physics/analyze | Obiekt zawierający tylko bodies | energy_J, momentum w kg·m/s, center_of_mass_m |
| POST | /physics/circular-orbit | Orbit | speed_m_s dla orbity kołowej |
| POST | /physics/escape-velocity | Orbit | speed_m_s dla ucieczki |

**Orbit** przyjmuje dodatnie mass (domyślnie 5.9722e24 kg), distance (6371000 m od środka) i opcjonalne companion (masa drugiego ciała, domyślnie 0 kg, co najmniej 0). Dla pustego obiektu JSON prędkość kołowa wynosi około 7910 m/s.

**Run** wymaga listy bodies od 1 do 50 elementów. Przykład do wklejenia w Swagger UI dla /physics/simulate

~~~json
{
  "bodies": [
    {"name":"Gwiazda","kind":"star","mass":1.98847e30,"radius":696340000,"position":[0,0,0],"velocity":[0,0,0]},
    {"name":"Planeta","kind":"planet","mass":5.9722e24,"radius":6371000,"position":[149597870700,0,0],"velocity":[0,29785,0]}
  ],
  "dt":3600,
  "steps":24,
  "sample_every":4,
  "integrator":"velocity_verlet",
  "mode":"point"
}
~~~

- Ciało wymaga name (1–100 znaków, przynajmniej jeden niebiały), dodatnich mass [kg] i radius [m] oraz trójek position [m] i velocity [m/s]. Opcjonalny id to unikalny UUID generowany przy pominięciu. Pole color domyślnie ma wartość #38BDF8. Dopuszczalne kind to star, planet, moon, asteroid, comet i domyślne custom.
- dt to dodatni krok w sekundach (domyślnie 3600). steps to liczba całkowita od 1 do 60 000 (domyślnie 1). sample_every to dodatnia całkowita liczba kroków między próbkami (domyślnie 1). Obowiązuje limit 1001 klatek na przebieg.
- integrator przyjmuje velocity_verlet (domyślny) lub euler. Domyślny mode to point. Tryby merge i stop wymagają velocity_verlet. Iloczyn steps × liczba_ciał² nie może przekraczać 3 000 000 dla point ani 100 000 dla pozostałych trybów.
- Przebieg zawiera frames i events. Klatka zawiera time w sekundach od początku przebiegu, bodies i energy_J (liczbę lub null przy niedostępnej energii). Zdarzenie zawiera time i ids obu ciał. Klatka końcowa jest uwzględniana nawet poza regularnym próbkowaniem.

## Zapisy

| Metoda | Ścieżka | Działanie |
|---|---|---|
| GET | /simulations?q=tekst | Metadane, opcjonalny fragment nazwy bez rozróżniania wielkości liter |
| POST | /simulations | Utworzenie z Save, kod 201 |
| GET | /simulations/{key} | Pełny zapis o podanym UUID |
| PUT | /simulations/{key} | Zastąpienie całego zapisu przez Save |
| DELETE | /simulations/{key} | Usunięcie, kod 204 bez treści |
| POST | /simulations/{key}/duplicate | Kopia z nowym UUID, kod 201 |
| GET | /simulations/{key}/export | Plik JSON z archiwum |
| POST | /simulations/import | Utworzenie nowego zapisu z archiwum, kod 201 |

**Save** wymaga name (1–120 znaków) i initial (Run). Opcjonalne pola to description (do 4000 znaków), current (Run, domyślnie initial) i nieujemne time_s (domyślnie 0). Odpowiedź zawiera dodatkowo id, created_at i updated_at w UTC. Do PUT przekaż wyłącznie pola Save.

## Archiwum JSON

W tym samym oknie PowerShell po pierwszym przykładzie wykonaj poniższe polecenia. Utworzą dwa zapisy i lokalny plik. Wybierz wolną nazwę pliku.

~~~powershell
$body = @{name='Test orbity'; initial=$run} | ConvertTo-Json -Depth 12
$save = Invoke-RestMethod "$base/simulations" -Method Post -ContentType 'application/json; charset=utf-8' -Body $body
$file = ".\orbit-$($save.id).json"
Invoke-RestMethod "$base/simulations/$($save.id)/export" -OutFile $file
Invoke-RestMethod "$base/simulations/import" -Method Post -ContentType 'application/json' -InFile $file
~~~

Archiwum ma pola version (liczba 1) i simulation (Save). Przenosi warunki początkowe i bieżący stan, bez historii wszystkich klatek.

## Błędy

Domyślny kod sukcesu to 200. Kod 404 oznacza nieznany scenariusz lub brak zapisu. Kod 422 może oznaczać błędny UUID, nadmiarowe pole, kolidujące identyfikatory, przekroczony limit lub nieprawidłowy stan fizyczny. Pole detail zawiera opis tekstowy albo listę z loc (ścieżka pola) i msg (powód). Dla zbyt wielu próbek zwiększ sample_every. Dla przekroczenia kosztu zmniejsz steps lub liczbę ciał.
