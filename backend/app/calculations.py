HOURS_PER_YEAR = 8760
TWH_PER_EJ = 277.7777777778
TWH_PER_AVERAGE_TW_YEAR = HOURS_PER_YEAR


def ej_per_year_to_twh_per_year(value: float) -> float:
    return value * TWH_PER_EJ


def twh_per_year_to_average_tw(value: float) -> float:
    return value / TWH_PER_AVERAGE_TW_YEAR


def ej_per_year_to_average_tw(value: float) -> float:
    return twh_per_year_to_average_tw(ej_per_year_to_twh_per_year(value))


def average_tw_to_twh_per_year(value: float) -> float:
    return value * TWH_PER_AVERAGE_TW_YEAR


def capacity_gw_to_twh_per_year(capacity_gw: float, capacity_factor: float) -> float:
    return capacity_gw * HOURS_PER_YEAR * capacity_factor / 1000
