package farm

import (
	"encoding/json"
	"math"
	"slices"
	"testing"
	"time"

	"terreno/farm/server/game/economy"
	"terreno/farm/server/game/progression"
	"terreno/farm/shared/catalogs"
)

func TestEconomiaConsistenciaCatalogo(t *testing.T) {
	shop := ShopCatalog()
	if len(shop.Items)+len(shop.YoungItems) != len(shopByID) || len(shop.Items) != 85 || len(shop.YoungItems) != 5 || len(shop.Rewards) != 100 || len(shop.RewardTiers) != 3 {
		t.Fatal(len(shop.Items), len(shop.Rewards), len(shop.RewardTiers))
	}
	for i, reward := range shop.Rewards {
		var sum float64
		for _, chance := range reward.TierChances {
			if chance < 0 || chance > 100 {
				t.Fatal("probabilidade inválida", reward)
			}
			sum += chance
		}
		if reward.Level != i+1 || reward.GreenCoins < 1 || math.Abs(sum-100) > 1e-8 {
			t.Fatal("presente inválido", reward)
		}
	}
	for i, tier := range shop.RewardTiers {
		if tier.Tier != i+1 || len(tier.Items) == 0 {
			t.Fatal("faixa de presentes inválida", tier)
		}
		for _, gift := range tier.Items {
			if gift.Item == "gasolina" || shopByID[gift.Item].ID == "" || gift.Quantity < 1 {
				t.Fatal("presente indisponível", gift)
			}
		}
	}
	var unlocked []string
	for _, item := range shop.Items {
		if item != shopByID[item.ID] || item.Level < 1 || item.Level > 60 || item.SellPrice < 1 || item.SellPrice >= item.costInGold() {
			t.Fatal("preço ou nível incoerente", item)
		}
		if item.Category == "sementes" && item.Level == 1 {
			unlocked = append(unlocked, item.ID)
		}
		if item.Category == "animais" || item.Category == "arvores" {
			switch item.ID {
			case "boi":
				if item.GrowSeconds != 0 || item.Reward != 0 || item.XP != 0 {
					t.Fatal("animal sem coleta com rendimento", item)
				}
				continue
			}
			rule := producers[item.ID]
			if item.GrowSeconds <= 0 || item.GrowSeconds != rule.Seconds || item.Reward != rule.Coins || item.XP != rule.XP {
				t.Fatal("produção não corresponde à loja", item)
			}
		}
	}
	slices.Sort(unlocked)
	if !slices.Equal(unlocked, []string{"cenoura", "mirtilo"}) {
		t.Fatal("sementes do nível inicial", unlocked)
	}
	catalog := CropCatalog(time.Time{})
	if len(catalog.Crops) != len(crops) || len(catalog.Crops) != 40 {
		t.Fatal("culturas ausentes", len(catalog.Crops))
	}
	for _, seed := range catalog.Crops {
		item := shopByID[seed.ID]
		if cycle, ok := extendedCycles[item.ID]; ok {
			if seed.GrowSeconds != cycle*3600 {
				t.Fatal("ciclo alterado", item.ID, seed.GrowSeconds, item.dailyProfit(false))
			}
		}
		if item.Category != "sementes" || item.Tier != seed.Tier || item.Level != seed.Level || item.Price != seed.Cost || item.Currency != seed.Currency ||
			item.GrowSeconds != seed.GrowSeconds || item.Reward != seed.Reward || seed.XP != item.XP || seed.XP != crops[seed.ID].xp {
			t.Fatal("oferta divergente", item, seed)
		}
		switch item.ID {
		case "arroz":
			if item.Tier != 2 || seed.Level != 10 || seed.Cost != economy.SeedPrice(item.ID, 120) || seed.Reward != 261 {
				t.Fatal(seed)
			}
		case "milho":
			if seed.Level != 2 || seed.GrowSeconds != 32*3600 || seed.Cost != economy.SeedPrice(item.ID, 40) || seed.Reward != 189 {
				t.Fatal(seed)
			}
		case "cenoura":
			if seed.GrowSeconds != 16*3600 || seed.Cost != economy.SeedPrice(item.ID, 20) || seed.Reward != 97 {
				t.Fatal(seed)
			}
		case "mirtilo":
			if seed.Level != 1 || seed.GrowSeconds != 20*60 || seed.Cost != economy.SeedPrice(item.ID, 15) || seed.Reward != 4 {
				t.Fatal(seed)
			}
		case "espinafre":
			if seed.Level != 3 || seed.Cost != economy.SeedPrice(item.ID, 70) || seed.Reward != 49 {
				t.Fatal(seed)
			}
		case "abobora-gigante":
			if seed.GrowSeconds != 96*3600 {
				t.Fatal(seed)
			}
		default:
			if seed.GrowSeconds < 300 || seed.GrowSeconds > 168*3600 {
				t.Fatal(seed)
			}
		}
	}
}

func TestProducerPayback(t *testing.T) {
	for _, item := range ShopCatalog().Items {
		if item.Category != "animais" && item.Category != "arvores" || item.ID == "boi" {
			continue
		}
		if item.Reward <= 0 || item.GrowSeconds <= 0 || item.Currency != "coins" {
			t.Fatal(item)
		}
		days := float64(item.Price*item.GrowSeconds) / float64(item.Reward*86400)
		limit := 10.0
		if item.Category == "animais" {
			limit = 16
		}
		if days < 7 || days > limit {
			t.Errorf("%s: %.2f dias", item.ID, days)
		}
	}
}

func TestAnimalProfitMatchesFieldInThreeToFiveWeeks(t *testing.T) {
	field := economy.DailyUnitProfit * economy.HarvestUnits(false)
	for _, home := range []WorldObject{
		{Kind: "curral", Wide: true}, {Kind: "galinheiro"},
		{Kind: "celeiro", Wide: true}, {Kind: "estabulo", Wide: true},
	} {
		area := 1 + len(home.extraCells())
		for _, item := range ShopCatalog().Items {
			if item.Category != "animais" || item.ID == "boi" {
				continue
			}
			if home.Kind == "galinheiro" && item.ID != "galinha" && item.ID != "galinha-branca" {
				continue
			}
			// O curral inicial representa o cenário sem custo de construção.
			investment := home.capacity() * item.Price
			if home.Kind != "curral" {
				investment += shopByID[home.Kind].Price
			}
			day := 1
			for ; day <= 35; day++ {
				cycles := day * 86400 / item.GrowSeconds
				net := cycles*item.Reward*home.capacity() - investment
				if net >= day*field*area {
					break
				}
			}
			if day < 21 || day > 35 {
				t.Errorf("%s em %s alcança o cultivo no dia %d", item.ID, home.Kind, day)
			}
		}
	}
}

func TestFuelPayment(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	f.XP = levelRewards[13].XPRequired
	f.Coins, f.GreenCoins = 349, 1
	c := Command{Type: "buy", Item: "gasolina", Currency: "coins", ExpectedPrice: 350}
	requireRejection(t, &f, c, now, "insufficient_funds")
	f.Coins++
	if err := f.Apply(c, now); err != nil || f.Coins != 0 || f.GreenCoins != 1 || f.Inventory["gasolina"] != 1 {
		t.Fatal(f, err)
	}
	c.ExpectedPrice = 349
	requireRejection(t, &f, c, now, "price_changed")
	c.Item = "adubo"
	requireRejection(t, &f, c, now, "invalid_currency")
}

func referenceCrops(t *testing.T) []ShopItem {
	t.Helper()
	var reference []ShopItem
	if err := json.Unmarshal([]byte(catalogs.ItemsJSON()), &reference); err != nil {
		t.Fatal(err)
	}
	return reference
}

func TestCropXPBalance(t *testing.T) {
	groups := map[int][]progression.Crop{}
	for _, item := range referenceCrops(t) {
		if item.Category != "sementes" {
			continue
		}
		offer := shopByID[item.ID]
		limit := 7
		if item.Price < 100 {
			limit = 5
		}
		priceChange := offer.Price - item.Price
		xpLimit := item.XP * 15 / 100
		if priceChange == 0 || priceChange < -limit || priceChange > limit ||
			offer.XP < max(1, item.XP-xpLimit) || offer.XP > item.XP+xpLimit {
			t.Errorf("%s: preço %d → %d, XP %d → %d", item.ID, item.Price, offer.Price, item.XP, offer.XP)
		}
		cost := float64(item.costInGold()) / float64(max(1, item.PackSize))
		groups[item.Tier] = append(groups[item.Tier], progression.Crop{
			ID: item.ID, Seconds: item.GrowSeconds, Profit: float64(offer.Reward*economy.HarvestUnits(false)) - cost,
		})
	}
	for tier, group := range groups {
		expected := progression.CropXP(tier, group)
		for _, c := range group {
			if xp := shopByID[c.ID].XP; xp != economy.HarvestXP(c.ID, expected[c.ID]) {
				t.Errorf("%s: %d XP, esperado %d", c.ID, xp, economy.HarvestXP(c.ID, expected[c.ID]))
			}
			for _, other := range group {
				if c.Profit < other.Profit && expected[c.ID]*other.Seconds < expected[other.ID]*c.Seconds {
					t.Errorf("%s rende menos ouro e menos XP diário que %s", c.ID, other.ID)
				}
			}
		}
	}
}

func TestBrazilianCropUnlocks(t *testing.T) {
	now := time.Now().UTC()
	for _, tc := range []struct {
		id                              string
		level, price, hours, xp, reward int
	}{
		{"couve", 5, 9, 4, 5, 35},
		{"quiabo", 6, 11, 6, 7, 49},
		{"batata-doce", 7, 13, 24, 22, 168},
		{"mandioca", 8, 15, 40, 33, 289},
		{"maxixe", 12, 16, 12, 20, 92},
		{"chuchu", 14, 18, 20, 25, 148},
		{"jilo", 16, 20, 16, 22, 133},
		{"pimenta-malagueta", 19, 24, 30, 32, 246},
		{"inhame", 26, 30, 72, 101, 538},
		{"taioba", 32, 34, 48, 76, 411},
	} {
		t.Run(tc.id, func(t *testing.T) {
			f := New(now)
			clear(f.Inventory)
			f.Coins = economy.SeedPrice(tc.id, 10*tc.price)
			f.XP = levelRewards[tc.level-1].XPRequired - 1
			plant := Command{Type: "plant", Crop: tc.id, Plot: address(2)}
			requireRejection(t, &f, plant, now, "level_locked")
			f.XP++
			xp := f.XP
			ready := now.Add(time.Duration(tc.hours) * time.Hour)
			if err := f.Apply(plant, now); err != nil || f.Coins != 0 || !f.Plots[2].ReadyAt.Equal(ready) {
				t.Fatal(err, f.Coins, f.Plots[2])
			}
			if err := f.Apply(Command{Type: "harvest", Plot: address(2)}, ready); err != nil || f.Coins != 10*tc.reward || f.XP != xp+economy.HarvestXP(tc.id, tc.xp) {
				t.Fatal(err, f.Coins, f.XP)
			}
		})
	}
}

func TestEconomiaLucroPorCanteiroEm24Horas(t *testing.T) {
	now := time.Now().UTC()
	for _, fertilized := range []bool{false, true} {
		for id, rule := range crops {
			f := New(now)
			f.Inventory = make(map[string]int)
			f.XP = levelRewards[99].XPRequired
			f.Coins = 2000
			f.GreenCoins = 100
			plot := 4
			yield := 10
			if fertilized {
				f.Inventory["adubo"] = 1
				if err := f.Apply(Command{Type: "fertilize", Plot: &plot}, now); err != nil {
					t.Fatal(id, err)
				}
				yield = 13
			}
			gold, green := f.Coins, f.GreenCoins
			if shopByID[id].PackSize > 0 {
				if err := f.Apply(Command{Type: "buy", Item: id}, now); err != nil {
					t.Fatal(id, err)
				}
			}
			if err := f.Apply(Command{Type: "plant", Plot: &plot, Crop: id}, now); err != nil {
				t.Fatal(id, err)
			}
			units := max(1, shopByID[id].PackSize)
			cost := gold - f.Coins + 3*(green-f.GreenCoins)
			if cost <= 0 || cost != shopByID[id].costInGold() {
				t.Fatal(id, "custo incorreto", cost)
			}
			before := f.Coins
			if err := f.Apply(Command{Type: "harvest", Plot: &plot}, now.Add(rule.growsIn)); err != nil {
				t.Fatal(id, err)
			}
			if f.Coins-before != yield*rule.reward {
				t.Fatal(id, f.Coins-before)
			}
			margin := ((f.Coins-before)*units - cost) * 9
			if fertilized {
				margin -= units * 3
			}
			profit := margin * 86400 / (9 * units * shopByID[id].GrowSeconds)
			if profit <= 0 || profit != shopByID[id].dailyProfit(fertilized) {
				t.Fatal(id, profit)
			}
		}
	}
}

// Ciclos alongados por canteiro.

var extendedCycles = map[string]int{
	"milho":     32,
	"espinafre": 8,
	"feijao":    12,
	"amendoim":  20,
	"arroz":     40,
	"morango":   28,
}

func TestFaixasDeCultivo(t *testing.T) {
	limits := map[int]struct {
		minLevel, maxLevel, minMinutes, maxMinutes int
	}{
		1: {1, 9, 20, 2 * 1440},
		2: {10, 20, 720, 3 * 1440},
		3: {25, 45, 2 * 1440, 7 * 1440},
		4: {18, 33, 3 * 1440, 5 * 1440},
	}
	for _, s := range referenceCrops(t) {
		if s.Category != "sementes" {
			continue
		}
		id := s.ID
		rule := crops[id]
		base := economy.BaseProfit(id, s.Tier, cropPercentile(id, s.Tier))
		limit, ok := limits[s.Tier]
		if !ok || s.Level < limit.minLevel || s.Level > limit.maxLevel ||
			s.GrowSeconds < 60*limit.minMinutes || s.GrowSeconds > 60*limit.maxMinutes {
			t.Fatal("faixa incorreta", id, base, s)
		}
		low := [...]float64{0, 120, 135, 142.5, 225}
		high := [...]float64{0, 157.5, 172.5, 180, 300}
		if base < low[s.Tier] || base > high[s.Tier] {
			t.Fatal("base fora do tier", id, base)
		}
		days := float64(s.GrowSeconds) / 86400
		bonus := 2*(s.Level/10) + 5*(4-int(math.Round(math.Log10(days*1440))))
		cost := float64(s.costInGold()) / float64(max(1, s.PackSize)*10)
		net := (float64(rule.reward) - cost) / days
		target := base * (1 + float64(bonus)/100)
		if math.Abs(net-target) > 0.5/days+1e-9 {
			t.Fatal("lucro diário fora da margem de arredondamento", id, net, target)
		}
	}
}

func TestMoedasEFrutas(t *testing.T) {
	now := time.Now().UTC()
	for id, price := range map[string]int{"uva": 150, "lichia": 300, "carambola": 420} {
		f := New(now)
		f.Inventory[id] = 1
		f.XP = levelRewards[shopByID[id].Level-1].XPRequired
		price = economy.SeedPrice(id, price)
		f.GreenCoins, f.Coins = 0, price
		for i := 2; i <= 3; i++ {
			if err := f.Apply(Command{Type: "plant", Crop: id, Plot: address(i)}, now); err != nil || f.Coins != price*(3-i) {
				t.Fatal("usar estoque antes das moedas", id, f.Coins, err)
			}
		}
	}
	for id, want := range map[string]int{"maracuja": 251, "abobora-gigante": 860, "acerola": 1160, "mutante": 930, "pitaya": 1193} {
		if shopByID[id].Reward != want {
			t.Fatal(id, shopByID[id].Reward, want)
		}
	}
}

func TestEconomiaMaturacaoLonga(t *testing.T) {
	now := time.Now().UTC()
	for id, duration := range map[string]time.Duration{"tulipa": 48 * time.Hour, "abobora-gigante": 96 * time.Hour, "mutante": 72 * time.Hour} {
		p := Plot{}
		p.sow(id, now)
		ready := now.Add(duration)
		rot := ready.Add(duration)
		if p.stageAt(ready.Add(-time.Nanosecond)) != "early" || p.stageAt(ready) != "ready" ||
			p.stageAt(rot.Add(-time.Nanosecond)) != "ready" || p.stageAt(rot) != "rotten" {
			t.Fatal(id, p)
		}
	}
}

func TestBuildingPurchases(t *testing.T) {
	now := time.Now().UTC()
	for _, item := range ShopCatalog().Items {
		if item.Category != "construcoes" {
			continue
		}
		t.Run(item.ID, func(t *testing.T) {
			if item.Currency != "coins" || item.Price < 800 || item.Price > 38000 {
				t.Fatal("preço de construção fora da faixa", item)
			}
			f := New(now)
			f.XP = levelRewards[item.Level-1].XPRequired
			cmd := Command{Type: "buy", Item: item.ID}
			f.Coins = item.Price - 1
			requireRejection(t, &f, cmd, now, "insufficient_funds")
			f.Coins = item.Price
			owned := f.Inventory[item.ID]
			if err := f.Apply(cmd, now); err != nil || f.Coins != 0 || f.Inventory[item.ID] != owned+1 {
				t.Fatal("compra com saldo exato", err, f.Coins, f.Inventory[item.ID])
			}
		})
	}
}

func TestInsumosSomenteComNotas(t *testing.T) {
	now := time.Now().UTC()
	for _, id := range []string{"adubo", "gasolina"} {
		f := New(now)
		f.GreenCoins = 0
		f.XP = levelRewards[shopByID[id].Level-1].XPRequired
		cmd := Command{Type: "buy", Item: id}
		requireRejection(t, &f, cmd, now, "insufficient_funds")
		f.GreenCoins, f.Coins = 1, 0
		if err := f.Apply(cmd, now); err != nil || f.GreenCoins != 0 || f.Coins != 0 || f.Inventory[id] != 1 {
			t.Fatal(id, err, f)
		}
	}
}

func TestYoungAnimalsAreNotForSale(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	f.XP = levelRewards[maxLevel-1].XPRequired
	f.Coins = 1000
	for _, item := range ShopCatalog().YoungItems {
		f.Inventory[item.ID] = 1
		for _, action := range []string{"buy", "sell"} {
			if err := f.Apply(Command{Type: action, Item: item.ID}, now); err == nil || f.Inventory[item.ID] != 1 || f.Coins != 1000 {
				t.Fatal(action, item.ID, err)
			}
		}
	}
}

func TestFirstBlueberryAndProducerIncome(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	if ShopCatalog().Items[0].ID != "mirtilo" || CropCatalog(now).Crops[0].ID != "mirtilo" || f.Plots[0].Crop == nil || *f.Plots[0].Crop != "mirtilo" || f.Plots[0].stageAt(now) != "ready" {
		t.Fatal("mirtilo inicial ausente")
	}
	if err := f.Apply(Command{Type: "harvest", Plot: address(0)}, now); err != nil || f.Coins != 80 || f.XP != 1 {
		t.Fatal(err, f.Coins, f.XP)
	}
	// A renda recorrente considera a área ocupada e todos os ciclos, inclusive os de vários dias.
	for _, item := range ShopCatalog().Items {
		if item.Category != "animais" && item.Category != "arvores" || item.GrowSeconds == 0 {
			continue
		}
		capacity := 4
		switch item.ID {
		case "galinha", "galinha-branca":
			capacity = 9
		case "cavalo", "egua", "vaca", "nelore", "holandesa":
			capacity = 3
		}
		daily := item.Reward * capacity * 86400 / item.GrowSeconds
		if item.Category == "animais" {
			if daily < 900 || daily > 2700 {
				t.Errorf("%s solto rende %d por quadrado", item.ID, daily)
			}
			continue
		}
		if daily < 160 || daily > 300 {
			t.Errorf("%s rende %d por quadrado por dia", item.ID, daily)
		}
	}
}
