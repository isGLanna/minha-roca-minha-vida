package farm

import (
	"testing"
	"time"
)

func TestHerdBirth(t *testing.T) {
	for _, family := range []struct{ female, male, young string }{
		{"vaca", "boi", "bezerro"}, {"nelore", "boi", "bezerro"},
		{"holandesa", "boi", "bezerro"}, {"egua", "cavalo", "potro"},
	} {
		t.Run(family.female, func(t *testing.T) {
			now := time.Date(2026, 12, 1, 10, 0, 0, 0, time.UTC)
			f := New(now)
			clear(f.Inventory)
			f.Coins, f.GreenCoins = shopByID[family.female].Price+shopByID[family.male].Price, 100
			f.XP = levelRewards[maxLevel-1].XPRequired
			run := func(c Command, at time.Time) {
				t.Helper()
				if err := f.Apply(c, at); err != nil {
					t.Fatal(c, err)
				}
			}
			id := "item-" + family.female
			run(Command{Type: "buy", Item: family.female}, now)
			if objectByID(t, f, id).BirthAt != nil {
				t.Fatal("sem reprodutor no terreno")
			}
			run(Command{Type: "buy", Item: family.male}, now)
			if f.GreenCoins != 100 || f.Coins != 0 {
				t.Fatal("preço do casal", f.GreenCoins)
			}
			due := objectByID(t, f, id).BirthAt
			if due == nil || due.Sub(now) < 7*24*time.Hour || due.Sub(now) > 14*24*time.Hour {
				t.Fatal(due)
			}
			run(Command{Type: "collect", Object: id}, now.Add(24*time.Hour))
			if !objectByID(t, f, id).BirthAt.Equal(*due) {
				t.Fatal("coleta alterou gestação")
			}
			version := f.Version
			if f.RefreshHerd(due.Add(-1)) || f.Version != version {
				t.Fatal("cria antecipada")
			}
			if err := f.Apply(Command{Type: "sell", Item: "invalido"}, *due); err == nil || f.Inventory[family.young] != 0 || f.Version != version {
				t.Fatal("ação recusada alterou estoque")
			}
			if !f.RefreshHerd(*due) || f.RefreshHerd(*due) || f.Version != version+1 || f.Inventory[family.young] != 1 {
				t.Fatal("entrega duplicada ou perdida")
			}
			if placed, _ := f.placed(family.young); placed != 0 {
				t.Fatal("cria fora do caderno")
			}
			run(Command{Type: "place", Item: family.young}, *due)
			if objectByID(t, f, "item-"+family.young).Production != nil {
				t.Fatal("filhote não deve produzir")
			}
			next := objectByID(t, f, id).BirthAt
			if next == nil || next.Sub(*due) < 7*24*time.Hour {
				t.Fatal("novo prazo", next)
			}
			run(Command{Type: "removeObject", Object: "item-" + family.male}, *due)
			if objectByID(t, f, id).BirthAt != nil {
				t.Fatal("animal guardado continuou reprodução")
			}
			run(Command{Type: "removeObject", Object: "item-" + family.young}, *due)
			run(Command{Type: "place", Item: family.male}, *next)
			adult := family.female
			if adult == "egua" {
				adult = "cavalo"
			}
			if f.Inventory[adult] != 2 || f.Inventory[family.young] != 0 {
				t.Fatal("raça perdida no estoque", f.Inventory)
			}
			last := objectByID(t, f, id).BirthAt
			if last == nil {
				t.Fatal("casal reunido sem prazo")
			}
			run(Command{Type: "sell", Item: family.female}, *last)
			if f.Inventory[family.young] != 1 {
				t.Fatal("venda apagou cria vencida")
			}
		})
	}
}

func TestPairsAndGrowth(t *testing.T) {
	for _, pair := range []struct{ first, second, young string }{
		{"galinha-branca", "galinha", "pintinho"},
		{"galinha", "galinha", "pintinho"},
		{"porco", "porco", "leitao"},
		{"carneiro", "carneiro", "cordeiro"},
	} {
		t.Run(pair.first, func(t *testing.T) {
			now := time.Date(2026, 12, 1, 0, 0, 0, 0, time.UTC)
			f := New(now)
			clear(f.Inventory)
			f.Coins, f.GreenCoins = shopByID[pair.first].Price+shopByID[pair.second].Price, 1000
			f.XP = levelRewards[maxLevel-1].XPRequired
			run := func(c Command, at time.Time) {
				t.Helper()
				if err := f.Apply(c, at); err != nil {
					t.Fatal(c, err)
				}
			}
			run(Command{Type: "buy", Item: pair.first}, now)
			if objectByID(t, f, "item-"+pair.first).BirthAt != nil {
				t.Fatal("cria sem par")
			}
			run(Command{Type: "buy", Item: pair.second}, now)
			due := objectByID(t, f, "item-"+pair.first).BirthAt
			if due == nil || due.Sub(now) < 7*24*time.Hour || due.Sub(now) > 14*24*time.Hour {
				t.Fatal(due)
			}
			if !f.RefreshHerd(*due) || len(f.YoungAnimals) != 1 || f.Inventory[pair.young] != 1 {
				t.Fatal("não nasceu uma única cria", f.YoungAnimals)
			}
			at := f.YoungAnimals[0].GrowAt
			run(Command{Type: "removeObject", Object: "item-" + pair.first}, *due)
			if at.Sub(*due) < 2*24*time.Hour || at.Sub(*due) > 7*24*time.Hour {
				t.Fatal(at)
			}
			id := "item-" + pair.young
			run(Command{Type: "place", Item: pair.young, Col: address(5), Row: address(5)}, *due)
			run(Command{Type: "removeObject", Object: id}, due.Add(time.Hour))
			if f.YoungAnimals[0].Object != "" {
				t.Fatal("cria guardada vinculada ao campo")
			}
			run(Command{Type: "place", Item: pair.young, Col: address(5), Row: address(5)}, due.Add(2*time.Hour))
			if o := objectByID(t, f, id); o.GrowAt == nil || !o.GrowAt.Equal(at) {
				t.Fatal("prazo reiniciado")
			}
			if f.RefreshHerd(at.Add(-1)) || !f.RefreshHerd(at) || f.RefreshHerd(at) {
				t.Fatal("prazo de crescimento")
			}
			if o := objectByID(t, f, id); o.Kind != pair.first || o.GrowAt != nil || o.Production == nil {
				t.Fatal("adulto incorreto", o)
			}
			if len(f.YoungAnimals) != 0 || f.Inventory[pair.young] != 0 {
				t.Fatal("estoque após crescimento")
			}
		})
	}
}

func TestLegacyGrowthAndOfflineBirth(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	clear(f.Inventory)
	f.Inventory["potro"] = 2
	if !f.RefreshHerd(now) || len(f.YoungAnimals) != 2 || f.RefreshHerd(now) {
		t.Fatal("migração de crias")
	}
	if !f.RefreshHerd(now.Add(7*24*time.Hour)) || f.Inventory["cavalo"] != 2 || f.Inventory["potro"] != 0 {
		t.Fatal(f.Inventory)
	}
	f.Inventory["porco"] = 2
	for range 2 {
		if err := f.Apply(Command{Type: "place", Item: "porco"}, now); err != nil {
			t.Fatal(err)
		}
	}
	if !f.RefreshHerd(now.Add(30*24*time.Hour)) || f.Inventory["porco"] != 3 || f.Inventory["leitao"] != 0 {
		t.Fatal("cria não cresceu durante ausência", f.Inventory)
	}
}
