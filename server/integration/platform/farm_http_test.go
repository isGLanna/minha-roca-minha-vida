package platform

import (
	"bytes"
	"encoding/json"
	"net/http/httptest"
	"testing"

	farm "terreno/farm/server/game"
)

func TestEconomiaCatalogoPublico(t *testing.T) {
	handler := newApp(nil, false).handler(t.TempDir())
	get := func(path string, out any) {
		t.Helper()
		r := httptest.NewRecorder()
		handler.ServeHTTP(r, httptest.NewRequest("GET", path, nil))
		if err := json.Unmarshal(r.Body.Bytes(), out); err != nil || r.Code != 200 {
			t.Fatal(path, r.Code, err)
		}
		if bytes.Contains(r.Body.Bytes(), []byte("\"dailyProfit\"")) {
			t.Fatal(path, "margem interna exposta na resposta")
		}
	}
	var shop struct {
		Items, StarterItems []farm.ShopItem
		Rewards             []struct{ XPRequired int }
		RewardTiers         []struct{ Tier int }
	}
	get("/api/shop", &shop)
	if len(shop.Items) != 78 || len(shop.StarterItems) != 5 || len(shop.Rewards) != 100 || len(shop.RewardTiers) != 3 || shop.Rewards[1].XPRequired != 50 {
		t.Fatal(len(shop.Items), len(shop.StarterItems), len(shop.Rewards), len(shop.RewardTiers))
	}
	var catalog struct {
		Crops, RetiredCrops []struct {
			ID, Currency                               string
			Level, Cost, GrowSeconds, Reward, XP, Tier int
		}
		World struct {
			Bounds              farm.Bounds
			Objects             []farm.WorldObject
			MaxWidth, MaxHeight int
		}
	}
	get("/api/crops", &catalog)
	if len(catalog.Crops) != 40 || len(catalog.RetiredCrops) != 1 || catalog.RetiredCrops[0].ID != "goiaba" ||
		catalog.World.Bounds != testInitialBounds || catalog.World.MaxWidth != 64 || catalog.World.MaxHeight != 64 || len(catalog.World.Objects) != 5 {
		t.Fatal(catalog)
	}
}
