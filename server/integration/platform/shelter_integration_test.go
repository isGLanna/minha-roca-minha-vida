package platform

import (
	"terreno/apps/backend/src/services"
	farm "terreno/farm/server/game"
	"testing"
	"time"
)

func TestShelterPersists(t *testing.T) {
	now := time.Now().UTC()
	s, path := newTestDatabase(t)
	user, token, err := s.Register("Ana", "ana@example.test", "animal-teste", now)
	if err != nil {
		t.Fatal(err)
	}
	if _, err = s.DB.Exec(t.Context(), "UPDATE farms SET xp=$2, coins=50000 WHERE user_id=$1", user.ID, xpRequired(20)); err != nil {
		t.Fatal(err)
	}
	key := services.Digest([]byte(token))
	for _, cmd := range []farm.Command{{ID: "comprar", Type: "buy", Item: "galinha"}, {ID: "alojar", Type: "move", Object: "item-galinha", ShelterID: "base-curral"}} {
		if _, _, err = s.Farm(key, &cmd, now); err != nil {
			t.Fatal(err)
		}
	}
	s.DB.Close()
	s, err = openStore(path)
	if err != nil {
		t.Fatal(err)
	}
	defer s.DB.Close()
	collect := farm.Command{ID: "coleta", Type: "collect", Object: "item-galinha"}
	for range 2 {
		f, _, err := s.Farm(key, &collect, now.Add(48*time.Hour))
		if err != nil || f.Products["ovo"] != 2 || f.Version != 4 {
			t.Fatal(err, f.Products, f.Version)
		}
	}
}
