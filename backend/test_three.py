import unittest
from physics.three import track, distance, PERIOD


class ThreeBodyTests(unittest.TestCase):
    def test_return(self):
        x = track("eight", PERIOD)
        self.assertLess(distance(x[0], x[-1]), 1e-5)

    def test_disturbed(self):
        x = track("eight", 12, .3)
        self.assertLess(distance(x, track("eight", 12, .3, 40)).max(), .001)

    def test_sensitivity(self):
        results = []
        for n in (10, 20):
            a = track("triangle", 22, 0, n)
            b = track("triangle", 22, 1e-5, n)
            d = distance(a, b)
            self.assertGreater(d[-1], 10000*d[0])
            results.append(d[-1])
        self.assertLess(abs(results[0]-results[1]), .0001)
