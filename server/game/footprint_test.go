package farm

import (
	"testing"
	"time"
)

func TestGrowingAnimalKeepsItsCell(t *testing.T) {
	now := time.Now().UTC()
	for _, tc := range []struct {
		young, adult string
		start, want  int
	}{
		{"bezerro", "nelore", 12, 11},
		{"potro", "cavalo", 8, 8},
		{"pintinho", "galinha", 9, 9},
		{"cordeiro", "carneiro", 12, 3},
		{"leitao", "porco", 4, 0},
	} {
		f := New(now)
		cmd := Command{Col: address(-1), Row: address(-1), Slot: address(tc.start)}
		if err := f.placeProducer(tc.young, cmd, now); err != nil {
			t.Fatal(err)
		}
		id := "item-" + tc.young
		if !f.growPlacedAnimal(id, tc.adult, now) {
			t.Fatal(tc.adult)
		}
		o := objectByID(t, f, id)
		if o.Kind != tc.adult || o.Col != -1 || o.Row != -1 || o.Slot != tc.want || o.Production == nil || !o.Production.ReadyAt.After(now) {
			t.Fatal(o)
		}
	}
}

func TestNineHensAndNoTenthCharge(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	f.Coins = 10000
	f.XP = levelRewards[4].XPRequired
	cmd := Command{Type: "buy", Item: "galinha", Col: address(-1), Row: address(-1)}
	for slot := 4; slot <= 12; slot++ {
		if err := f.Apply(cmd, now); err != nil {
			t.Fatal(slot, err)
		}
		if o := f.Objects[len(f.Objects)-1]; o.Slot != slot {
			t.Fatalf("slot = %d, esperado %d", o.Slot, slot)
		}
	}
	coins, version := f.Coins, f.Version
	if f.Apply(cmd, now) == nil || f.Coins != coins || f.Version != version || f.Inventory["galinha"] != 9 {
		t.Fatal("a décima compra deve falhar sem cobrar nem alterar a fazenda")
	}
}

func TestMixedAnimalFootprints(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	add := func(kind string, slot int, allowed bool) {
		t.Helper()
		err := f.placeProducer(kind, Command{Col: address(-1), Row: address(-1), Slot: address(slot)}, now)
		if (err == nil) != allowed {
			t.Fatalf("%s em %d, permitido=%v, erro=%v", kind, slot, allowed, err)
		}
	}
	add("macieira", 0, true)
	add("galinha", 8, false) // O nono central toca os quatro quadrantes.
	add("galinha", 6, true)
	add("vaca", 9, false) // O corpo ultrapassaria a borda direita.
	add("vaca", 10, true)
	add("galinha", 11, false)
	add("galinha", 12, true)
	add("cavalo", 11, false)
	add("galinha", 13, false)
	add("galinha", -1, false)
	add("macieira", 9, false)
	move := Command{Object: "item-vaca", Col: address(-1), Row: address(-1), Slot: address(11)}
	if f.move(move) == nil || objectByID(t, f, "item-vaca").Slot != 10 {
		t.Fatal("posição alterada após colisão")
	}
	move.Col = address(4)
	if err := f.move(move); err != nil {
		t.Fatal(err)
	}
	move.Slot = address(10)
	if err := f.move(move); err != nil {
		t.Fatal("a posição de origem precisa ser liberada", err)
	}
}
