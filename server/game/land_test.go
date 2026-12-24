package farm

import (
	"reflect"
	"testing"
	"time"
)

func TestExpansionPayments(t *testing.T) {
	now := time.Now().UTC()
	for _, first := range []string{"south", "east"} {
		f := New(now)
		f.Coins, f.GreenCoins = 16000, 12
		c := Command{Type: "expand", Direction: first, Currency: "coins", ExpectedPrice: 16000}
		f.XP = levelRewards[3].XPRequired - 1
		requireRejection(t, &f, c, now, "level_locked")
		f.XP++
		c.ExpectedPrice = 8000
		requireRejection(t, &f, c, now, "price_changed")
		c.ExpectedPrice = 16000
		f.Coins--
		requireRejection(t, &f, c, now, "insufficient_funds")
		f.Coins++
		c.Currency = "unknown"
		requireRejection(t, &f, c, now, "invalid_currency")
		c.Currency = "coins"
		if err := f.Apply(c, now); err != nil || f.Coins != 0 || f.GreenCoins != 12 || f.Bounds.Area() != 80 {
			t.Fatal(first, f.Bounds, f.Coins, f.GreenCoins, err)
		}
		f.Coins = 20000
		c.Direction = "south"
		if first == "south" {
			c.Direction = "east"
		}
		f.XP = levelRewards[7].XPRequired - 1
		requireRejection(t, &f, c, now, "level_locked")
		f.XP++
		requireRejection(t, &f, c, now, "price_changed")
		c.ExpectedPrice = 20000
		if err := f.Apply(c, now); err != nil || f.Coins != 0 || f.GreenCoins != 12 || f.Bounds.Area() != 100 {
			t.Fatal(c.Direction, f.Bounds, f.Coins, f.GreenCoins, err)
		}
	}
}

func TestLegacyExpansionAndNotes(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	f.XP, f.GreenCoins, f.Coins = levelRewards[9].XPRequired, 12, 9000
	for _, currency := range []string{"", "greenCoins"} {
		if err := f.Apply(Command{Type: "expand", Direction: "east", Currency: currency}, now); err != nil {
			t.Fatal(err)
		}
	}
	if f.Coins != 9000 || f.GreenCoins != 0 || f.Bounds.Area() != 96 {
		t.Fatal(f.Bounds, f.Coins, f.GreenCoins)
	}
}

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
		untilRot := duration + max(12*time.Hour, duration)
		for _, c := range []struct {
			after time.Duration
			stage string
		}{
			{0, "seed"}, {duration/3 - time.Nanosecond, "seed"}, {duration / 3, "growing1"},
			{2*duration/3 - time.Nanosecond, "growing1"}, {2 * duration / 3, "growing2"},
			{4*duration/5 - time.Nanosecond, "growing2"}, {4 * duration / 5, "early"}, {duration - time.Nanosecond, "early"}, {duration, "ready"},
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
	f.Coins += shopByID["galinha"].Price
	do(Command{Type: "buy", Item: "galinha"})
	do(Command{Type: "buy", Item: "caminho", Col: address(0), Row: address(-2)})
	path := f.Objects[len(f.Objects)-1].ID
	for i, id := range []string{"base-macieira", "base-estabulo", "item-galinha", path} {
		expected := objectByID(t, f, id)
		for n := 1; n <= 5; n++ {
			do(Command{Type: "rotate", Object: id})
			expected.Rotation = n % 4
			if got := objectByID(t, f, id); !reflect.DeepEqual(got, expected) {
				t.Fatal(got, expected)
			}
		}
		expected.Col, expected.Row = i, -1
		if expected.Wide {
			expected.Row = 3
		}
		do(Command{Type: "move", Object: id, Col: address(i), Row: address(expected.Row)})
		if got := objectByID(t, f, id); !reflect.DeepEqual(got, expected) {
			t.Fatal(got, expected)
		}
	}
	do(Command{Type: "buy", Item: "caminho", Col: address(0), Row: address(-2)})
	if f.Objects[len(f.Objects)-1].ID == path {
		t.Fatal("ID reutilizado após deslocamento")
	}
	do(Command{Type: "buy", Item: "adubo"})
	do(Command{Type: "fertilize", Plot: address(2)})
	do(Command{Type: "plant", Crop: "milho", Plot: address(2)})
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
		{Type: "rotate", Object: "ausente"},
		{Type: "move", Object: "ausente", Col: address(4), Row: address(0)},
		{Type: "move", Plot: address(-1), Col: address(4), Row: address(0)},
		{Type: "move", Plot: address(2)},
	} {
		if err := f.Apply(cmd, now); err == nil || f.Version != version {
			t.Fatal(cmd, err)
		}
	}
}

func TestAreaDaConstrucao(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	original := objectByID(t, f, "base-estabulo")
	if !original.Wide {
		t.Fatal("estábulo sem extensão")
	}
	for _, c := range []Command{
		{Type: "move", Object: original.ID, Col: address(5), Row: address(3)},
		{Type: "move", Object: original.ID, Col: address(-1), Row: address(0)},
		{Type: "move", Object: "base-macieira", Col: address(3), Row: address(-2)},
		{Type: "move", Plot: address(1), Col: address(3), Row: address(-2)},
	} {
		if f.Apply(c, now) == nil {
			t.Fatal("área ocupada ou fora do mapa", c)
		}
	}
	if f.till(address(3), address(-2)) == nil {
		t.Fatal("arou sob a construção")
	}
	if err := f.till(address(2), address(-1)); err != nil {
		t.Fatal(err)
	}
	if f.Apply(Command{Type: "rotate", Object: original.ID}, now) == nil || !reflect.DeepEqual(objectByID(t, f, original.ID), original) {
		t.Fatal("girou sobre um canteiro")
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

func TestPenAreaAndLegacyPlacement(t *testing.T) {
	f := New(time.Now())
	for col := -2; col <= -1; col++ {
		for row := -2; row <= -1; row++ {
			if _, err := f.plotAt(&col, &row); err == nil {
				t.Fatal(col, row)
			}
		}
	}
	if f.move(Command{Object: "base-curral", Col: address(5), Row: address(5)}) == nil {
		t.Fatal("curral fora do mapa")
	}
	f.Objects[0].Wide = false
	f.Objects = append(f.Objects, WorldObject{ID: "path", Kind: "caminho", Col: -1, Row: -1})
	f.ExpandPens()
	pen := objectByID(t, f, "base-curral")
	if !pen.Wide || (pen.Col == -2 && pen.Row == -2) || objectByID(t, f, "path").Col != -1 {
		t.Fatal(f.Objects)
	}
	if _, err := f.site(pen, [2]int{}, &pen.Col, &pen.Row); err != nil {
		t.Fatal(err)
	}
}

func TestEarlyHarvest(t *testing.T) {
	now := time.Now().UTC()
	for id, rule := range crops {
		for _, fertilized := range []bool{false, true} {
			f := New(now)
			f.Plots[2].sow(id, now)
			f.Plots[2].Fertilized = fertilized
			cmd := Command{Type: "earlyHarvest", Crop: id, Plot: address(2)}
			at := now.Add(rule.growsIn * 4 / 5)
			requireRejection(t, &f, cmd, at.Add(-time.Nanosecond), "growing")
			units := 10
			if fertilized {
				units = 13
			}
			want := f.Coins + units*rule.reward/2
			if err := f.Apply(cmd, at); err != nil || f.Coins != want || f.XP != rule.xp || !f.Plots[2].NeedsTilling {
				t.Fatal(id, f.Coins, want, err)
			}
			requireRejection(t, &f, cmd, at, "empty")
		}
	}
}
