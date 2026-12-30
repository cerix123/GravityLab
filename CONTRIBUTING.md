# Współpraca przy GravityLab

1. Sprawdź istniejące zgłoszenia. Przy błędzie opisz scenariusz, kroki odtworzenia, oczekiwany i faktyczny wynik, przeglądarkę oraz wersję Pythona. Usuń z załączników dane prywatne.
2. Przygotuj fork i osobną gałąź, np. git switch -c feature/orbita. Zainstaluj zależności według [instrukcji](docs/developer.md).
3. Ogranicz zmianę do jednego zagadnienia. Zachowaj SI w API. Przy zmianach obliczeń dołącz test z uzasadnioną tolerancją numeryczną.
4. Uruchom [testy i budowanie](docs/developer.md#testy). Dla interfejsu sprawdź widok na komputerze i telefonie. Zaktualizuj dokumentację.
5. Otwórz pull request z opisem problemu, rozwiązania, testów i ograniczeń. Do zmian wyglądu dołącz zrzuty ekranu. Nie dodawaj lokalnych zapisów, środowisk ani wygenerowanych modułów.

## Nowy scenariusz

Skopiuj [earth-moon.json](backend/scenarios/earth-moon.json) pod nową nazwą w backend/scenarios. Podaj unikalne nazwy od 2 do 50 ciał, kolory #RRGGBB i parametry SI. Użyj dodatniego dt i liczby kroków od 600 do 60 000 podzielnej przez 600. W katalogu scenariuszy obsługiwane są point i merge. Nie łącz przesunięcia offset z merge. Sprawdź [limity API](docs/api.md#fizyka), uruchom testy i zrestartuj serwer, ponieważ katalog jest wczytywany przy starcie.

## Zasady przeglądu

Zgłaszaj uwagi do kodu i wyników, podawaj przykłady oraz szanuj pozostałych uczestników. Przesyłaj tylko materiały, które możesz udostępnić na warunkach [licencji projektu](LICENSE).
