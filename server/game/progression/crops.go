package progression

import (
	"cmp"
	"hash/fnv"
	"math"
	"slices"
)

type Crop struct {
	ID      string
	Seconds int
	Profit  float64
}

// Cada grupo contém apenas culturas do mesmo tier. O lucro desconta a semente
// de uma colheita madura inteira, sem adubo e sem dividir pelo tempo de cultivo.
func CropXP(tier int, group []Crop) map[string]int {
	const dailyXP = 20
	bonus := [...]float64{1: 1, 2: 1.10, 3: 1.20, 4: 1.20}
	crops := slices.Clone(group)
	slices.SortFunc(crops, func(a, b Crop) int {
		return cmp.Or(cmp.Compare(a.Profit, b.Profit), cmp.Compare(a.Seconds, b.Seconds), cmp.Compare(a.ID, b.ID))
	})
	weights := make([]float64, len(crops))
	for i, c := range crops {
		// Uma mesma margem recebe a mesma posição, mesmo com ciclos diferentes.
		first := i
		for first > 0 && crops[first-1].Profit == c.Profit {
			first--
		}
		rank := float64(first) / float64(max(1, len(crops)-1))
		h := fnv.New32a()
		h.Write([]byte("xp:" + c.ID))
		jitter := float64(int(h.Sum32()%301)-150) / 1000
		weights[i] = (1 + 0.45*(1-rank)) * (1 + jitter)
	}
	// Redistribui os pesos sorteados para que a variação não inverta a compensação.
	slices.Sort(weights)
	slices.Reverse(weights)
	result := make(map[string]int, len(crops))
	for i, c := range crops {
		days := float64(c.Seconds) / 86400
		speed := math.Pow(max(1, 1/days), 0.18)
		score := min(3.6, max(1, weights[i]*speed))
		xp := int(math.Round(dailyXP * bonus[tier] * score * days))
		// Evita que o arredondamento ou um ciclo curto favoreçam o lucro maior.
		if i > 0 {
			prev := crops[i-1]
			xp = min(xp, result[prev.ID]*c.Seconds/prev.Seconds)
		}
		result[c.ID] = max(1, xp)
	}
	return result
}
