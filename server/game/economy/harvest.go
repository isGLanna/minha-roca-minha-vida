package economy

func HarvestWithLevelBonus(base, unlock int) int {
	return base + (base*2*(unlock/10)+50)/100
}

func FertilizerBonus(value int) int { return (value + 3) / 4 }
