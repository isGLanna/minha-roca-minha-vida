package farm

import (
	"testing"
	"time"
)

func TestStoredEggCycleKeepsItsRewardUntilCollection(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	previous := producers["galinha"]
	previous.Coins = 18
	hen := WorldObject{Kind: "galinha", Quantity: 1, Production: previous.Cycle(1, now)}
	before := f.Coins
	if err := f.collectProducer(&hen, now, true); err != nil {
		t.Fatal(err)
	}
	if f.Coins != before+previous.Coins || hen.Production.Coins != shopByID["galinha"].Reward {
		t.Fatal(f.Coins, hen.Production)
	}
}

func TestProducaoFrutasEAnimais(t *testing.T) {
	now := time.Date(2026, 12, 11, 12, 0, 0, 0, time.UTC)
	for kind, rule := range producers {
		t.Run(kind, func(t *testing.T) {
			f := New(now)
			item, ok := shopByID[kind]
			id := "base-" + kind
			ready := now
			if ok {
				f.Coins, f.GreenCoins = 2*item.Price, 100
				f.XP = levelRewards[maxLevel-1].XPRequired
				if err := f.Apply(Command{Type: "buy", Item: item.ID}, now); err != nil {
					t.Fatal(err)
				}
				id = "item-" + kind
				ready = now.Add(time.Duration(rule.Seconds) * time.Second)
				if err := f.Apply(Command{Type: "buy", Item: item.ID}, ready.Add(-time.Nanosecond)); err != nil {
					t.Fatal(err)
				}
			}
			first := objectByID(t, f, id).Production
			if first == nil || first.Quantity != 1 || !first.ReadyAt.Equal(ready) {
				t.Fatal(first)
			}
			c := Command{Type: "collect", Object: id}
			version, coins, xp, green := f.Version, f.Coins, f.XP, f.GreenCoins
			if err := f.Apply(c, ready.Add(-time.Nanosecond)); err == nil || problemCode(err) != "production_wait" {
				t.Fatal(err)
			}
			if err := f.Apply(c, ready); err != nil {
				t.Fatal(err)
			}
			if f.Version != version+1 || f.Coins != coins+rule.Coins || f.XP != xp+rule.XP || f.GreenCoins != green || f.Products[rule.Product] != 1 {
				t.Fatal(f)
			}
			o := objectByID(t, f, id)
			if o.Production.Quantity != o.Quantity || !o.Production.ReadyAt.Equal(ready.Add(time.Duration(rule.Seconds)*time.Second)) {
				t.Fatal(o)
			}
			late := o.Production.ReadyAt.Add(24 * time.Hour)
			if err := f.Apply(c, late); err != nil {
				t.Fatal(err)
			}
			if f.Products[rule.Product] != 1+o.Quantity || !objectByID(t, f, id).Production.ReadyAt.Equal(late.Add(time.Duration(rule.Seconds)*time.Second)) {
				t.Fatal(f)
			}
		})
	}
	f := New(now)
	for id, code := range map[string]string{"base-curral": "not_producer", "item-galinha": "unknown_object"} {
		if err := f.Apply(Command{Type: "collect", Object: id}, now); err == nil || problemCode(err) != code || f.Version != 1 {
			t.Fatal(id, err)
		}
	}
}
