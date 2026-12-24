package platform

import (
	"context"
	"testing"
	"time"

	"terreno/apps/backend/src/services"
	farm "terreno/farm/server/game"
)

func TestReciboDeAdubo(t *testing.T) {
	now := time.Now().UTC()
	s := testStore(t)
	u, token, err := s.Register("Lia", "solo@example.test", "1234", now)
	if err != nil {
		t.Fatal(err)
	}
	key := services.Digest([]byte(token))
	if _, err := s.DB.Exec(t.Context(), "UPDATE farms SET xp=$2 WHERE user_id=$1", u.ID, xpRequired(4)); err != nil {
		t.Fatal(err)
	}
	var saved farm.Farm
	for _, cmd := range []farm.Command{
		{ID: "compra-1", Type: "buy", Item: "adubo"},
		{ID: "compra-2", Type: "buy", Item: "adubo"},
		{ID: "aplicar", Type: "fertilize", Plot: address(2)},
	} {
		for range 2 {
			saved, _, err = s.Farm(key, &cmd, now)
			if err != nil {
				t.Fatal(err)
			}
		}
	}
	if !saved.Plots[2].Fertilized || saved.Inventory["adubo"] != 1 || saved.Coins != 40 || saved.GreenCoins != 3 || saved.Version != 4 {
		t.Fatal(saved)
	}
}

func TestRecibosPacoteEMaquina(t *testing.T) {
	s := testStore(t)
	now := time.Now().UTC()
	u, token, err := s.Register("Lia", "maquina@example.test", "1234", now)
	if err != nil {
		t.Fatal(err)
	}
	corn, pitaya := testShopItem("milho"), testShopItem("pitaya")
	budget := testShopItem("colheitadeira").Price + 4*corn.Price
	_, err = s.DB.Exec(context.Background(), "UPDATE farms SET xp=$2,coins=$3,green_coins=50,inventory='{}' WHERE user_id=$1", u.ID, xpRequired(60), budget)
	if err != nil {
		t.Fatal(err)
	}
	key := services.Digest([]byte(token))
	var f farm.Farm
	for _, cmd := range []farm.Command{
		{ID: "pacote", Type: "buy", Item: "pitaya"},
		{ID: "compra", Type: "buy", Item: "colheitadeira"},
		{ID: "combustivel", Type: "buy", Item: "gasolina"},
		{ID: "milho2", Type: "plant", Plot: address(2), Crop: "milho"},
		{ID: "milho3", Type: "plant", Plot: address(3), Crop: "milho"},
		{ID: "milho6", Type: "plant", Plot: address(6), Crop: "milho"},
		{ID: "milho7", Type: "plant", Plot: address(7), Crop: "milho"},
		{ID: "passada", Type: "machine", Item: "colheitadeira", Col: address(3), Row: address(0)},
	} {
		if cmd.Type == "machine" {
			now = now.Add((time.Duration(testShopItem("milho").GrowSeconds) * time.Second))
		}
		for range 2 {
			f, _, err = s.Farm(key, &cmd, now)
			if err != nil {
				t.Fatal(cmd, err)
			}
		}
	}
	if f.Inventory["pitaya"] != pitaya.PackSize || f.Inventory["gasolina"] != 0 || f.GreenCoins != 50-pitaya.Price-testShopItem("gasolina").Price || f.Coins != 40*corn.Reward || f.XP != xpRequired(60)+4*corn.XP || f.Version != 9 {
		t.Fatal(f)
	}
}
