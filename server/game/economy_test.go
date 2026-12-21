package farm

import (
	"math"
	"slices"
	"testing"
	"time"
)

func TestEconomiaConsistenciaCatalogo(t *testing.T) {
	shop := ShopCatalog()
	if len(shop.Items)+len(shop.YoungItems) != len(shopByID) || len(shop.Items) != 63 || len(shop.YoungItems) != 5 || len(shop.Rewards) != 100 || len(shop.RewardTiers) != 3 {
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
	var starterProfit int
	for _, item := range shop.Items {
		if item != shopByID[item.ID] || item.Level < 1 || item.Level > 60 || item.SellPrice < 1 || item.SellPrice >= item.costInGold() {
			t.Fatal("preço ou nível incoerente", item)
		}
		if item.Category == "sementes" && item.Level == 1 {
			unlocked = append(unlocked, item.ID)
			// Compare culturas longas entre si. Mirtilo pressupõe 72 colheitas por dia.
			if item.GrowSeconds >= 3600 {
				starterProfit = max(starterProfit, item.dailyProfit(false))
			}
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
	if len(catalog.Crops) != len(crops) || len(catalog.Crops) != 26 {
		t.Fatal("culturas ausentes", len(catalog.Crops))
	}
	for _, seed := range catalog.Crops {
		item := shopByID[seed.ID]
		if cycle, ok := extendedCycles[item.ID]; ok {
			if seed.GrowSeconds != cycle.hours*3600 || item.dailyProfit(false) != cycle.dailyProfit {
				t.Fatal("ciclo ou retorno alterado", item.ID, seed.GrowSeconds, item.dailyProfit(false))
			}
		} else if item.Level > 1 && item.dailyProfit(false) < starterProfit {
			t.Fatal("a progressão da cultura não supera o nível inicial", item.ID)
		}
		if item.Category != "sementes" || item.Tier != seed.Tier || item.Level != seed.Level || item.Price != seed.Cost || item.Currency != seed.Currency ||
			item.GrowSeconds != seed.GrowSeconds || item.Reward != seed.Reward || seed.XP != item.XP || seed.XP != crops[seed.ID].xp {
			t.Fatal("oferta divergente", item, seed)
		}
		switch item.ID {
		case "arroz":
			if item.Tier != 2 || seed.Level != 10 || seed.Reward != 93 {
				t.Fatal(seed)
			}
		case "milho":
			if seed.Level != 2 || seed.GrowSeconds != 32*3600 || seed.Cost != 4 || seed.Reward != 191 {
				t.Fatal(seed)
			}
		case "cenoura":
			if seed.GrowSeconds != 16*3600 || seed.Cost != 2 || seed.Reward != 98 {
				t.Fatal(seed)
			}
		case "mirtilo":
			if seed.Level != 1 || seed.GrowSeconds != 20*60 || seed.Cost != 2 || seed.Reward != 7 {
				t.Fatal(seed)
			}
		case "espinafre":
			if seed.Level != 3 || seed.Cost != 7 || seed.Reward != 24 {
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

func TestEconomiaLucroPorCanteiroEm24Horas(t *testing.T) {
	now := time.Now().UTC()
	for _, fertilized := range []bool{false, true} {
		for id, rule := range crops {
			f := New(now)
			f.Inventory = make(map[string]int)
			f.XP = levelRewards[99].XPRequired
			f.Coins = 200
			f.GreenCoins = 21
			plot := 4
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
			if fertilized {
				before := f.GreenCoins
				if err := f.Apply(Command{Type: "buy", Item: "adubo"}, now); err != nil {
					t.Fatal(id, err)
				}
				if err := f.Apply(Command{Type: "fertilize", Plot: &plot}, now); err != nil {
					t.Fatal(id, err)
				}
				cost += 3 * units * (before - f.GreenCoins)
			}
			before := f.Coins
			if err := f.Apply(Command{Type: "harvest", Plot: &plot}, now.Add(rule.growsIn)); err != nil {
				t.Fatal(id, err)
			}
			margin := (f.Coins-before)*units - cost
			profit := int(float64(margin) * 24 / (rule.growsIn.Hours() * float64(units)))
			if profit <= 0 || profit != shopByID[id].dailyProfit(fertilized) {
				t.Fatal("lucro diário incorreto", id, profit)
			}
			if !fertilized && id == "mutante" && profit <= 300 {
				t.Fatal("semente rara sem vantagem", id, profit)
			}
			minimum := baseDailyProfit / 2
			if cycle, ok := extendedCycles[id]; ok {
				minimum = cycle.dailyProfit
			}
			maximum := 300
			if id == "mirtilo" {
				// A cultura inicial rende cinco moedas a cada vinte minutos.
				minimum, maximum = 360, 360
			}
			if !fertilized && shopByID[id].Tier != rareSeedTier && (profit < minimum || profit > maximum) {
				t.Fatal("lucro fora dos limites da cultura", id, profit)
			}
		}
	}
}

// Ciclos alongados e seus lucros diários por canteiro.

var extendedCycles = map[string]struct{ hours, dailyProfit int }{
	"milho":     {32, 140},
	"espinafre": {8, 51},
	"feijao":    {12, 56},
	"amendoim":  {20, 72},
	"arroz":     {40, 48},
	"morango":   {28, 138},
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
	for id, rule := range crops {
		s := shopByID[id]
		base := plantingEconomy[id]
		limit, ok := limits[s.Tier]
		if !ok || s.Level < limit.minLevel || s.Level > limit.maxLevel ||
			s.GrowSeconds < 60*limit.minMinutes || s.GrowSeconds > 60*limit.maxMinutes {
			t.Fatal("faixa incorreta", id, base, s)
		}
		expected := base + int(math.Round(float64(base*(s.Level/10))/50))
		if rule.reward != expected {
			t.Fatal("bônus incorreto", id, rule.reward, expected)
		}
	}
}

func TestMoedasEFrutas(t *testing.T) {
	now := time.Now().UTC()
	for id, price := range map[string]int{"uva": 15, "lichia": 30, "carambola": 42} {
		f := New(now)
		f.Inventory[id] = 1
		f.XP = levelRewards[shopByID[id].Level-1].XPRequired
		f.GreenCoins, f.Coins = 0, price
		for i := 2; i <= 3; i++ {
			if err := f.Apply(Command{Type: "plant", Crop: id, Plot: address(i)}, now); err != nil || f.Coins != price*(3-i) {
				t.Fatal("usar estoque antes das moedas", id, f.Coins, err)
			}
		}
	}
	for id, want := range map[string]int{"maracuja": 319, "abobora-gigante": 1316, "acerola": 1643, "mutante": 2448, "pitaya": 1357} {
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
		rot := ready.Add(duration / 2)
		if p.stageAt(ready.Add(-time.Nanosecond)) != "growing2" || p.stageAt(ready) != "ready" ||
			p.stageAt(rot.Add(-time.Nanosecond)) != "ready" || p.stageAt(rot) != "rotten" {
			t.Fatal(id, p)
		}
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
	if err := f.Apply(Command{Type: "harvest", Plot: address(0)}, now); err != nil || f.Coins != 47 || f.XP != 4 {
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
		if daily < 160 || daily > 300 {
			t.Errorf("%s rende %d por quadrado por dia", item.ID, daily)
		}
	}
}
