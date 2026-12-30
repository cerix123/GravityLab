# Część 9 — kamera i wizualizacja przestrzenna

## Sterowanie

Uruchom GravityLab.cmd. Domyślny widok 3D pokazuje położenia z silnika Pythona w perspektywie. Przełącznik nad mapą zmienia widok bez cofania czasu. Tryb 2D zachowuje dotychczasowy spłaszczony widok XY i pomija Z.

- Przeciągnij myszą albo palcem. W 3D obracasz kamerę, w 2D przesuwasz mapę. Klawisze strzałek działają po zaznaczeniu mapy.
- Kółko myszy oraz + i − zmieniają powiększenie. Dopasowanie przywraca domyślną kamerę i wyłącza śledzenie.
- Wybierz obiekt na mapie lub w inspektorze. Kliknij Śledź obiekt. Podczas ruchu i obracania wybrane ciało pozostaje w środku widoku. Pozostałe mogą wyjść poza kadr.
- Na szerszych ekranach kompas pokazuje kierunki osi świata. W Układzie Słonecznym nadal można zmienić skalę schematyczną na liniową.

## Jak działa kamera

frontend/camera.js buduje trzy prostopadłe kierunki z azymutu i kąta wzniesienia. Po odjęciu celu kamery iloczyny skalarne dają współrzędne w jej układzie. Dla unormowanych odległości mnożymy współrzędne ekranowe przez 4/(4−z). Dodatnie z oznacza punkt bliżej obserwatora. Oś głębokości kamery zmienia się przy obrocie. Nie jest to stała oś Z symulacji.

frontend/app.js używa tej samej projekcji do torów, znaczników i obręczy porównawczych. Ciała są rysowane od dalszych do bliższych. Sterowanie kamerą nie zmienia danych wysyłanych do API. Ustawienia widoku są lokalne i nie są zapisywane w SQLite.

## Wygląd i ograniczenia

Three.js nie było dostępne przez npm. Obliczenia wykonuje JavaScript, a obraz powstaje na Canvas 2D. Dla każdego widocznego punktu tarczy sfery wyznaczamy trzecią składową normalnej jako √(1−u²−v²), obracamy normalną do układu świata i liczymy oświetlenie kierunkowe od gwiazd. Bez gwiazdy stosujemy światło pomocnicze. Kolory powierzchni są ilustracyjne. Rozmiary znaczników są umowne i stałe przy danym powiększeniu oraz szerokości ekranu. Tory w skali schematycznej są prowadnicami. Nie modelujemy zaćmień ani cieni rzucanych na inne ciała.

## Eksperyment

W scenariuszu Kometa początkowe położenie leży na osi X. Prędkość o wartości v zmieniono z (0,v,0) na (0,v cos 35°,v sin 35°). Zachowuje to wartość prędkości i prostopadłość do promienia. Nachylenie 35° jest parametrem przykładu. Stare zapisy zachowują poprzednie warunki. Ustaw suwak poza peryhelium i porównaj oba widoki.

## Weryfikacja

W PowerShell w katalogu projektu

    .\.venv\Scripts\python.exe -m unittest discover -s backend
    node --test tests/camera.test.mjs

Testy obejmują zmianę wysokości komety, dostępność modułu kamery przez HTTP, wpływ Z na projekcję, centrowanie śledzonego obiektu i perspektywę po resecie.

**Dlaczego orbita może wyglądać jak odcinek?** Przy ustawieniu kamery w płaszczyźnie orbity wiele punktów rzutuje się na jedną linię. Obrót ujawnia kształt orbity.

**Czy perspektywa zmienia energię?** Nie. Wpływa wyłącznie na położenia na ekranie. Wartości w inspektorze pochodzą z silnika.

## Część 9.1 — stabilne rozmiary i obserwacja z bliska

Poprzedni kod zmieniał promień symbolu w zależności od głębokości i odległości do najbliższego znacznika na ekranie. Usunięto oba mnożniki. Położenie pozostaje perspektywiczne. Obiekty mogą się wzajemnie zasłaniać. Wybierz wtedy ciało z listy albo obróć kamerę. Wartość promienia w inspektorze jest fizyczna.

- Wybierz Saturn, Zbliżenie i Autoobrót. Pierścienie są podzielone na dwie połowy rysowane przed i za sferą. Zbliżenie celowo powiększa wybrany obiekt i izoluje go od nakładających się symboli. Przeciągnięcie zatrzymuje automatyczny ruch kamery.
- Śledź obiekt utrzymuje cel pośrodku. Autoobrót działa także podczas pauzy. Dopasowanie przywraca widok całego układu.
- W scenariuszu komety przerywana krzywa jest rzutem toru na XY. Przerywany odcinek wskazuje odchylenie od płaszczyzny. Odczyt Z dotyczy obiektu wybranego w inspektorze.
- Wygasający ślad pokazuje poprzednie położenia. Interpolacja wygładza ruch między próbkami. Stan zapisu pochodzi z ostatniej osiągniętej próbki fizyki. Przy łączeniu ciał nie interpolujemy pomiędzy różnymi zestawami obiektów.

frontend/depth.js odpowiada za rozmiary, interpolację, ślady, pierścienie i wysokość. Obliczenia grawitacyjne pozostają bez zmian. Testy obejmują 29 przypadków Pythona i 5 JavaScript. W Edge sprawdzono 601 klatek Układu Słonecznego przy stałym powiększeniu oraz znaczniki i podpisy w 10 scenariuszach na dwóch szerokościach.
