"""SI values per unit."""
from math import isfinite, sqrt
from .constants import AU, DAY, G

UNITS = (
    {"m": 1, "km": 1000, "AU": AU},
    {"kg": 1, "M_earth": 5.9722e24, "M_sun": 1.98847e30},
    {"s": 1, "h": 3600, "day": DAY, "yr": 365.25 * DAY},
    {"m/s": 1, "km/s": 1000},
)


def convert(value, source, target):
    for group in UNITS:
        if source in group and target in group and isfinite(value):
            return value * group[source] / group[target]
    raise ValueError("Invalid value or incompatible units")


def circular_speed(mass, distance, companion=0):
    """Relative speed of a circular two-body orbit, SI."""
    if not all(map(isfinite, (mass, distance, companion))) or min(mass, distance) <= 0 or companion < 0:
        raise ValueError("Invalid mass or separation")
    return sqrt(G * (mass + companion) / distance)


def escape_speed(mass, distance, companion=0):
    return sqrt(2) * circular_speed(mass, distance, companion)
