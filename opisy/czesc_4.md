# Część 4 — problem trzech ciał

Uruchom trzy_ciala.cmd. Po kilku sekundach pojawi się okno Matplotlib. Wybierz scenariusz, kliknij Pauza i przeciągnij suwak. Przycisk Wznów uruchamia pętlę. Zapis three.png pokazuje koniec trzeciego eksperymentu. Jeśli po instalacji widzisz jedynie obraz, do interakcji potrzebny jest backend graficzny Matplotlib, np. QtAgg z PySide6.

## Co obserwować

1. Ósemka. Trzy równe masy podążają tym samym torem z przesunięciem w czasie. Na klatce 600 wracają niemal do początkowych pozycji. Wykres mierzy odległość błękitnej i żółtej gwiazdy.
2. Zaburzona ósemka. Zmieniamy wyłącznie x pierwszej gwiazdy o 0,3 AU. Obserwuj nieregularne zbliżenia. Nie zakładamy okresowości ani chaosu.
3. Efekt motyla. Obręcze pokazują obracający się trójkąt równoboczny. Pełne punkty to drugi przebieg z pierwszą gwiazdą przesuniętą wzdłuż X o 0,00001 AU. Sprawdź ostatnią klatkę. Wykres w skali logarytmicznej pokazuje pierwiastek ze średniej kwadratów odległości między odpowiadającymi sobie gwiazdami. Każdy punkt porównuje pozycje w tej samej chwili.

## Kod i fizyka

backend/physics/three.py definiuje initial (warunki początkowe), track (próbkowanie trajektorii) i distance (rozbieżność RMS). Jednostką długości jest AU, masy — masa Słońca M, czasu T = √(AU³/(GM)). Prędkości mnożymy przez AU/T. Pozwala to użyć istniejącego silnika w SI. Dla trójkąta o promieniu 1 odległość między gwiazdami wynosi √3, a wypadkowe przyspieszenie do środka ma wartość 1/√3. Stąd prędkość kołowa w tych jednostkach wynosi 3⁻¹ᐟ⁴.

backend/three_demo.py rysuje 601 stanów z krokiem 20 obliczeń między obrazami. Długości eksperymentów wynoszą kolejno 6,325914 T, 12 T i 22 T. Powrót suwaka do zera to ponowne odtwarzanie. Obiekty są masami punktowymi. Wielkość znacznika nie określa promienia fizycznego.

[Źródło danych początkowych ósemki — Carles Simó, opis na Wikimedia Commons](https://commons.wikimedia.org/wiki/File:3_bodies_-_eight-shaped_trajectories.gif). Trajektorie i animacje generuje nasz program.

## Weryfikacja

Polecenie w PowerShell

    .\.venv\Scripts\python.exe -m unittest discover -s backend -v

Wszystkie 19 testów przeszło. backend/test_three.py sprawdza powrót ósemki z błędem RMS poniżej 0,00001 AU, zgodność zaburzonej trajektorii dla 12 i 24 tysięcy kroków oraz wzrost rozbieżności trójkątów.

| Liczba kroków dla trójkąta | Początkowa RMS [AU] | Końcowa RMS [AU] |
|---|---:|---:|
| 6000 | 0,00000577 | 0,223057858 |
| 12000 | 0,00000577 | 0,223064614 |

## Pytania na obronie

**Dlaczego początkowa RMS jest mniejsza niż przesunięcie?** Tylko jedna z trzech gwiazd została przesunięta. RMS wynosi więc przesunięcie podzielone przez √3.

**Czy wzrost rozbieżności dowodzi chaosu?** Nie. Widzimy wrażliwość w pobliżu niestabilnego rozwiązania w ograniczonym czasie. Zmniejszenie kroku daje podobny wynik, ale samo to nie klasyfikuje układu jako chaotycznego.

**Ćwiczenie.** W three_demo.py zmień przesunięcie 1e-5 na 1e-6. Porównaj moment przekroczenia 0,01 AU i przywróć ustawienie.
