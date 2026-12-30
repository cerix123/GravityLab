# Część 9.2 — Three.js i WebGL

## Uruchomienie

Na nowym komputerze wykonaj npm.cmd ci oraz npm.cmd run build w katalogu projektu. W obecnym folderze pakiet został już zbudowany. Uruchom GravityLab.cmd. Pod mapą zobaczysz nazwę aktywnego trybu. Przejdź do Układu Słonecznego i wybierz Saturn oraz Zbliżenie.

## Zależności

Three.js 0.188.0 zawiera dodatki EffectComposer, RenderPass, UnrealBloomPass i OutputPass. Zewnętrzny pakiet postprocessing 6.39.6 wymaga wersji Three.js poniżej 0.188.0. Nie instalujemy go i nie wyłączamy walidacji zależności npm.

Vite buduje graphics/webgl.js do frontend/generated/webgl.js. Ponów npm.cmd run build po zmianie tego modułu. Wygenerowany pakiet i node_modules są pomijane przez Git. FastAPI nadal obsługuje aplikację na jednym porcie.

## Jak powstaje obraz

frontend/app.js oblicza perspektywiczne położenia środków obiektów. Three.js rysuje w tych miejscach sfery i pierścienie z buforem głębokości. Kamera ortograficzna drugiego etapu zapobiega ponownemu zastosowaniu perspektywy i utrzymuje stały rozmiar znaczników. Shader wylicza oświetlenie na podstawie kierunku do maksymalnie dwóch gwiazd. Powierzchnie pozostają proceduralne.

EffectComposer łączy renderowanie sceny, poświatę jasnych obszarów i konwersję kolorów. Canvas łączy wynik z orbitami, tłem i podpisami. Jeśli brakuje obsługi zmiennoprzecinkowych buforów WebGL, wyłączamy Bloom. Bez WebGL 2 lub zbudowanego modułu pozostaje programowy Canvas.

## Weryfikacja

npm.cmd test uruchamia testy kamery i znaczników. W Edge z programowym WebGL sprawdzono widok układu, zbliżenie Saturna, Bloom i powrót do 2D. Nie jest to pomiar wydajności sprzętowej karty użytkownika.
