# Model fizyczny

[Start](../README.md) · [Przykłady](uzytkownik.md)

## Ruch wielu ciał

Stan każdego obiektu opisują masa, położenie i prędkość w trzech wymiarach. Układ równań różniczkowych pierwszego rzędu ma postać

$$
\frac{d\mathbf r_i}{dt}=\mathbf v_i,\qquad
\frac{d\mathbf v_i}{dt}=G\sum_{j\ne i}m_j
\frac{\mathbf r_j-\mathbf r_i}{\|\mathbf r_j-\mathbf r_i\|^3}.
$$

Wektor w liczniku wyznacza kierunek przyciągania. Jego długość redukuje potęgę odległości do odwrotności kwadratu. [Moduł grawitacji](../backend/physics/gravity.py) wykorzystuje NumPy. Koszt jednego kroku rośnie jak $O(N^2)$.

## Całkowanie numeryczne

Dla kroku $h$ jawny Euler używa wyłącznie stanu na początku kroku. Położenie rośnie o $h\mathbf v$, a prędkość o $h\mathbf a$. Błąd globalny na ustalonym przedziale czasu dla gładkiego rozwiązania jest rzędu $O(h)$.

Velocity Verlet najpierw aktualizuje położenie, następnie przelicza przyspieszenie i aktualizuje prędkość.

$$
\mathbf r_{n+1}=\mathbf r_n+h\mathbf v_n+\tfrac12 h^2\mathbf a_n
$$
$$
\mathbf v_{n+1}=\mathbf v_n+\tfrac12 h(\mathbf a_n+\mathbf a_{n+1})
$$

Metoda jest drugiego rzędu. Przy bliskim przelocie zmniejsz krok i powtórz eksperyment dla tego samego czasu końcowego. Porównaj energię, odległość i okres. Mała zmiana energii nie gwarantuje prawidłowej fazy orbity.

## Energia i kontakt

$$
E=\sum_i \frac{m_i\|\mathbf v_i\|^2}{2}-G\sum_{i<j}\frac{m_i m_j}{\|\mathbf r_i-\mathbf r_j\|}
$$

Każdą parę liczymy raz. Wykres zmiany energii pokazuje $100(E(t)-E_0)/|E_0|$ względem pierwszej próbki bieżącego przebiegu. Dla $E_0=0$ wartość procentowa jest nieokreślona.

Po połączeniu dwóch ciał masa jest sumą mas, a prędkość wynika z zachowania pędu. Promień to pierwiastek sześcienny z sumy sześcianów promieni, co odpowiada dodaniu objętości kul. Zderzenie jest niesprężyste. Zmiana energii mechanicznej przy kontakcie nie mierzy wyłącznie błędu całkowania.

## Kalkulatory

Dla dwóch ciał w odległości $r$ prędkość względna orbity kołowej wynosi $\sqrt{G(M+m)/r}$, a prędkość ucieczki jest $\sqrt{2}$ razy większa. Edytor dodaje odpowiedni wektor styczny do prędkości ciała odniesienia. Dodatkowe masy mogą zmienić tor.

## Granice zastosowania

Model pomija relatywistykę, opór atmosfery, deformacje pływowe i rozpad planet. Symbole ekranowe nie służą do wykrywania kontaktu. Przy odczycie minimum uwzględnij odstępy między próbkami. Dokładniejsze próbkowanie zwiększa liczbę dostępnych pomiarów, a dokładność całkowania zależy od kroku.
