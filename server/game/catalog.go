package farm

import (
	"slices"
	"time"

	"terreno/farm/server/game/terrain"
)

type shopCatalog struct {
	YoungItems   []ShopItem    `json:"youngItems"`
	Items        []ShopItem    `json:"items"`
	RewardTiers  []rewardTier  `json:"rewardTiers"`
	Rewards      []levelReward `json:"rewards"`
	StarterItems []ShopItem    `json:"starterItems"`
}

// ShopCatalog entrega os itens e prêmios exibidos pela loja e pelo caderno.
func ShopCatalog() shopCatalog {
	tiers := slices.Clone(rewardTiers)
	for i := range tiers {
		tiers[i].Items = slices.Clone(tiers[i].Items)
	}
	return shopCatalog{slices.Clone(youngItems), slices.Clone(shopItems), tiers, slices.Clone(levelRewards), slices.Clone(starterItems)}
}

type cropCatalog struct {
	Crops        []seed `json:"crops"`
	RetiredCrops []seed `json:"retiredCrops"`
	World        world  `json:"world"`
}

type world struct {
	Bounds    Bounds        `json:"bounds"`
	MaxHeight int           `json:"maxHeight"`
	MaxWidth  int           `json:"maxWidth"`
	Objects   []WorldObject `json:"objects"`
}

type seed struct {
	ID          string `json:"id"`
	Cost        int    `json:"cost"`
	Tier        int    `json:"tier"`
	PackSize    int    `json:"packSize,omitempty"`
	Reward      int    `json:"reward"`
	XP          int    `json:"xp"`
	GrowSeconds int    `json:"growSeconds"`
	Level       int    `json:"level"`
	Currency    string `json:"currency"`
}

// CropCatalog fornece a sementeira e o terreno de referência.
func CropCatalog(now time.Time) cropCatalog {
	list := make([]seed, 0, len(crops))
	for _, item := range shopItems {
		if item.Category == "sementes" {
			list = append(list, seed{
				ID: item.ID, Tier: item.Tier, Cost: item.Price, Reward: item.Reward, XP: item.XP,
				GrowSeconds: item.GrowSeconds, Level: item.Level,
				Currency: item.Currency, PackSize: item.PackSize,
			})
		}
	}
	return cropCatalog{
		Crops: list,
		RetiredCrops: []seed{{
			ID: "goiaba", Cost: legacyGuava.cost, Reward: legacyGuava.reward, XP: legacyGuava.xp,
			GrowSeconds: int(legacyGuava.growsIn / time.Second), Level: 28, Currency: "coins",
		}},
		World: world{Bounds: initialBounds, MaxHeight: terrain.MaxSize, MaxWidth: terrain.MaxSize, Objects: starterObjects(now)},
	}
}
