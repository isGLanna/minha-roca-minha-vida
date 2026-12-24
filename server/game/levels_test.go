package farm

import (
	"slices"
	"testing"
	"time"
)

func TestMarcosDeXP(t *testing.T) {
	if len(levelRewards) != 100 || levelRewards[99].XPRequired != 367559 {
		t.Fatal("trilha incompleta")
	}
	f := New(time.Now())
	xp := 0
	for i, reward := range levelRewards {
		if reward.XPRequired != xp {
			t.Fatal(reward, xp)
		}
		if i > 0 && reward.GreenCoins != i+2 {
			t.Fatal("notas", reward.Level, reward.GreenCoins)
		}
		if i > 0 {
			f.XP = xp - 1
			if f.level() != i {
				t.Fatal("nível antecipado", i, f.level())
			}
		}
		f.XP = xp
		if f.level() != i+1 {
			t.Fatal("nível incorreto", i, f.level())
		}
		extra := (i + 1) / 5
		cost := 2*(25+5*i+i*i/4) + 4*(16*extra+4*(extra/2)*((extra+1)/2))
		xp += cost + (cost*max(0, i-9)+222)/445
	}
	for old := 0; old < 2500; old++ {
		f.XP = migratedXP(old)
		if f.XP != 3*migratedXPV6(old) || f.XP < old {
			t.Fatal("conversão incorreta de XP", old, f.XP, f.level())
		}
	}
}

func TestRecalculoSemPremioDuplicado(t *testing.T) {
	f := New(time.Now())
	f.XP = 698
	f.grant(levelRewards[7])
	notes := f.GreenCoins
	if f.level() != 7 || levelRewards[7].XPRequired != 796 {
		t.Fatal("nível sem XP suficiente", f.level())
	}
	f.AwardXP(98)
	if f.level() != 8 || f.GreenCoins != notes {
		t.Fatal("nível já pago", f)
	}
	checkPrizes(t, f, 1, 8)
	f.AwardXP(levelRewards[8].XPRequired - f.XP)
	if f.GreenCoins != notes+10 {
		t.Fatal("próximo prêmio ausente", f)
	}
	checkPrizes(t, f, 1, 8, 9)
}

func checkPrizes(t *testing.T, f Farm, levels ...int) {
	t.Helper()
	if len(f.LevelPrizes) != len(levels) {
		t.Fatal(f.LevelPrizes, levels)
	}
	earned := map[string]int{}
	for i, p := range f.LevelPrizes {
		if p.Level != levels[i] || p.Tier < 1 || p.Tier > 3 || !slices.Contains(rewardTiers[p.Tier-1].Items, p.tierItem) {
			t.Fatal(p, levels[i])
		}
		earned[p.Item] += p.Quantity
	}
	for id, total := range earned {
		if f.Inventory[id] != total {
			t.Fatal(id, total, f.Inventory)
		}
	}
}

func TestChancesExatas(t *testing.T) {
	for _, tier := range rewardTiers {
		for _, item := range tier.Items {
			offer, ok := shopByID[item.Item]
			if !ok || offer.ID == "gasolina" || offer.Category == "maquinas" || item.Quantity < 1 {
				t.Fatal(item)
			}
		}
	}
	for i, r := range levelRewards {
		if r.Level != i+1 || i > 0 && (r.GreenCoins != 1+r.Level || r.TierChances[2] <= levelRewards[i-1].TierChances[2]) {
			t.Fatal(r)
		}
		var counts [3]int
		for slot := range 1000 {
			p := r.draw(func(n int) int {
				if n == 1000 {
					return slot
				}
				return n - 1
			})
			counts[p.Tier-1]++
			if p.Level != r.Level || p.tierItem != rewardTiers[p.Tier-1].Items[len(rewardTiers[p.Tier-1].Items)-1] {
				t.Fatal(p)
			}
		}
		for k, n := range counts {
			if n <= 0 || float64(n)/10 != r.TierChances[k] {
				t.Fatal(r, counts)
			}
		}
	}
}

func TestPremiosESaltosDeNivel(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	if f.level() != 1 || f.XP != 0 || f.Coins != 40 || f.GreenCoins != 5 || f.Inventory["gasolina"] != 0 {
		t.Fatal(f)
	}
	checkPrizes(t, f, 1)
	f.Inventory["galinha"] = 165
	if err := f.placePurchased(shopByID["galinha"], 165, now); err != nil {
		t.Fatal(err)
	}
	if err := f.Apply(Command{Type: "collect", Object: "item-galinha"}, now.Add(24*time.Hour)); err != nil {
		t.Fatal(err)
	}
	if f.XP != 165 || f.level() != 3 || f.GreenCoins != 12 || objectByID(t, f, "item-galinha").Quantity != 165 {
		t.Fatal(f)
	}
	checkPrizes(t, f, 1, 2, 3)
	f = New(now)
	f.XP = levelRewards[29].XPRequired - 1
	f.AwardXP(levelRewards[30].XPRequired - f.XP)
	if f.level() != 31 || f.GreenCoins != 68 {
		t.Fatal(f)
	}
	checkPrizes(t, f, 1, 30, 31)
	f.XP = 367558
	f.AwardXP(1)
	f.AwardXP(100000)
	if f.level() != 100 || f.XP != 467559 || f.GreenCoins != 169 || f.Inventory["gasolina"] != 0 {
		t.Fatal(f)
	}
	checkPrizes(t, f, 1, 30, 31, 100)
}
