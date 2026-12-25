package farm

import (
	"encoding/json"
	"testing"
	"time"
)

func requireRejection(t *testing.T, f *Farm, c Command, at time.Time, code string) {
	t.Helper()
	before, err := json.Marshal(f)
	if err != nil {
		t.Fatal(err)
	}
	err = f.Apply(c, at)
	if err == nil || problemCode(err) != code {
		t.Fatal(c, code, err)
	}
	after, err := json.Marshal(f)
	if err != nil || string(before) != string(after) {
		t.Fatal("ação recusada alterou fazenda", c, err)
	}
}

func TestPassadaMista(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	f.Coins = shopByID["arador"].Price + shopByID["colheitadeira"].Price + 140
	combine := Command{Type: "machine", Item: "colheitadeira", Col: address(1), Row: address(1)}
	plow := combine
	plow.Item = "arador"
	requireRejection(t, &f, combine, now, "missing_machine")
	requireRejection(t, &f, Command{Type: "buy", Item: "arador"}, now, "level_locked")
	f.XP = levelRewards[44].XPRequired
	apply := func(c Command) {
		t.Helper()
		if err := f.Apply(c, now); err != nil {
			t.Fatal(c, err)
		}
	}
	for _, id := range []string{"arador", "colheitadeira"} {
		c := Command{Type: "buy", Item: id}
		apply(c)
		requireRejection(t, &f, c, now, "already_owned")
	}
	if f.Coins != 140 || len(f.Objects) != 5 {
		t.Fatal(f)
	}
	apply(Command{Type: "buy", Item: "adubo"})
	apply(Command{Type: "fertilize", Plot: address(6)})
	f.Plots[2].sow("kiwi", now.Add(-2*crops["kiwi"].growsIn))
	f.Plots[3].sow("milho", now.Add(-crops["milho"].growsIn))
	f.Plots[4].sow("milho", now)
	f.Plots[5].NeedsTilling = true
	f.Plots[6].sow("milho", now.Add(-crops["milho"].growsIn))
	f.Plots[8].sow("milho", now.Add(-crops["milho"].growsIn))
	requireRejection(t, &f, combine, now, "no_fuel")
	apply(Command{Type: "buy", Item: "gasolina"})
	before := f.XP
	apply(combine)
	if f.Coins != 5497 || f.GreenCoins != 3 || f.XP != before+74 || f.Inventory["gasolina"] != 0 || f.Inventory[combine.Item] != 1 {
		t.Fatal(f)
	}
	requireRejection(t, &f, plow, now, "no_fuel")
	apply(Command{Type: "buy", Item: "gasolina"})
	requireRejection(t, &f, combine, now, "no_targets")
	bad := plow
	bad.Col = address(f.Bounds.MaxCol + 1)
	requireRejection(t, &f, bad, now, "outside_bounds")
	bad.Item = "milho"
	requireRejection(t, &f, bad, now, "invalid_machine")
	apply(plow)
	if f.Coins != 5497 || f.GreenCoins != 2 || f.Inventory["gasolina"] != 0 || f.Plots[6].Fertilized || f.Plots[2].stageAt(now) != "rotten" || f.Plots[3].stageAt(now) != "ready" || f.Plots[4].stageAt(now) != "seed" || len(f.Plots) != 12 {
		t.Fatal(f)
	}
	for _, i := range []int{0, 1, 5, 6, 8} {
		if f.Plots[i].NeedsTilling || f.Plots[i].Crop != nil {
			t.Fatal(i)
		}
	}
}

func TestPassadaQuatroANoveCanteiros(t *testing.T) {
	now := time.Now().UTC()
	for _, id := range []string{"arador", "colheitadeira"} {
		cmd := Command{Type: "machine", Item: id, Col: address(1), Row: address(1)}
		for n := 0; n <= 9; n++ {
			f := New(now)
			f.XP = levelRewards[44].XPRequired
			f.Inventory = map[string]int{id: 1, "gasolina": 2}
			for i, index := range []int{0, 1, 2, 4, 5, 6, 8, 9, 10} {
				p := &f.Plots[index]
				p.clear()
				if i >= n {
					continue
				}
				if id == "arador" {
					p.NeedsTilling = true
				} else {
					p.sow("milho", now.Add(-crops["milho"].growsIn))
				}
			}
			if n < 4 {
				requireRejection(t, &f, cmd, now, "no_targets")
				continue
			}
			if err := f.Apply(cmd, now); err != nil || f.Inventory["gasolina"] != 1 || f.Inventory[id] != 1 {
				t.Fatal(id, n, err, f.Inventory)
			}
			var depleted int
			for _, p := range f.Plots {
				if p.Crop != nil {
					t.Fatal("safra madura ignorada", id, n, p.ID)
				}
				if p.NeedsTilling {
					depleted++
				}
			}
			if (id == "arador" && depleted != 0) || (id == "colheitadeira" && depleted != n) {
				t.Fatal(id, n, depleted)
			}
		}
	}
}

func TestPacotesSemRecargaAutomatica(t *testing.T) {
	now := time.Now().UTC()
	id := "pitaya"
	f := New(now)
	f.Inventory = make(map[string]int)
	f.XP = levelRewards[59].XPRequired
	c := Command{Type: "buy", Item: id}
	f.GreenCoins = 1
	requireRejection(t, &f, c, now, "insufficient_funds")
	f.GreenCoins = 100
	if err := f.Apply(c, now); err != nil {
		t.Fatal(err)
	}
	remaining := 100 - shopByID[id].Price
	if f.Inventory[id] != 15 || f.GreenCoins != remaining || remaining < 65 || remaining > 75 {
		t.Fatal(f)
	}
	if err := f.Apply(Command{Type: "sell", Item: id}, now); err != nil || f.Coins != 41 {
		t.Fatal(err, f)
	}
	for range 14 {
		if err := f.consumeSeed(id, false); err != nil {
			t.Fatal(err)
		}
	}
	if f.Inventory[id] != 0 || f.GreenCoins != remaining {
		t.Fatal(f)
	}
	requireRejection(t, &f, Command{Type: "plant", Plot: address(6), Crop: id}, now, "no_seed")
}

func TestFertilizadoresPorCapacidade(t *testing.T) {
	now := time.Now().UTC()
	for item, capacity := range map[string]int{"fertilizador-4": 4, "fertilizador": 9} {
		f := New(now)
		f.XP = levelRewards[44].XPRequired
		for i := range f.Plots {
			f.Plots[i].clear()
		}
		f.Inventory[item] = 1
		f.Inventory["gasolina"] = 1
		f.Inventory["adubo-dose"] = capacity - 1
		c := Command{Type: "machine", Item: item, Col: address(1), Row: address(1)}
		requireRejection(t, &f, c, now, "no_fertilizer")
		f.changeDoses(1)
		if err := f.Apply(c, now); err != nil {
			t.Fatal(err)
		}
		count := 0
		for _, p := range f.Plots {
			if p.Fertilized {
				count++
			}
		}
		if count != capacity || f.Inventory["gasolina"] != 0 || f.fertilizerDoses() != 0 {
			t.Fatal(item, count, f.Inventory)
		}
	}
}

func TestMachineSkipsPlantedSoil(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	f.XP = levelRewards[44].XPRequired
	for i := range f.Plots {
		f.Plots[i].clear()
	}
	f.Plots[0].sow("cenoura", now)
	f.Inventory["fertilizador"] = 1
	f.Inventory["gasolina"] = 1
	f.Inventory["adubo"] = 1
	if err := f.Apply(Command{Type: "machine", Item: "fertilizador", Col: address(1), Row: address(1)}, now); err != nil {
		t.Fatal(err)
	}
	if f.Plots[0].Fertilized || f.fertilizerDoses() != 1 {
		t.Fatal(f.Plots[0], f.Inventory)
	}
	if err := f.Apply(Command{Type: "fertilize", Plot: address(3)}, now); err != nil || f.fertilizerDoses() != 0 {
		t.Fatal(err, f.Inventory)
	}
	requireRejection(t, &f, Command{Type: "fertilize", Plot: address(7)}, now, "no_fertilizer")
}

func TestLargeMachineCycle(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	f.XP = levelRewards[59].XPRequired
	f.Plots = make([]Plot, 16)
	for i := range f.Plots {
		f.Plots[i] = Plot{ID: i, Col: i % 4, Row: i / 4, NeedsTilling: true}
	}
	f.Inventory = map[string]int{"gasolina": 4, "cenoura": 3, "adubo": 1}
	cmd := Command{Type: "machine", Col: address(0), Row: address(0)}
	for _, id := range []string{"arador-16", "fertilizador-16", "cultivador-16", "colheitadeira-16"} {
		cmd.Item = id
		f.Inventory[id] = 1
		switch id {
		case "fertilizador-16":
			requireRejection(t, &f, cmd, now, "no_fertilizer")
			f.changeDoses(7)
		case "cultivador-16":
			requireRejection(t, &f, cmd, now, "invalid_crop")
			cmd.Crop = "cenoura"
			f.Coins = 13*shopByID["cenoura"].Price - 1
			requireRejection(t, &f, cmd, now, "insufficient_funds")
			f.Coins++
		case "colheitadeira-16":
			if f.Coins != 0 || f.Inventory["cenoura"] != 0 || f.fertilizerDoses() != 0 {
				t.Fatal(f)
			}
			now = now.Add(crops["cenoura"].growsIn)
		}
		if err := f.Apply(cmd, now); err != nil {
			t.Fatal(id, err)
		}
	}
	if f.Inventory["gasolina"] != 0 || f.Coins != 16*13*crops["cenoura"].reward {
		t.Fatal(f)
	}
	for _, p := range f.Plots {
		if !p.NeedsTilling || p.Crop != nil {
			t.Fatal(p)
		}
	}
}

func TestCultivatorTargets(t *testing.T) {
	now := time.Now().UTC()
	for id, count := range map[string]int{"cultivador-4": 4, "cultivador": 9, "cultivador-16": 12} {
		f := New(now)
		f.XP = levelRewards[59].XPRequired
		for i := range f.Plots {
			f.Plots[i].clear()
			f.Plots[i].NeedsTilling = true
		}
		if count > 4 {
			f.Plots[0].sow("milho", now)
			f.Plots[0].NeedsTilling = false
			count--
		}
		f.Inventory = map[string]int{id: 1, "gasolina": 1, "pitaya": count - 1}
		cmd := Command{Type: "machine", Item: id, Crop: "pitaya", Col: address(0), Row: address(0)}
		if id == "cultivador" {
			cmd.Col, cmd.Row = address(1), address(1)
		}
		requireRejection(t, &f, cmd, now, "no_seed")
		f.Inventory["pitaya"]++
		if err := f.Apply(cmd, now); err != nil {
			t.Fatal(id, err)
		}
		if f.Inventory["pitaya"] != 0 || f.Inventory["gasolina"] != 0 || (count > 4 && *f.Plots[0].Crop != "milho") {
			t.Fatal(f)
		}
	}
}
func TestBuyCorral(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	f.XP = levelRewards[59].XPRequired
	f.Coins = shopByID["curral"].Price
	if err := f.Apply(Command{Type: "buy", Item: "curral"}, now); err != nil {
		t.Fatal(err)
	}
	if len(f.Objects) != 6 || !f.Objects[5].Wide || f.Objects[5].Kind != "curral" || f.Coins != 0 {
		t.Fatal(f.Objects)
	}
}
