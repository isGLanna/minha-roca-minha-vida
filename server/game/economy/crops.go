package economy

import (
	"hash/fnv"
	"math"
)

const DailyUnitProfit = 150

var tierRates = [...]struct{ low, high float64 }{
	1: {-20, 5},
	2: {-10, 15},
	3: {-5, 20},
	4: {50, 100},
}

func BaseProfit(id string, tier int, percentile float64) float64 {
	band := tierRates[tier]
	// Variação estável de até 1,5 ponto percentual por espécie.
	h := fnv.New32a()
	h.Write([]byte(id))
	variation := float64(h.Sum32()%301)/100 - 1.5
	rate := band.low + percentile*(band.high-band.low) + variation
	return DailyUnitProfit * (1 + min(band.high, max(band.low, rate))/100)
}

func GrowthBonus(seconds int) int {
	return 5 * max(0, 4-int(math.Round(math.Log10(float64(seconds)/60))))
}

// A margem incide sobre cada unidade de uma safra madura sem adubo.
// O custo da semente é recuperado uma única vez por canteiro.
func CropReward(base float64, level, seconds, packCost, packSize int) int {
	bonus := 2*(level/10) + GrowthBonus(seconds)
	margin := base * (1 + float64(bonus)/100) * float64(seconds) / 86400
	cost := float64(packCost) / float64(max(1, packSize)*HarvestUnits(false))
	return int(math.Round(margin + cost))
}
