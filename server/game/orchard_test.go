package farm

import (
	"testing"
	"time"
)

func TestPomarQuatroQuadrantes(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	f.XP = levelRewards[99].XPRequired
	f.Coins = 5 * shopByID["macieira"].Price
	col, row := 0, -1
	buy := Command{Type: "buy", Item: "macieira", Col: &col, Row: &row}
	ids := [4]string{}
	for i := range ids {
		if err := f.Apply(buy, now.Add(time.Duration(i)*time.Minute)); err != nil {
			t.Fatal(err)
		}
		o := f.Objects[len(f.Objects)-1]
		if o.Slot != i || o.Quantity != 1 || o.Col != col || o.Row != row {
			t.Fatal(o)
		}
		ids[i] = o.ID
	}
	coins := f.Coins
	for _, bad := range []Command{
		buy,
		{Type: "buy", Item: "goiabeira", Col: &col, Row: &row, Slot: address(4)},
		{Type: "buy", Item: "coqueiro", Col: address(0), Row: address(0)},
		{Type: "move", Object: "base-curral", Col: &col, Row: &row},
		{Type: "move", Object: ids[0], Col: &col, Row: &row, Slot: address(2)},
		{Type: "till", Col: &col, Row: &row},
	} {
		if f.Apply(bad, now) == nil || f.Coins != coins || f.Inventory["macieira"] != 4 {
			t.Fatal(bad)
		}
	}
	ready := objectByID(t, f, ids[0]).Production.ReadyAt
	if err := f.collect(ids[0], ready); err != nil {
		t.Fatal(err)
	}
	if f.collect(ids[1], ready) == nil {
		t.Fatal("ciclos não são independentes")
	}
	if err := f.storeObject(ids[1]); err != nil {
		t.Fatal(err)
	}
	if err := f.move(Command{Object: ids[0], Col: &col, Row: &row, Slot: address(1)}); err != nil {
		t.Fatal(err)
	}
	if err := f.Apply(Command{Type: "place", Item: "macieira", Col: &col, Row: &row, Slot: address(0)}, ready); err != nil {
		t.Fatal(err)
	}
	if o := objectByID(t, f, ids[0]); o.Slot != 1 || !o.Production.ReadyAt.After(ready) {
		t.Fatal(o)
	}
}

func TestPomarSeparaGrupo(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	f.Inventory["macieira"] = 5
	if err := f.placePurchased(shopByID["macieira"], 5, now); err != nil {
		t.Fatal(err)
	}
	f.SplitOrchards()
	if len(f.Objects) != 10 {
		t.Fatal(f.Objects)
	}
	first := f.Objects[5]
	for i, o := range f.Objects[5:] {
		if o.Quantity != 1 || !o.Production.ReadyAt.Equal(first.Production.ReadyAt) || i < 4 && o.Slot != i {
			t.Fatal(o)
		}
	}
}

func TestPomarECultivoAntigo(t *testing.T) {
	const daySeconds = 24 * 60 * 60
	for _, id := range []string{"macieira", "bananeira", "mangueira", "coqueiro", "cerejeira", "goiabeira", "cajueiro", "cajazeira"} {
		item := shopByID[id]
		if item.Category != "arvores" || item.GrowSeconds < 2*daySeconds || item.GrowSeconds > 6*daySeconds {
			t.Fatal("árvore ausente ou ciclo inválido", id, item)
		}
	}
	now := time.Now().UTC()
	f := New(now)
	f.Plots[3].sow("goiaba", now.Add(-36*time.Hour))
	if err := f.Apply(Command{Type: "harvest", Plot: address(3)}, now); err != nil || f.Coins != 40+157740 || f.XP != 36 {
		t.Fatal("safra legada de goiaba", err, f.Coins, f.XP)
	}
	if err := f.Apply(Command{Type: "plant", Plot: address(4), Crop: "goiaba"}, now); err == nil {
		t.Fatal("plantou a semente descontinuada")
	}
}

func TestAnimalSlots(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	f.XP = levelRewards[99].XPRequired
	f.Coins = 10000
	ids := [4]string{}
	for slot, kind := range []string{"galinha", "macieira", "galinha", "galinha"} {
		cmd := Command{Type: "buy", Item: kind, Col: address(0), Row: address(-1), Slot: address(slot)}
		if err := f.Apply(cmd, now); err != nil {
			t.Fatal(err)
		}
		ids[slot] = f.Objects[len(f.Objects)-1].ID
		coins := f.Coins
		if f.Apply(cmd, now) == nil || coins != f.Coins {
			t.Fatal("ocupado")
		}
	}
	ready := objectByID(t, f, ids[0]).Production.ReadyAt
	for _, slot := range []int{0, 2, 3} {
		if err := f.collect(ids[slot], ready); err != nil {
			t.Fatal(err)
		}
		if f.collect(ids[slot], ready) == nil {
			t.Fatal("duplicado")
		}
	}
}
