package economy

import "testing"

func TestGrowthBonus(t *testing.T) {
	for minutes, want := range map[int]int{20: 15, 31: 15, 32: 10, 240: 10, 360: 5, 1440: 5, 4320: 0, 10080: 0} {
		if got := GrowthBonus(minutes * 60); got != want {
			t.Errorf("%d min: %d%%, esperado %d%%", minutes, got, want)
		}
	}
}

func TestDailyUnitProfit(t *testing.T) {
	// Um ciclo de cinco dias separa o bônus do nível do bônus de tempo.
	for level, want := range map[int]int{9: 752, 10: 767, 19: 767, 20: 782, 40: 812} {
		if got := CropReward(DailyUnitProfit, level, 5*86400, 20, 1); got != want {
			t.Errorf("nível %d: %d, esperado %d", level, got, want)
		}
	}
	if CropReward(225, 33, 5*86400, 90, 15) != CropReward(225, 33, 5*86400, 6, 1) {
		t.Fatal("o custo do pacote deve ser dividido entre as sementes")
	}
}
