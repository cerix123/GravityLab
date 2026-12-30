# Część 1 — pierwszy rok układu Słońce–Ziemia

## Cel

Sprawdzamy, czy z mas, położeń i prędkości początkowych da się odtworzyć orbitę. Program nie przesuwa planety po narysowanym okręgu. Okrąg powstaje z kolejnych obliczeń grawitacji.

## Uruchomienie

W przygotowanym folderze kliknij dwukrotnie run.cmd. Skrypt uruchamia backend/physics.py i otwiera orbit.png. Ponowne uruchomienie zastępuje wykres. Instalację od zera opisuje README.md. Docker nie jest potrzebny.

## Jak działa backend/physics.py

1. Funkcja circular_pair ustawia dwa ciała w odległości 1 AU. Oba krążą wokół wspólnego środka masy. Prędkość względna dla orbity kołowej wynosi √(G·(M + m)/r). Cięższe Słońce porusza się znacznie wolniej.
2. NumPy przechowuje położenia i prędkości w tablicach. Każdy wiersz odpowiada jednemu ciału, a kolumny oznaczają x, y i z. Jednostkami są metry, kilogramy i sekundy.
3. Funkcja acceleration wyznacza wektory między parami ciał. Wkład ciała j w przyspieszenie ciała i to G·mⱼ·Δr/|Δr|³. Wektor Δr ma długość r, więc wartość przyspieszenia maleje jak 1/r². Pomijamy przyciąganie ciała przez samo siebie.
4. Funkcja simulate wykonuje krok Velocity Verlet. Najpierw aktualizuje położenie na podstawie prędkości i przyspieszenia. Potem ponownie liczy grawitację i zmienia prędkość, używając średniej z obu przyspieszeń. Instrukcja yield udostępnia stan początkowy i kolejne wyniki.
5. Funkcja orbit wykonuje 8766 kroków po godzinie, czyli 365,25 dnia. Dla każdej chwili sumuje energię kinetyczną obu ciał oraz energię potencjalną −GMm/r.

## Jak czytać wynik

Po lewej widać pozycję Ziemi względem Słońca w jednostkach astronomicznych. Po prawej widać |E(t) − E(0)| / |E(0)|. To ułamek, nie procent. Mały błąd energii nie gwarantuje prawidłowego okresu obiegu.

## Testy i ograniczenia

W PowerShell w katalogu projektu uruchom

    .\.venv\Scripts\python.exe -m unittest discover -s backend -v

W backend/test_physics.py sprawdzamy przyspieszenia dwóch mas, odrzucenie identycznych położeń oraz stabilność orbity. Dla orbity wymagamy błędu okresu i promienia poniżej 0,5% oraz maksymalnego względnego błędu energii poniżej 0,1%. Pierwszy pomiar błędu energii wyniósł około 6,16 × 10⁻¹⁴.

To model kołowy dwóch mas punktowych. Pomijamy wpływ innych planet i rzeczywistą eliptyczność orbity. Nałożenie się mas powoduje wyjątek. Obsługę zderzeń dodamy później.

## Eksperyment do samodzielnego sprawdzenia

W funkcji orbit zmień parę argumentów 3600, 8766 na 7200, 4383. Czas eksperymentu pozostanie taki sam. Porównaj maksymalny błąd energii, a następnie przywróć ustawienia początkowe.
