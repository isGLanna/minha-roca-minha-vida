package economy

func HarvestWithLevelBonus(base, unlock int) int {
	return base + (base*2*(unlock/10)+50)/100
}

const DosesPerBag = 9

func HarvestUnits(fertilized bool) int {
	if fertilized {
		return 13
	}
	return 10
}
