package farm

import (
	"encoding/json"
	"time"

	"terreno/farm/server/game/economy"
	"terreno/farm/shared/catalogs"
)

type ShopItem struct {
	InventoryOnly bool   `json:"inventoryOnly,omitempty"`
	ID            string `json:"id"`
	Name          string `json:"name"`
	Category      string `json:"category"`
	Currency      string `json:"currency"`
	Price         int    `json:"price"`
	CoinPrice     int    `json:"coinPrice,omitempty"`
	PackSize      int    `json:"packSize,omitempty"`
	Description   string `json:"description"`
	Level         int    `json:"level"`
	SellPrice     int    `json:"sellPrice"`
	GrowSeconds   int    `json:"growSeconds"`
	Reward        int    `json:"reward"`
	XP            int    `json:"xp"`
	Tier          int    `json:"tier,omitempty"`
}

// Custo da oferta inteira, incluindo todas as unidades de um pacote.
// A equivalência é apenas contábil. Os saldos não são conversíveis.
func (s ShopItem) costInGold() int {
	if s.Currency == "greenCoins" {
		return 3 * s.Price
	}
	return s.Price
}

func (s *ShopItem) setProduction() {
	if s.Category == "sementes" {
		if s.GrowSeconds <= 0 || s.XP <= 0 || s.Tier < 1 || s.Tier > rareSeedTier || (s.Tier == rareSeedTier) != (s.Currency == "greenCoins") {
			panic("semente sem regra de cultivo compatível: " + s.ID)
		}
		base := economy.BaseProfit(s.ID, s.Tier, cropPercentile(s.ID, s.Tier))
		s.Reward = economy.CropReward(base, s.Level, s.GrowSeconds, s.costInGold(), s.PackSize)
		// O pagamento unitário usa o custo de referência, antes do ajuste de compra.
		s.Price = economy.SeedPrice(s.ID, s.Price)
		s.XP = economy.HarvestXP(s.ID, s.XP)
		crops[s.ID] = cropRule{s.Price, s.Reward, s.XP, time.Duration(s.GrowSeconds) * time.Second}
	} else if rule, ok := producers[s.ID]; ok {
		if s.Category == "arvores" {
			rule.Coins = economy.HarvestWithLevelBonus(rule.Coins, s.Level)
			producers[s.ID] = rule
		}
		s.GrowSeconds = rule.Seconds
		s.Reward = rule.Coins
		s.XP = rule.XP
	}
}

// Estimativa interna para comparar margens por dia. Nunca credita o saldo.
func (s ShopItem) dailyProfit(fertilized bool) int {
	if s.GrowSeconds == 0 {
		return 0
	}
	if s.Category != "sementes" {
		// Árvores e animais são comprados só uma vez.
		return (86400/s.GrowSeconds)*s.Reward - s.costInGold()
	}
	units := max(1, s.PackSize)
	margin := (s.Reward*economy.HarvestUnits(fertilized)*units - s.costInGold()) * economy.DosesPerBag
	if fertilized {
		margin -= units * shopByID["adubo"].costInGold()
	}
	return int(int64(margin) * 86400 / int64(s.GrowSeconds*units*economy.DosesPerBag))
}

var shopItems, youngItems []ShopItem
var shopByID = map[string]ShopItem{}

func init() {
	var all []ShopItem
	if err := json.Unmarshal([]byte(catalogs.ItemsJSON()), &all); err != nil {
		panic(err)
	}
	for i := range all {
		item := &all[i]
		_, duplicate := shopByID[item.ID]
		if item.InventoryOnly {
			if duplicate || item.Category != "animais" || item.ID == "" || item.Price != 0 || item.SellPrice != 0 {
				panic("filhote inválido: " + item.ID)
			}
			youngItems = append(youngItems, *item)
			shopByID[item.ID] = *item
			continue
		}
		if item.PackSize != 0 && (item.PackSize < 2 || item.Category != "sementes" || item.Currency != "greenCoins") {
			panic("pacote inválido: " + item.ID)
		}
		if duplicate || item.ID == "" || item.Level < 1 || item.Level > 60 ||
			item.Price < 1 || item.SellPrice < 1 || item.SellPrice > max(1, (item.costInGold()-1)/max(1, item.PackSize)) ||
			(item.Currency != "coins" && item.Currency != "greenCoins") {
			panic("item de loja inválido: " + item.ID)
		}
		item.setProduction()
		shopItems = append(shopItems, *item)
		shopByID[item.ID] = *item
	}
	for tier, ids := range cropRanks {
		for _, id := range ids {
			if shopByID[id].Tier != tier {
				panic("cultura fora do tier no catálogo: " + id)
			}
		}
	}
}
