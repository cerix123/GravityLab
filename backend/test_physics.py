import unittest
import numpy as np
from physics import simulate, energy, center_of_mass, momentum, circular_pair
from physics import acceleration, orbit, G, AU, DAY, MASSES


class PhysicsTests(unittest.TestCase):
    def test_force(self):
        a = acceleration(np.array([[0.,0,0],[2.,0,0]]), np.array([3.,5.]))
        np.testing.assert_allclose(a[:,0], G*np.array([5.,-3.])/4, atol=0)

    def test_overlap(self):
        with self.assertRaises(ValueError):
            acceleration(np.zeros((2,3)), np.ones(2))

    def test_orbit(self):
        p, error = orbit()
        self.assertLess(error.max(), .001)
        self.assertLess(abs(np.linalg.norm(p, axis=1)-1).max(), .005)
        angle = np.unwrap(np.arctan2(p[:,1], p[:,0]))[-1]
        measured = 365.25 * DAY * 2*np.pi / angle
        expected = 2*np.pi*np.sqrt(AU**3/(G*MASSES.sum()))
        self.assertLess(abs(measured/expected-1), .005)


class EngineTests(unittest.TestCase):
    def test_free_motion(self):
        for method in ("euler", "velocity_verlet"):
            states = list(simulate([[0, 0, 0]], [[1, 2, 3]], [1], 2, 3, method))
            self.assertEqual(len(states), 4)
            np.testing.assert_allclose(states[-1][0], [[6, 12, 18]])

    def test_explicit_euler(self):
        x, v = circular_pair()
        result = list(simulate(x, v, MASSES, 3600, 1, "euler"))
        np.testing.assert_array_equal(result[-1][0], x + v * 3600)
        np.testing.assert_array_equal(result[-1][1], v + acceleration(x, MASSES) * 3600)

    def test_three_bodies(self):
        m = np.array([1., 2., 3.]) / G
        x = np.array([[0., 0, 0], [3., 0, 0], [0., 0, 4]])
        v = np.array([[0., 1, 0], [0., 1, 0], [0., -1, 0]])
        expected = (3 - 2/3 - 3/4 - 6/5) / G
        self.assertAlmostEqual(energy(x, v, m) / expected, 1)
        for method in ("euler", "velocity_verlet"):
            final_x, final_v = list(simulate(x, v, m, .01, 100, method))[-1]
            np.testing.assert_allclose(center_of_mass(final_x, m), [1, 0, 2], atol=1e-12)
            np.testing.assert_allclose(momentum(final_v, m)/m.sum(), 0, atol=1e-12)

    def test_invalid_inputs(self):
        x, v = circular_pair()
        for args in [(x, v, -MASSES, 1, 1), (x, v, MASSES, 0, 1),
                     (x, v, MASSES, 1, -1), (x, v, MASSES, 1, 1, "unknown"),
                     (x[:1], v, MASSES, 1, 1), (x, v, MASSES, np.nan, 1)]:
            with self.assertRaises(ValueError):
                next(simulate(*args))

    def test_comparison(self):
        _, euler = orbit("euler", 21600, 1461)
        _, verlet = orbit("velocity_verlet", 21600, 1461)
        self.assertLess(verlet.max(), euler.max())
        self.assertLess(verlet.max(), .001)

