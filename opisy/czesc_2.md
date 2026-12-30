# Część 2 — jak algorytm wpływa na orbitę?

## Cel i uruchomienie

Kliknij run.cmd w katalogu GravityLab. Skrypt uruchamia backend/demo.py i otwiera orbit.png. Pomarańczowa linia pokazuje metodę Eulera, błękitna — Velocity Verlet. Kropki na końcach linii oznaczają końcowe położenia Ziemi względem Słońca. Na prawym wykresie każda kolejna potęga dziesięciu oznacza dziesięciokrotną zmianę błędu. Zer nie da się przedstawić na skali logarytmicznej, więc są pomijane.

## Co się zmieniło

Dawny backend/physics.py zastąpił pakiet backend/physics. Wykresy przenieśliśmy do demo.py, dzięki czemu późniejszy serwer API będzie mógł liczyć trajektorie bez otwierania okna graficznego.

| Plik w pakiecie | Zadanie |
|---|---|
| constants.py | G, jednostka astronomiczna i doba w sekundach |
| scenarios.py | Masy i warunki początkowe układu Słońce–Ziemia |
| gravity.py | Wspólne obliczenia przyspieszeń |
| integrators.py | Dwie funkcje wykonujące krok symulacji |
| engine.py | Kontrola danych, wybór funkcji i pętla czasowa |
| analytics.py | Energia, pęd i środek masy dowolnej liczby ciał |
| __init__.py | Publiczne funkcje pakietu i eksperyment orbit |

## Jak działa krok symulacji

W funkcji simulate słownik METHODS przypisuje nazwie algorytmu odpowiednią funkcję. Wybór odbywa się raz przed pętlą. Obie funkcje otrzymują pozycje x, prędkości v, przyspieszenia a, masy m oraz krok czasu h. Zwracają nowy stan z przyspieszeniem gotowym na następny krok.

**Euler jawny** używa prędkości i przyspieszenia z początku kroku.

    x₁ = x₀ + v₀ h
    v₁ = v₀ + a₀ h

Na orbicie kołowej pierwszy krok prowadzi wzdłuż stycznej. Po tym kroku planeta jest już odrobinę za daleko od środka. Po wielu krokach błędy mogą się kumulować.

**Velocity Verlet** uwzględnia zakrzywienie toru już przy zmianie położenia.

    x₁ = x₀ + v₀ h + a₀ h² / 2
    a₁ = przyspieszenie obliczone dla x₁
    v₁ = v₀ + (a₀ + a₁) h / 2

Nowa prędkość zależy od średniego przyspieszenia z początku i końca kroku. Dla gładkiego ruchu przy ustalonym czasie eksperymentu globalny błąd stanu Eulera jest rzędu h, a Verlet rzędu h². Sam błąd energii może maleć inaczej.

## Wyniki

Dla obu metod przyjęliśmy identyczne warunki początkowe, 1461 kroków po 6 godzin i 365,25 dnia ruchu. Dłuższy krok niż w części 1 uwidacznia różnicę między orbitami. Test z krokiem godzinnym pozostał w zestawie.

| Metoda | Maksimum wartości bezwzględnej względnego błędu energii |
|---|---:|
| Euler | 4,8831 × 10⁻² (około 4,88%) |
| Velocity Verlet | 8,5514 × 10⁻¹¹ |

To wyniki dla tej konkretnej orbity kołowej. Nie określają dokładności wszystkich układów. Obliczamy energię kinetyczną każdego ciała i sumujemy potencjał −G·mᵢ·mⱼ/rᵢⱼ po parach i < j. Dzięki temu każdą parę liczymy raz.

## Testy

W katalogu projektu wykonaj w PowerShell

    .\.venv\Scripts\python.exe -m unittest discover -s backend -v

Przeszło osiem testów. Do trzech poprzednich dodaliśmy ruch jednostajny, sprawdzenie kroku Eulera, układ trzech ciał, walidację danych i porównanie metod. W teście trzech ciał początkowy pęd jest zerowy, więc środek masy powinien pozostać w miejscu. W ogólności porusza się on ze stałą prędkością równą sumie pędów podzielonej przez sumę mas.

## Pytania na obronie

**Czy metoda Verlet gwarantuje prawidłowe orbity?** Nie. Przy zbyt dużym kroku można przeoczyć szybkie zmiany przyspieszenia. Trzeba porównywać wyniki dla różnych kroków i sprawdzać okres obiegu.

**Po co zachować Eulera?** Stanowi prosty punkt odniesienia i pokazuje skutki wyboru algorytmu.

**Dlaczego dla 1461 kroków mamy 1462 stany?** Generator zwraca także stan początkowy przed pierwszym krokiem.

## Ćwiczenie

W demo.py ustaw dt = 3 * 3600 i steps = 2922. Uruchom program i porównaj błędy z tabelą. Podwojenie liczby kroków przy dwukrotnym skróceniu kroku zachowuje czas eksperymentu. Po ćwiczeniu przywróć poprzednie wartości.
