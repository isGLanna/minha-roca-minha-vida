package farm

import (
	"testing"
	"time"
)

func TestChickenCoop(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	f.XP, f.Coins = 1230, 2*shopByID["galinheiro"].Price
	run := func(c Command) string {
		t.Helper()
		if err := f.Apply(c, now); err != nil {
			t.Fatal(c, err)
		}
		return f.Objects[len(f.Objects)-1].ID
	}
	buy := Command{Type: "buy", Item: "galinheiro"}
	first, second := run(buy), run(buy)
	if first == second || f.Coins != 0 || objectByID(t, f, first).capacity() != 9 {
		t.Fatal(first, second, f.Coins)
	}
	move := func(kind string) Command {
		f.Inventory[kind]++
		id := run(Command{Type: "place", Item: kind})
		return Command{Type: "move", Object: id, ShelterID: first}
	}
	requireRejection(t, &f, move("porco"), now, "invalid_resident")
	hen := move("galinha-branca")
	run(hen)
	for range 8 {
		run(move("galinha"))
	}
	extra := move("galinha")
	requireRejection(t, &f, extra, now, "shelter_full")
	extra.ShelterID = second
	run(extra)
	if err := f.Apply(Command{Type: "collect", Object: hen.Object}, now.Add(120*time.Hour)); err != nil || f.Products["ovo"] != 3 {
		t.Fatal(err, f.Products)
	}
}

func TestShelterProduction(t *testing.T) {
	now := time.Now().UTC()
	for _, kind := range []string{"galinha", "vaca", "galinha-branca", "egua", "carneiro", "porco"} {
		t.Run(kind, func(t *testing.T) {
			f := New(now)
			rule := producers[kind]
			interval := time.Duration(rule.Seconds) * time.Second
			f.Inventory[kind] = 1
			if err := f.Apply(Command{Type: "place", Item: kind}, now); err != nil {
				t.Fatal(err)
			}
			id := "item-" + kind
			house := Command{Type: "move", Object: id, ShelterID: "base-estabulo"}
			if err := f.Apply(house, now); err != nil {
				t.Fatal(err)
			}
			collect := Command{Type: "collect", Object: id}
			requireRejection(t, &f, collect, now.Add(interval-time.Second), "production_wait")
			requireRejection(t, &f, Command{Type: "place", Item: kind}, now, "no_item")
			requireRejection(t, &f, Command{Type: "sell", Item: kind}, now, "occupied_shelter")
			requireRejection(t, &f, Command{Type: "removeObject", Object: house.ShelterID}, now, "occupied_shelter")
			coins := f.Coins
			if err := f.Apply(collect, now.Add(2*interval+time.Minute)); err != nil || f.Coins != coins+2*rule.Coins || f.Products[rule.Product] != 2 || f.XP != 2*rule.XP {
				t.Fatal(err, f.Products, f.Coins, f.XP)
			}
			requireRejection(t, &f, collect, now.Add(3*interval-time.Second), "production_wait")
			if err := f.Apply(collect, now.Add(3*interval)); err != nil {
				t.Fatal(err)
			}
			late := now.Add(10 * interval)
			release := Command{Type: "move", Object: id, Col: address(0), Row: address(0)}
			requireRejection(t, &f, release, late, "blocked_cell")
			release.Col, release.Row = address(4), address(4)
			if err := f.Apply(release, late); err != nil || f.Products[rule.Product] != 6 || f.Coins != coins+6*rule.Coins {
				t.Fatal(err, f.Products, f.Coins)
			}
			requireRejection(t, &f, collect, late, "production_wait")
			if err := f.Apply(house, late.Add(10*interval)); err != nil {
				t.Fatal(err)
			}
			if err := f.Apply(collect, late.Add(10*interval)); err != nil || f.Products[rule.Product] != 7 {
				t.Fatal("produção retroativa", err, f.Products)
			}
		})
	}
}

func TestShelterPreservesBirth(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	f.Inventory["galinha"] = 2
	for range 2 {
		if err := f.Apply(Command{Type: "place", Item: "galinha"}, now); err != nil {
			t.Fatal(err)
		}
	}
	id := "item-galinha"
	due := objectByID(t, f, id).BirthAt
	if due == nil {
		t.Fatal("par sem prazo")
	}
	// A segunda galinha passa à frente da que já tem a cria agendada.
	second := f.Objects[len(f.Objects)-1].ID
	for _, animal := range []string{second, id} {
		if err := f.Apply(Command{Type: "move", Object: animal, ShelterID: "base-curral"}, now); err != nil {
			t.Fatal(err)
		}
	}
	if f.RefreshHerd(due.Add(-1)) || !f.RefreshHerd(*due) || f.Inventory["pintinho"] != 1 || f.RefreshHerd(*due) {
		t.Fatal("a mudança alterou o nascimento")
	}
}

func TestShelterCapacity(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	if f.Objects[0].capacity() != 36 || f.Objects[1].capacity() != 18 || (WorldObject{Kind: "celeiro"}).capacity() != 9 {
		t.Fatal("capacidade por área")
	}
	f.Inventory["celeiro"] = 1
	if err := f.Apply(Command{Type: "place", Item: "celeiro"}, now); err != nil {
		t.Fatal(err)
	}
	f.Inventory["boi"] = 19
	house := Command{Type: "move", ShelterID: "item-celeiro"}
	for i := range 19 {
		if err := f.Apply(Command{Type: "place", Item: "boi"}, now); err != nil {
			t.Fatal(err)
		}
		house.Object = f.Objects[len(f.Objects)-1].ID
		if _, j := f.findResident(house.Object); j >= 0 {
			t.Fatal("identificador duplicado")
		}
		if i == 18 {
			requireRejection(t, &f, house, now, "shelter_full")
			break
		}
		if err := f.Apply(house, now); err != nil {
			t.Fatal(err)
		}
	}
	requireRejection(t, &f, Command{Type: "move", Object: "base-macieira", ShelterID: "base-curral"}, now, "invalid_resident")
	requireRejection(t, &f, Command{Type: "sell", Item: "celeiro"}, now, "occupied_shelter")
	if err := f.Apply(Command{Type: "sell", Item: "boi"}, now); err != nil {
		t.Fatal(err)
	}
	requireRejection(t, &f, Command{Type: "sell", Item: "boi"}, now, "occupied_shelter")
}
