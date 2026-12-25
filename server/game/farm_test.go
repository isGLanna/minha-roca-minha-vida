package farm

import (
	"testing"
	"time"
)

func TestCustomAvatarColors(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	avatar := Avatar{Skin: "#382a1C", Shirt: "#00c8ff", Hat: "palha"}
	command := Command{Type: "customize", Avatar: &avatar}
	if err := f.Apply(command, now); err != nil || f.Avatar != avatar || f.Version != 2 {
		t.Fatal(err, f.Avatar, f.Version)
	}
	avatar.Shirt = "#12345678"
	requireRejection(t, &f, command, now, "invalid_avatar")
}

func TestCornUnlock(t *testing.T) {
	now := time.Now().UTC()
	f := New(now)
	clear(f.Inventory)
	cmd := Command{Type: "plant", Plot: address(2), Crop: "milho"}
	f.XP = levelRewards[1].XPRequired - 1
	requireRejection(t, &f, cmd, now, "level_locked")
	f.XP++
	f.Coins = crops["milho"].cost
	if err := f.Apply(cmd, now); err != nil || f.Coins != 0 {
		t.Fatal(err, f.Coins)
	}
}

func TestFarmRules(t *testing.T) {
	now := time.Date(2026, 1, 1, 12, 0, 0, 0, time.UTC)
	for name, rule := range crops {
		f := New(now)
		f.Coins = 2000
		f.GreenCoins = 100
		clear(f.Inventory)
		f.XP = levelRewards[99].XPRequired
		gold, green := f.Coins, f.GreenCoins
		if shopByID[name].PackSize > 0 {
			f.Inventory[name] = 1
		} else if shopByID[name].Currency == "greenCoins" {
			green -= rule.cost
		} else {
			gold -= rule.cost
		}
		c := Command{Type: "plant", Plot: address(4), Crop: name}
		if err := f.Apply(c, now); err != nil {
			t.Fatal(err)
		}
		if f.Coins != gold || f.GreenCoins != green || f.Plots[4].ReadyAt.Sub(now) != rule.growsIn {
			t.Fatal(f)
		}
		harvest := Command{Type: "harvest", Plot: address(4)}
		if err := f.Apply(harvest, now.Add(rule.growsIn-time.Nanosecond)); err == nil {
			t.Fatal("colheita antecipada", name)
		}
		if err := f.Apply(harvest, now.Add(rule.growsIn)); err != nil {
			t.Fatal(err)
		}
		if f.Coins != gold+10*rule.reward || f.XP != levelRewards[99].XPRequired+rule.xp || f.Plots[4].Crop != nil || f.Version != 3 {
			t.Fatal(f)
		}
	}
	f := New(now)
	f.Coins = 0
	for _, c := range []Command{
		{Type: "plant", Plot: address(2), Crop: "milho"}, {Type: "plant", Plot: address(2), Crop: "cafe"},
		{Type: "plant", Plot: address(0), Crop: "feijao"}, {Type: "harvest", Plot: address(2)},
		{Type: "harvest"}, {Type: "harvest", Plot: address(12)}, {Type: "unknown"},
		{Type: "customize", Avatar: &Avatar{Skin: "clara", Shirt: "verde", Hat: "palha", Sex: "invalido"}},
		{Type: "customize", Avatar: &Avatar{Skin: "clara", Shirt: "invalido", Hat: "palha"}},
	} {
		if err := f.Apply(c, now); err == nil || f.Coins != 0 || f.Version != 1 {
			t.Fatal(c, f, err)
		}
	}
}
