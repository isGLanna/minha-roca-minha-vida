package platform

import (
	"testing"

	farm "terreno/farm/server/game"
)

func address[T any](v T) *T { return &v }

func objectByID(t *testing.T, f farm.Farm, id string) farm.WorldObject {
	t.Helper()
	for _, o := range f.Objects {
		if o.ID == id {
			return o
		}
	}
	t.Fatalf("objeto ausente: %s", id)
	return farm.WorldObject{}
}

func testShopItem(id string) farm.ShopItem {
	for _, item := range farm.ShopCatalog().Items {
		if item.ID == id {
			return item
		}
	}
	panic("oferta ausente na loja de teste: " + id)
}

func xpRequired(level int) int {
	return farm.ShopCatalog().Rewards[level-1].XPRequired
}

var testInitialBounds = farm.Bounds{MinCol: -2, MaxCol: 5, MinRow: -2, MaxRow: 5}

func checkPrizesIntegration(t *testing.T, f farm.Farm, levels ...int) {
	t.Helper()
	if len(f.LevelPrizes) != len(levels) {
		t.Fatal(f.LevelPrizes, levels)
	}
	earned := map[string]int{}
	for i, p := range f.LevelPrizes {
		if p.Level != levels[i] || p.Tier < 1 || p.Tier > 3 {
			t.Fatal(p, levels[i])
		}
		found := false
		for _, item := range farm.ShopCatalog().RewardTiers[p.Tier-1].Items {
			if item.Item == p.Item && item.Quantity == p.Quantity {
				found = true
				break
			}
		}
		if !found {
			t.Fatal("presente fora da faixa", p)
		}
		earned[p.Item] += p.Quantity
	}
	for id, total := range earned {
		if f.Inventory[id] != total {
			t.Fatal(id, total, f.Inventory)
		}
	}
}
