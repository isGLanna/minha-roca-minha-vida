package farm

import (
	"testing"
	"time"
)

func TestSoloEAdubo(t *testing.T) {
	now := time.Now().UTC()
	for _, tc := range []struct {
		crop   string
		reward int
	}{
		{"milho", 2457}, {"feijao", 936}, {"cenoura", 1261},
	} {
		f := New(now)
		f.Coins = 200
		f.XP = levelRewards[3].XPRequired
		apply := func(c Command, at time.Time, code string) {
			t.Helper()
			version := f.Version
			err := f.Apply(c, at)
			if code == "" {
				if err != nil || f.Version != version+1 {
					t.Fatal(tc, c, err)
				}
			} else if err == nil || problemCode(err) != code || version != f.Version {
				t.Fatal(tc, c, code, err)
			}
		}
		rule := crops[tc.crop]
		p := &f.Plots[2]
		plant := Command{Type: "plant", Plot: address(2), Crop: tc.crop}
		fertilize := Command{Type: "fertilize", Plot: address(2)}
		harvest := Command{Type: "harvest", Plot: address(2)}
		till := Command{Type: "till", Col: &p.Col, Row: &p.Row}
		apply(fertilize, now, "no_fertilizer")
		apply(Command{Type: "buy", Item: "adubo"}, now, "")
		apply(fertilize, now, "")
		apply(fertilize, now, "already_fertilized")
		apply(plant, now, "")
		ready := *p.ReadyAt
		apply(fertilize, ready.Add(-time.Nanosecond), "too_late_to_fertilize")
		if f.fertilizerDoses() != 8 {
			t.Fatal(f.Inventory)
		}
		apply(till, ready, "already_tilled")
		if !p.Fertilized || !p.ReadyAt.Equal(ready) || f.Inventory["adubo"] != 0 || f.Coins != 200-rule.cost {
			t.Fatal(tc, p, f.Coins)
		}
		apply(harvest, ready, "")
		wantCoins := 200 - rule.cost + tc.reward
		if f.Coins != wantCoins || f.XP != levelRewards[3].XPRequired+rule.xp || f.GreenCoins != 4 || p.Fertilized || !p.NeedsTilling || p.Crop != nil {
			t.Fatal(tc, p, f)
		}
		left := f.Inventory[tc.crop]
		apply(plant, ready, "needs_tilling")
		apply(fertilize, ready, "needs_tilling")
		if f.Coins != wantCoins || f.Inventory[tc.crop] != left {
			t.Fatal("tentativa de plantio cobrada")
		}
		apply(till, ready, "")
		if p.NeedsTilling || p.Fertilized || len(f.Plots) != 12 || p.ID != 2 {
			t.Fatal("preparo incorreto", p)
		}
		apply(plant, ready, "")
		apply(fertilize, *p.ReadyAt, "too_late_to_fertilize")
		apply(fertilize, *p.RotAt, "too_late_to_fertilize")
	}
	f := New(now)
	f.XP = levelRewards[3].XPRequired
	f.Coins = crops["milho"].cost + shopByID["adubo"].Price
	for _, cmd := range []Command{
		{Type: "buy", Item: "adubo"},
		{Type: "fertilize", Plot: address(2)},
		{Type: "plant", Plot: address(2), Crop: "milho"},
	} {
		if err := f.Apply(cmd, now); err != nil {
			t.Fatal(err)
		}
	}
	if err := f.Apply(Command{Type: "clear", Plot: address(2)}, *f.Plots[2].RotAt); err != nil || f.Plots[2].Fertilized || f.Plots[2].NeedsTilling || f.Plots[2].Crop != nil {
		t.Fatal(f.Plots[2], err)
	}
}

func TestAduboInvalidoPreservaEstoque(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	f.Inventory["adubo"] = 2
	f.Plots[2].NeedsTilling = true
	f.Plots[3].Fertilized = true
	for _, tc := range []struct {
		index int
		code  string
	}{{0, "too_late_to_fertilize"}, {2, "needs_tilling"}, {3, "already_fertilized"}, {-1, "invalid_plot"}} {
		requireRejection(t, &f, Command{Type: "fertilize", Plot: address(tc.index)}, now, tc.code)
	}
	requireRejection(t, &f, Command{Type: "place", Item: "adubo"}, now, "inventory_only")
	if err := f.Apply(Command{Type: "sell", Item: "adubo"}, now); err != nil || f.Coins != 41 || f.Inventory["adubo"] != 1 {
		t.Fatal(err, f)
	}
}

func TestDesfazerCanteiro(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	f.Inventory["adubo"] = 1
	if err := f.Apply(Command{Type: "fertilize", Plot: address(2)}, now); err != nil {
		t.Fatal(err)
	}
	remove := Command{Type: "removePlot", Plot: address(2)}
	if f.Apply(remove, now) != nil || f.Apply(remove, now) == nil || f.Inventory["adubo"] != 1 {
		t.Fatal("o adubo deve retornar uma única vez")
	}
	if f.Apply(Command{Type: "removePlot", Plot: address(0)}, now) == nil || f.Plots[0].Crop == nil {
		t.Fatal("não pode apagar uma safra")
	}
	if p, err := f.plot(address(3)); err != nil || p.Col != 3 {
		t.Fatal("IDs deslocados após remoção")
	}
}
func TestDescartarPlantacaoConfirmada(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	p := f.Plots[0]
	f.Plots[0].Fertilized = true
	cmd := Command{Type: "removePlot", Plot: &p.ID, Crop: "outra"}
	if f.Apply(cmd, now) == nil || f.Inventory["adubo"] != 0 {
		t.Fatal("aceitou cultura diferente")
	}
	coins, xp, version := f.Coins, f.XP, f.Version
	cmd.Crop = *p.Crop
	if err := f.Apply(cmd, now); err != nil {
		t.Fatal(err)
	}
	if f.Coins != coins || f.XP != xp || f.Version != version+1 || len(f.Plots) != 11 || f.fertilizerDoses() != 1 || f.Apply(cmd, now) == nil {
		t.Fatal("descarte inconsistente")
	}
}
