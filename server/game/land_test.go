package farm

import (
	"reflect"
	"testing"
	"time"
)

func TestCincoEstagiosELimpeza(t *testing.T) {
	at := time.Date(2026, 12, 11, 12, 0, 0, 0, time.UTC)
	crops["teste-longa"] = cropRule{cost: 1, reward: 10, xp: 3, growsIn: 30 * time.Hour}
	defer delete(crops, "teste-longa")
	for _, id := range []string{"mirtilo", "cenoura", "milho", "teste-longa"} {
		f := New(at)
		f.Inventory[id] = 1
		if err := f.Apply(Command{Type: "plant", Plot: address(4), Crop: id}, at); err != nil {
			t.Fatal(err)
		}
		p := f.Plots[4]
		duration := crops[id].growsIn
		untilRot := duration + max(3*time.Hour, duration/2)
		for _, c := range []struct {
			after time.Duration
			stage string
		}{
			{0, "seed"}, {duration/3 - time.Nanosecond, "seed"}, {duration / 3, "growing1"},
			{2*duration/3 - time.Nanosecond, "growing1"}, {2 * duration / 3, "growing2"},
			{duration - time.Nanosecond, "growing2"}, {duration, "ready"},
			{untilRot - time.Nanosecond, "ready"}, {untilRot, "rotten"},
		} {
			if stage := p.stageAt(at.Add(c.after)); stage != c.stage {
				t.Fatalf("%s +%s: %s, esperado %s", id, c.after, stage, c.stage)
			}
		}
		clear := Command{Type: "clear", Plot: address(4)}
		if err := f.Apply(clear, at.Add(untilRot-time.Nanosecond)); err == nil {
			t.Fatal("limpeza antes de apodrecer")
		}
		if err := f.Apply(Command{Type: "harvest", Plot: address(4)}, at.Add(untilRot)); err == nil {
			t.Fatal("colheita após apodrecer")
		}
		coins, green, xp := f.Coins, f.GreenCoins, f.XP
		if err := f.Apply(clear, at.Add(untilRot)); err != nil {
			t.Fatal(err)
		}
		empty := f.Plots[4]
		if empty.stageAt(at) != "empty" || empty.PlantedAt != nil || empty.ReadyAt != nil || empty.RotAt != nil || empty.ID != 4 || empty.Col != 0 || empty.Row != 1 || f.Coins != coins || f.GreenCoins != green || f.XP != xp {
			t.Fatal(empty, f)
		}
		if err := f.Apply(Command{Type: "plant", Plot: address(4), Crop: "cenoura"}, at.Add(untilRot)); err != nil {
			t.Fatal(err)
		}
	}
}

func TestMoverPreservaCiclos(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	if f.Bounds != (Bounds{MinCol: -2, MaxCol: 5, MinRow: -2, MaxRow: 5}) {
		t.Fatal(f.Bounds)
	}
	do := func(cmd Command) {
		t.Helper()
		if err := f.Apply(cmd, now); err != nil {
			t.Fatal(cmd, err)
		}
	}
	do(Command{Type: "collect", Object: "base-macieira"})
	f.XP = levelRewards[4].XPRequired
	do(Command{Type: "buy", Item: "galinha"})
	do(Command{Type: "buy", Item: "caminho", Col: address(-1), Row: address(-2)})
	path := f.Objects[len(f.Objects)-1].ID
	for i, id := range []string{"base-macieira", "base-estabulo", "item-galinha", path} {
		expected := objectByID(t, f, id)
		expected.Col, expected.Row = i, -1
		do(Command{Type: "move", Object: id, Col: address(i), Row: address(-1)})
		if got := objectByID(t, f, id); !reflect.DeepEqual(got, expected) {
			t.Fatal(got, expected)
		}
	}
	do(Command{Type: "buy", Item: "caminho", Col: address(-1), Row: address(-2)})
	if f.Objects[len(f.Objects)-1].ID == path {
		t.Fatal("ID reutilizado após deslocamento")
	}
	do(Command{Type: "plant", Crop: "milho", Plot: address(2)})
	do(Command{Type: "buy", Item: "adubo"})
	do(Command{Type: "fertilize", Plot: address(2)})
	expected := f.Plots[2]
	expected.Col, expected.Row = 5, 5
	do(Command{Type: "move", Plot: address(2), Col: address(5), Row: address(5)})
	if !reflect.DeepEqual(expected, f.Plots[2]) {
		t.Fatal(expected, f.Plots[2])
	}
	version := f.Version
	for _, cmd := range []Command{
		{Type: "move", Plot: address(2), Col: address(7), Row: address(5)},
		{Type: "move", Plot: address(2), Col: address(2), Row: address(-1)},
		{Type: "move", Object: path, Col: address(5), Row: address(5)},
		{Type: "move", Object: path, Col: address(0), Row: address(-1)},
		{Type: "move", Plot: address(0), Object: path, Col: address(4), Row: address(0)},
		{Type: "move", Col: address(4), Row: address(0)},
		{Type: "move", Object: "ausente", Col: address(4), Row: address(0)},
		{Type: "move", Plot: address(-1), Col: address(4), Row: address(0)},
		{Type: "move", Plot: address(2)},
	} {
		if err := f.Apply(cmd, now); err == nil || f.Version != version {
			t.Fatal(cmd, err)
		}
	}
}

func TestLimitesDeExpansao(t *testing.T) {
	f := Farm{Bounds: Bounds{MinCol: -2, MaxCol: 7, MinRow: -2, MaxRow: 7}}
	for f.Bounds.MaxCol-f.Bounds.MinCol+1 < 64 {
		if err := f.Bounds.Expand("east"); err != nil {
			t.Fatal(err)
		}
	}
	if err := f.Bounds.Expand("east"); err == nil || problemCode(err) != "expansion_limit" {
		t.Fatal("excedeu largura")
	}
	for f.Bounds.MaxRow-f.Bounds.MinRow+1 < 64 {
		if err := f.Bounds.Expand("south"); err != nil {
			t.Fatal(err)
		}
	}
	if err := f.Bounds.Expand("south"); err == nil || problemCode(err) != "expansion_limit" {
		t.Fatal("excedeu altura")
	}
	if f.Bounds != (Bounds{MinCol: -2, MaxCol: 61, MinRow: -2, MaxRow: 61}) {
		t.Fatal(f.Bounds)
	}
}

func TestCaminho(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	coins, green, initial := f.Coins, f.GreenCoins, len(f.Objects)
	item := shopByID["caminho"]
	if item.Category != "decoracoes" || item.Currency != "coins" {
		t.Fatal(item)
	}
	buy := func(col, row int) Command {
		return Command{Type: "buy", Item: item.ID, Col: &col, Row: &row}
	}
	for _, cmd := range []Command{
		{Type: "buy", Item: item.ID},
		buy(f.Bounds.MaxCol+1, 0),
		buy(f.Plots[0].Col, f.Plots[0].Row),
		buy(f.Objects[0].Col, f.Objects[0].Row),
	} {
		if err := f.Apply(cmd, now); err == nil || f.Coins != coins || len(f.Objects) != initial || f.Inventory[item.ID] != 0 {
			t.Fatal("compra inválida alterou a fazenda", cmd, err)
		}
	}
	for col := 0; col < 2; col++ {
		cmd := buy(col, -1)
		if err := f.Apply(cmd, now); err != nil {
			t.Fatal(err)
		}
		o := f.Objects[len(f.Objects)-1]
		if o.Kind != item.ID || o.Col != col || o.Row != -1 || o.Blocking || o.Quantity != 1 || o.Production != nil {
			t.Fatal(o)
		}
		if f.Apply(cmd, now) == nil || f.till(cmd.Col, cmd.Row) == nil {
			t.Fatal("sobreposição em uma célula já pavimentada")
		}
	}
	if len(f.Objects) != initial+2 || f.Objects[initial].ID == f.Objects[initial+1].ID || f.Inventory[item.ID] != 2 || f.Coins != coins-2*item.Price || f.GreenCoins != green {
		t.Fatal("quantidades ou cobrança incorretas", f)
	}
}
