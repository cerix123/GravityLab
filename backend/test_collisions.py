import unittest
from dataclasses import replace
import numpy as np
from impact import experiment, totals
from physics import CelestialBody, simulate_bodies, circular_speed, escape_speed, convert, AU
from physics.collisions import merge

A = CelestialBody("A", 2., 1., (-10, 0, 0), (100, 0, 0))
B = CelestialBody("B", 1., 1., (10, 0, 0), (-100, 0, 0))


class CollisionTests(unittest.TestCase):
    def test_planets(self):
        frames = experiment()
        self.assertEqual(len(frames[-1].bodies), 1)
        m, p = totals(frames[0])
        mass, momentum = totals(frames[-1])
        self.assertEqual(m, mass)
        np.testing.assert_allclose(momentum, p, rtol=1e-12)

    def test_volume_and_center(self):
        result = merge(A, B)
        self.assertAlmostEqual(result.radius**3, 2)
        self.assertAlmostEqual(result.position[0], -10/3)
        self.assertAlmostEqual(result.velocity[0], 100/3)

    def test_crossing(self):
        last = list(simulate_bodies([A, B], 1, 3, "stop"))[-1]
        self.assertAlmostEqual(last.time, .09)
        self.assertEqual(len(last.bodies), 2)
        self.assertAlmostEqual(last.bodies[1].position[0]-last.bodies[0].position[0], 2)

    def test_initial_overlap(self):
        frame = next(simulate_bodies([A, replace(B, position=A.position)], 1, 0))
        self.assertEqual(len(frame.bodies), 1)

    def test_miss(self):
        last = list(simulate_bodies([A, replace(B, position=(10, 3, 0))], 1, 1))[-1]
        self.assertFalse(last.contacts)

    def test_units(self):
        self.assertEqual(convert(1, "AU", "km"), AU/1000)
        self.assertEqual(convert(1, "yr", "h"), 8766)
        with self.assertRaises(ValueError):
            convert(1, "kg", "AU")

    def test_speeds(self):
        m = convert(1, "M_earth", "kg")
        self.assertAlmostEqual(circular_speed(m, 6371000)/1000, 7.91, places=2)
        self.assertAlmostEqual(escape_speed(m, 6371000)/1000, 11.19, places=2)
        with self.assertRaises(ValueError):
            circular_speed(m, 0)

    def test_validation(self):
        for kwargs in (dict(radius=0), dict(mass=-1), dict(position=(0, 0)), dict(kind="gas")):
            with self.assertRaises(ValueError):
                replace(A, **kwargs)
