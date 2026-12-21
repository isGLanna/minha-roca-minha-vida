package platform

import (
	"context"
	"testing"
	"time"

	"terreno/apps/backend/src/services"
	farm "terreno/farm/server/game"
)

func TestBirthOnConcurrentLogin(t *testing.T) {
	s := testStore(t)
	now := time.Now().UTC()
	user, token, err := s.Register("Lia", "crias@example.test", "senha-segura", now)
	if err != nil {
		t.Fatal(err)
	}
	key := services.Digest([]byte(token))
	if _, err = s.DB.Exec(context.Background(), `UPDATE farms SET inventory=inventory || '{"boi":1,"nelore":1}'::jsonb WHERE user_id=$1`, user.ID); err != nil {
		t.Fatal(err)
	}
	for _, kind := range []string{"boi", "nelore"} {
		_, _, err = s.Farm(key, &farm.Command{ID: kind, Type: "place", Item: kind}, now)
		if err != nil {
			t.Fatal(err)
		}
	}
	f, _, err := s.Farm(key, nil, now)
	if err != nil {
		t.Fatal(err)
	}
	due := objectByID(t, f, "item-nelore").BirthAt
	if due == nil {
		t.Fatal("prazo perdido")
	}
	_, renewed, err := s.Login(user.Email, "senha-segura", *due)
	if err != nil {
		t.Fatal(err)
	}
	key = services.Digest([]byte(renewed))
	errors := make(chan error, 2)
	for range 2 {
		go func() {
			_, _, err := s.Farm(key, nil, *due)
			errors <- err
		}()
	}
	for range 2 {
		if err := <-errors; err != nil {
			t.Error(err)
		}
	}
	loaded, err := s.FarmByUserID(user.ID)
	if err != nil || loaded.Inventory["bezerro"] != 1 || loaded.Version != f.Version+1 {
		t.Fatal(loaded, err)
	}
	if next := objectByID(t, loaded, "item-nelore").BirthAt; next == nil || !next.After(*due) {
		t.Fatal(next)
	}
	if len(loaded.YoungAnimals) != 1 || loaded.YoungAnimals[0].Adult != "nelore" {
		t.Fatal("raça da cria", loaded.YoungAnimals)
	}
	growth := loaded.YoungAnimals[0].GrowAt
	for _, cmd := range []farm.Command{
		{ID: "tirar-boi", Type: "removeObject", Object: "item-boi"},
		{ID: "colocar-cria", Type: "place", Item: "bezerro"},
		{ID: "guardar-cria", Type: "removeObject", Object: "item-bezerro"},
		{ID: "repor-cria", Type: "place", Item: "bezerro", Col: address(5), Row: address(5)},
	} {
		loaded, _, err = s.Farm(key, &cmd, due.Add(time.Minute))
		if err != nil || len(loaded.YoungAnimals) != 1 || !loaded.YoungAnimals[0].GrowAt.Equal(growth) {
			t.Fatal(cmd.ID, err, loaded.YoungAnimals)
		}
	}
	_, renewed, err = s.Login(user.Email, "senha-segura", growth)
	if err != nil {
		t.Fatal(err)
	}
	loaded, _, err = s.Farm(services.Digest([]byte(renewed)), nil, growth)
	if err != nil || loaded.Inventory["nelore"] != 2 || loaded.Inventory["bezerro"] != 0 || len(loaded.YoungAnimals) != 0 {
		t.Fatal(err, loaded.Inventory)
	}
	adult := objectByID(t, loaded, "item-bezerro")
	if adult.Kind != "nelore" || adult.GrowAt != nil || adult.Production == nil {
		t.Fatal(adult)
	}
}
