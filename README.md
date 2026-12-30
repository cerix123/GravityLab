# GravityLab

**Interaktywny symulator grawitacji wielu ciał w przeglądarce**

Co stanie się z orbitą Ziemi, jeśli Słońce nagle straci połowę masy? W GravityLab można zatrzymać ruch, zmienić jeden parametr i sprawdzić wynik na mapie 2D, w widoku 3D i na wykresie.

![Układ Słoneczny w GravityLab z inspektorem Ziemi](docs/images/symulator.png)

[Podręcznik użytkownika](docs/uzytkownik.md) · [Instalacja i architektura](docs/developer.md) · [REST API](docs/api.md) · [Model fizyczny](docs/fizyka.md) · [Współpraca](CONTRIBUTING.md)

## Pierwsze uruchomienie

Na Windows zainstaluj Python 3.14 oraz Node.js 22.16 z npm. Pobierz źródła, rozpakuj je i otwórz PowerShell w katalogu zawierającym plik GravityLab.cmd. Pierwsza instalacja wymaga dostępu do rejestrów pakietów lub lokalnej pamięci podręcznej.

~~~powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
npm.cmd ci
npm.cmd run build
.\GravityLab.cmd
~~~

Przy kolejnych uruchomieniach wystarczy dwuklik w **GravityLab.cmd**. Serwer udostępnia [symulator](http://127.0.0.1:8000/) i [Swagger UI](http://127.0.0.1:8000/docs) lokalnie. Zatrzymasz go przez Ctrl+C. [Linux, macOS i rozwiązywanie problemów](docs/developer.md).

## Co można zbadać?

| Pytanie | Gdzie zacząć |
|---|---|
| Jak zmienia się odległość Ziemi od Słońca? | Układ Słoneczny → Ziemia → Analiza danych |
| Co daje niewielka zmiana położenia początkowego? | Scenariusz efektu motyla i dwie trajektorie |
| Jak przebiega zderzenie planet? | Edytor → Kolizje → Połącz ciała |
| Która metoda lepiej zachowuje energię? | Fizyka → Euler lub Velocity Verlet → Zmiana energii |

Aplikacja udostępnia 10 scenariuszy, edytor do 50 ciał, zapisy SQLite, eksport serii do CSV oraz przenoszenie eksperymentów przez JSON w API. Python i NumPy wykonują symulację. FastAPI serwuje dane oraz interfejs napisany w JavaScript z wykorzystaniem Canvas i Three.js.

## Zakres modelu

Symulator edukacyjny stosuje mechanikę Newtona i stały krok czasowy. Scenariusze są uproszczone. Położenia planet nie odpowiadają konkretnej dacie, a wielkość symboli jest umowna. Zapisy są wspólne dla całej instancji serwera. Wersja lokalna nie zawiera kont ani kontroli dostępu.

## Projekt i licencja

Projekt łączy programowanie w Pythonie, projektowanie aplikacji internetowych i rozwój oprogramowania open source. Kod projektu udostępniono na [licencji MIT](LICENSE). [Zależności i ich licencje](docs/developer.md#zależności).

## Opisy etapów

- [Część 1 — pierwszy rok układu Słońce–Ziemia](opisy/czesc_1.md)
- [Część 2 — porównanie metod numerycznych](opisy/czesc_2.md)
- [Część 3 — zderzenie dwóch planet](opisy/czesc_3.md)
- [Część 4 — problem trzech ciał](opisy/czesc_4.md)
- [Część 5 — biblioteka eksperymentów](opisy/czesc_5.md)
- [Część 6 — lokalne REST API](opisy/czesc_6.md)
- [Część 7 — zapisy i eksport JSON](opisy/czesc_7.md)
- [Część 8 — interfejs](opisy/czesc_8.md)
- [Część 9 — kamera 3D](opisy/czesc_9.md)
- [Część 9.2 — Three.js i WebGL](opisy/czesc_9_2.md)
- [Część 9.3 — powierzchnie planet i zakończenie wizualizacji](opisy/czesc_9_3.md)
- [Część 10 - edytor własnych układów i przykładowe eksperymenty](opisy/czesc_10.md)
- [Część 11 - analiza danych i eksport CSV](opisy/czesc_11.md)
- [Część 12 – dokumentacja i przygotowanie publikacji](opisy/czesc_12.md)

