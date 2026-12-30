# Podręcznik użytkownika

[Start](../README.md) · [Fizyka](fizyka.md) · [API](api.md)

## Pierwsze trzy minuty

1. Po [instalacji](developer.md) uruchom GravityLab.cmd. Gdy pojawi się Układ Słoneczny, naciśnij przycisk odtwarzania pod mapą. Kolejne naciśnięcie zatrzyma czas.
2. Zmień tempo odtwarzania lub przeciągnij suwak. Przycisk następnej klatki przesuwa o jedną zapisaną próbkę, która może obejmować kilka kroków obliczeń.
3. Kliknij obiekt na mapie albo wybierz go z listy w inspektorze. Odczytaj masę, promień, wysokość Z i prędkość. Odległość od początku współrzędnych może różnić się od odległości od gwiazdy.
4. Przełącz widok 2D/3D. W 3D przeciągaj mapę, aby obracać kamerę. Użyj kółka myszy lub przycisków powiększenia. Wybierz śledzenie obiektu albo zbliżenie. Przycisk dopasowania przywraca widok całości.
5. W Układzie Słonecznym przełącz skalę schematyczną na liniową, gdy chcesz porównać odległości. W skali schematycznej planety wewnętrzne są rozsunięte.

## Własny układ

![Edytor parametrów ciał](images/edytor.png)

Wybierz **Nowy układ** i kliknij **+ Dodaj** dwukrotnie. Powstaną gwiazda i planeta. Dla planety wybierz gwiazdę jako ciało centralne i kliknij **Orbita kołowa**. Przy domyślnych wartościach oczekuj około 29,8 km/s. Kliknij **Przelicz układ** i rozpocznij odtwarzanie.

- Typ obiektu podpowiada masę, promień i kolor. Dostępne są gwiazda, planeta, księżyc, planetoida, kometa i obiekt własny. Typ ustaw przed ręczną korektą parametrów.
- Używaj różnych nazw i pozycji. Masa jest w kg, promień i położenie w km, a prędkość w km/s. Dla ruchu poza płaszczyzną XY zmień Z lub VZ.
- Przycisk **Prędkość ucieczki** zastępuje składowe prędkości. Oba kalkulatory uwzględniają ruch wybranego ciała centralnego i pomijają wpływ pozostałych ciał na wartość początkową.
- **Masy punktowe** ignorują rozmiary. **Połącz ciała** zastępuje parę jednym obiektem. **Zatrzymaj przy kontakcie** kończy obliczenia w chwili kontaktu. Tryby kontaktowe wymagają Velocity Verlet. Po zmianie sprawdź czas eksperymentu, bo limit kroków może się zmniejszyć.

## Eksperyment z masą Słońca

W **Scenariuszach** otwórz Układ Słoneczny. Wstrzymaj odtwarzanie i zapisz wersję wyjściową. Wybierz **Edytuj układ → Słońce → Zmniejsz masę o 50% → Przelicz układ**. Nie przeliczaj prędkości planet. Porównaj zmianę odległości Ziemia–Słońce z przebiegiem wyjściowym.

Edycja kopiuje bieżącą klatkę i zaczyna nowy czas od zera. **Anuluj** porzuca szkic. Przycisk **Fizyka** przelicza przebieg od warunków początkowych. Zmiana kroku przy tej samej liczbie kroków zmienia również długość eksperymentu.

## Wykresy i pliki

![Odległość między Ziemią i Słońcem w czasie](images/analiza.png)

Otwórz **Analiza danych** w inspektorze. Wybierz odległość pary ciał, prędkość jednego ciała, energię całkowitą lub jej zmianę procentową. Kliknij wykres albo przesuń suwak i wybierz **Pokaż w symulatorze**. Osie dopasowują się do zakresu próbek. Przerwa po zderzeniu oznacza brak dalszych pomiarów danego obiektu.

**Pobierz CSV** zapisuje czas w sekundach i wybraną wielkość. W arkuszu wybierz przecinek jako separator kolumn i kropkę jako znak dziesiętny. CSV służy analizie.

**Zapisz** tworzy zapis na serwerze. W **Moich zapisach** możesz go wyszukać, wznowić, skopiować lub usunąć. Przed usunięciem ważnego wyniku wyeksportuj [archiwum JSON przez API](api.md#archiwum-json). Przeniesienie samej przeglądarki na inny komputer nie przenosi lokalnej bazy.
