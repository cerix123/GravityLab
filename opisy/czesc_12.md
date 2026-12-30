# Część 12 – dokumentacja i przygotowanie publikacji

## Cel

Osoba pobierająca kod powinna samodzielnie uruchomić symulator, odtworzyć eksperyment, użyć API i ocenić ograniczenia modelu. Dokumentacja korzysta z Markdown i względnych ścieżek do plików w repozytorium.

## Co powstało

- [README](../README.md) z instrukcją startu, zrzutem aplikacji i indeksem kolejnych części projektu.
- [Podręcznik użytkownika](../docs/uzytkownik.md) z eksperymentami oraz [instrukcja deweloperska](../docs/developer.md) z architekturą, testami, bazą i zależnościami.
- [Dokumentacja 19 operacji API](../docs/api.md) z przykładami PowerShell i JSON. Metadane FastAPI mają wersję 1.0.0 zgodną z package.json. Prefiks tras pozostaje /api/v1.
- [Opis fizyki](../docs/fizyka.md) z równaniami, założeniami i ograniczeniami.
- [CONTRIBUTING](../CONTRIBUTING.md), [licencja MIT](../LICENSE) zgodna z deklaracją projektu w package.json oraz [workflow testów](../.github/workflows/tests.yml).

## Jak sprawdzono projekt

Zrzuty pochodzą z przeglądarki Edge. Przykłady API uruchomiono na lokalnym serwerze z osobną bazą SQLite. Porównano listę operacji z OpenAPI, sprawdzono eksport i import. W oddzielnym katalogu wykorzystano npm ci z lokalnym cache, zbudowano WebGL i uruchomiono 12 testów JavaScript oraz 29 testów Pythona. Testy Pythona korzystały z istniejącego środowiska. Zdalny workflow wymaga uruchomienia na GitHubie.

## Propozycja prezentacji na zaliczeniu

1. **PPP** – pokaż moduły gravity.py i integrators.py. Wyjaśnij różnicę między krokiem obliczeń i częstotliwością zapisanych próbek. Porównaj zmianę energii w dwóch metodach.
2. **PAI** – utwórz układ, przelicz orbitę, zapisz ją i wznów. Pokaż żądanie POST /api/v1/physics/simulate w Swagger UI i klatki odpowiedzi JSON.
3. **OiRPOS** – pokaż repozytorium, licencje, instrukcje, źródła scenariuszy, testy i wyniki Actions po publikacji. Wyjaśnij, jak dodać nowy scenariusz.

## Pytania na obronę

**Po co oddzielać API od widoku?** Ta sama symulacja jest dostępna z przeglądarki i skryptów. Zmiana renderera nie wymaga przepisywania obliczeń.

**Dlaczego nie dołączamy środowiska i bazy?** Pakiety instalujemy z list zależności, a SQLite powstaje przy pierwszej operacji na zapisach. Lokalna baza zawiera własne eksperymenty użytkownika.

**Czym różni się repozytorium od wdrożenia?** Repozytorium udostępnia źródła. Działająca aplikacja potrzebuje procesu Python obsługującego HTTP oraz miejsca na dane. Samo opublikowanie plików statycznych nie uruchomi FastAPI.
