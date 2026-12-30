import unittest
import numpy as np
from physics.library import catalog, tracks, parse


class LibraryTests(unittest.TestCase):
    def test_examples(self):
        items = catalog()
        self.assertEqual(len(items["solar"]["bodies"]), 9)
        self.assertGreaterEqual(len(items), 10)
        for key, scene in items.items():
            with self.subTest(key=key):
                paths = tracks(scene)
                for p in paths.values():
                    self.assertEqual(p.shape, (601, 3))
                    if key != "collision":
                        self.assertTrue(np.isfinite(p).all())
                if key == "collision":
                    self.assertEqual(sum(np.isfinite(p[-1]).all() for p in paths.values()), 1)
                if key == "butterfly":
                    self.assertEqual(len(paths), 6)

    def test_invalid(self):
        from dataclasses import asdict
        s = catalog()["binary"]
        s["bodies"] = [asdict(b) for b in s["bodies"]]
        for patch in [dict(dt=-1), dict(steps=1), dict(mode="bad"), dict(bodies=[]),
                      dict(bodies=s["bodies"]*2)]:
            with self.assertRaises(ValueError):
                parse(s | patch)

    def test_comet_inclination(self):
        scene = catalog()["comet"]
        velocity = scene["bodies"][1].velocity
        self.assertAlmostEqual(np.degrees(np.arctan2(velocity[2], velocity[1])), 35)
        self.assertGreater(np.ptp(tracks(scene)["Kometa"][:, 2]), 1e10)
