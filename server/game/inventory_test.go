package farm

import (
	"testing"
	"time"
)

func TestInventarioEVenda(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	run := func(kind, id, code string) {
		t.Helper()
		c := Command{Type: kind, Item: id}
		if kind == "plant" {
			c.Crop = id
			c.Plot = address(2)
		}
		version := f.Version
		err := f.Apply(c, now)
		if code == "" {
			if err != nil || f.Version != version+1 {
				t.Fatal(c, err)
			}
		} else if err == nil || problemCode(err) != code || f.Version != version {
			t.Fatal(c, code, err)
		}
	}
	run("buy", "gasolina", "level_locked")
	f.XP = levelRewards[13].XPRequired
	run("buy", "gasolina", "")
	f.XP = 0
	if f.Coins != 40 || f.GreenCoins != 4 || f.Inventory["gasolina"] != 1 || len(f.Objects) != 5 {
		t.Fatal(f)
	}
	run("place", "gasolina", "inventory_only")
	run("sell", "gasolina", "")
	run("sell", "gasolina", "no_item")
	run("sell", "macieira", "no_item")
	run("buy", "macieira", "level_locked")
	run("buy", "pitaya", "level_locked")
	run("plant", "pitaya", "no_seed")
	if f.Coins != 41 || f.GreenCoins != 4 {
		t.Fatal(f)
	}
	f.Inventory["pitaya"] = 2
	run("sell", "pitaya", "")
	run("plant", "pitaya", "")
	if f.Coins != 42 || f.GreenCoins != 4 || f.Inventory["pitaya"] != 0 {
		t.Fatal(f)
	}
	// Um presente não cobra a compra, não afeta a árvore base e pode ser usado antes do nível.
	f.Inventory["macieira"] = 2
	run("place", "macieira", "")
	run("sell", "macieira", "")
	if o := objectByID(t, f, "item-macieira"); o.Quantity != 1 || f.Inventory["macieira"] != 1 || f.Coins != 49 {
		t.Fatal(o, f)
	}
	run("place", "macieira", "no_item")
	run("sell", "macieira", "")
	if len(f.Objects) != 5 || objectByID(t, f, "base-macieira").Production == nil || f.Coins != 56 {
		t.Fatal(f)
	}
	f.XP = levelRewards[4].XPRequired
	f.Coins = 3 * shopByID["galinha"].Price
	run("buy", "galinha", "")
	run("buy", "galinha", "")
	now = now.Add(24 * time.Hour)
	if err := f.Apply(Command{Type: "collect", Object: "item-galinha"}, now); err != nil {
		t.Fatal(err)
	}
	due := objectByID(t, f, "item-galinha").Production.ReadyAt
	run("buy", "galinha", "")
	run("sell", "galinha", "")
	if p := objectByID(t, f, "item-galinha").Production; p.Quantity != 1 || p.Coins != shopByID["galinha"].Reward || p.XP != 1 || p.ReadyAt != due {
		t.Fatal(p)
	}
	run("sell", "galinha", "")
	if p := objectByID(t, f, "item-galinha").Production; p.Quantity != 1 || p.Coins != shopByID["galinha"].Reward || p.XP != 1 || p.ReadyAt != due {
		t.Fatal(p)
	}
	run("sell", "galinha", "")
	if len(f.Objects) != 5 || f.Inventory["galinha"] != 0 || f.Products["ovo"] != 1 {
		t.Fatal(f)
	}
}

func TestGuardarPecasIniciais(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	for _, item := range starterItems {
		remove := Command{Type: "removeObject", Object: item.ID}
		place := Command{Type: "place", Item: item.ID}
		if f.Apply(place, now) == nil {
			t.Fatal("duplicou inicial", item.ID)
		}
		if err := f.Apply(remove, now); err != nil {
			t.Fatal(err)
		}
		if f.Inventory[item.ID] != 1 || f.Apply(remove, now) == nil ||
			f.Apply(Command{Type: "sell", Item: item.ID}, now) == nil {
			t.Fatal("estoque de peça inicial inválido", item.ID)
		}
	}
	if len(f.Objects) != 0 {
		t.Fatal("sobraram objetos iniciais")
	}
	for _, item := range starterItems {
		if err := f.Apply(Command{Type: "place", Item: item.ID}, now); err != nil {
			t.Fatal(err)
		}
		o := objectByID(t, f, item.ID)
		if f.Inventory[item.ID] != 0 || o.Quantity != 1 {
			t.Fatal(o, f.Inventory)
		}
		if rule, ok := producers[o.Kind]; ok {
			if f.collect(o.ID, now) == nil || f.collect(o.ID, now.Add(time.Duration(rule.Seconds)*time.Second)) != nil {
				t.Fatal("ciclo após recolocar", o)
			}
		}
	}
}

func TestGuardarGrupoECaminho(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	f.Inventory["galinha"] = 2
	f.Inventory["caminho"] = 1
	for _, id := range []string{"galinha", "galinha", "caminho"} {
		if err := f.Apply(Command{Type: "place", Item: id}, now); err != nil {
			t.Fatal(err)
		}
	}
	for _, o := range []WorldObject{objectByID(t, f, "item-galinha"), f.Objects[len(f.Objects)-1]} {
		if err := f.Apply(Command{Type: "removeObject", Object: o.ID}, now); err != nil {
			t.Fatal(err)
		}
		if n, _ := f.placed(o.Kind); n+o.Quantity != f.Inventory[o.Kind] {
			t.Fatal(o, f.Inventory)
		}
		if err := f.Apply(Command{Type: "place", Item: o.Kind}, now); err != nil {
			t.Fatal(err)
		}
	}
	if f.collect("item-galinha", now) == nil || f.Coins != 40 || f.Inventory["galinha"] != 2 {
		t.Fatal("ganho indevido ao guardar e recolocar")
	}
}
