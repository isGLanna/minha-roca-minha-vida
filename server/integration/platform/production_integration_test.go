package platform

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"terreno/apps/backend/src/services"
	farm "terreno/farm/server/game"
	"terreno/farm/server/storage"
)

func TestExistingAnimalCycles(t *testing.T) {
	s := testStore(t)
	ctx := t.Context()
	tx, err := s.DB.Begin(ctx)
	if err != nil {
		t.Fatal(err)
	}
	defer tx.Rollback(ctx)
	// A tabela temporária reproduz ciclos antigos sem depender do layout atual.
	if _, err = tx.Exec(ctx, `CREATE TEMP TABLE farms(objects jsonb) ON COMMIT DROP`); err != nil {
		t.Fatal(err)
	}
	for _, item := range farm.ShopCatalog().Items {
		if (item.Category != "animais" && item.Category != "arvores") || item.GrowSeconds == 0 {
			continue
		}
		if _, err = tx.Exec(ctx, `INSERT INTO farms SELECT jsonb_build_array(jsonb_build_object(
			'kind', $1::text, 'production', '{"coins":1,"quantity":2,"cooldownSeconds":30,"readyAt":"2026-12-13T11:00:00Z"}'::jsonb || jsonb_build_object('cooldownSeconds',$2::int)))`, item.ID, item.GrowSeconds); err != nil {
			t.Fatal(err)
		}
	}
	if _, err = tx.Exec(ctx, storage.AnimalCyclesSQL); err != nil {
		t.Fatal(err)
	}
	if _, err = tx.Exec(ctx, storage.ProducerRewardsSQL); err != nil {
		t.Fatal(err)
	}
	rows, err := tx.Query(ctx, "SELECT objects FROM farms")
	if err != nil {
		t.Fatal(err)
	}
	defer rows.Close()
	count := 0
	for rows.Next() {
		var objects []farm.WorldObject
		if err := rows.Scan(&objects); err != nil {
			t.Fatal(err)
		}
		item := testShopItem(objects[0].Kind)
		cycle := objects[0].Production
		if cycle.Coins != 2*item.Reward || cycle.CooldownSeconds != item.GrowSeconds || cycle.ReadyAt.Format(time.RFC3339) != "2026-12-13T11:00:00Z" {
			t.Fatal(item.ID, cycle)
		}
		count++
	}
	if rows.Err() != nil || count != 17 {
		t.Fatal(rows.Err(), count)
	}
}

func TestColetaWebSocketEConcorrencia(t *testing.T) {
	s, dsn := newTestDatabase(t)
	now := time.Now().UTC()
	_, token, err := s.Register("Lia", "lia@teste.local", "senha-segura", now)
	if err != nil {
		t.Fatal(err)
	}
	key := services.Digest([]byte(token))
	a := newApp(s, false)
	server := httptest.NewServer(a.handler(t.TempDir()))
	defer server.Close()
	cookie := &http.Cookie{Name: cookieName, Value: token}
	first := connect(t, server.URL, cookie)
	second := connect(t, server.URL, cookie)
	receive[snapshot](t, first)
	receive[snapshot](t, second)
	c := farm.Command{ID: "uma", Type: "collect", Object: "base-macieira"}
	send(t, first, c)
	result := receive[snapshot](t, first)
	other := receive[snapshot](t, second)
	if result.RequestID != c.ID || other.Farm.Products["maca"] != 1 || result.Farm.Coins != 120 || other.Farm.XP != 1 {
		t.Fatal(result, other)
	}
	send(t, first, c)
	if result = receive[snapshot](t, first); result.Farm.Version != 2 || result.Farm.Products["maca"] != 1 {
		t.Fatal(result)
	}
	receive[snapshot](t, second)
	first.Close()
	second.Close()
	ready := objectByID(t, result.Farm, "base-macieira").Production.ReadyAt
	reopened, err := openStore(dsn)
	if err != nil {
		t.Fatal(err)
	}
	defer reopened.DB.Close()
	results := make(chan error, 2)
	for _, id := range []string{"nova-1", "nova-2"} {
		go func() {
			_, _, err := reopened.Farm(key, &farm.Command{ID: id, Type: "collect", Object: c.Object}, ready)
			results <- err
		}()
	}
	accepted := 0
	for range 2 {
		err := <-results
		if err == nil {
			accepted++
		} else if normalizedError(err, "").Code != "production_wait" {
			t.Fatal(err)
		}
	}
	state, _, err := s.Farm(key, nil, ready)
	if err != nil || accepted != 1 || state.Products["maca"] != 2 || state.Coins != 200 || state.XP != 2 || state.Version != 3 {
		t.Fatal(state, accepted, err)
	}
}

func TestPomarPersisteQuadrantes(t *testing.T) {
	now := time.Now().UTC()
	s := testStore(t)
	u, token, err := s.Register("Lia", "pomarquad@example.test", "0123", now)
	if err != nil {
		t.Fatal(err)
	}
	key := services.Digest([]byte(token))
	for i, id := range []string{"base-mangueira", "base-coqueiro"} {
		cmd := farm.Command{ID: id, Type: "move", Object: id, Col: address(-2), Row: address(1), Slot: address(i + 1)}
		if _, _, err = s.Farm(key, &cmd, now); err != nil {
			t.Fatal(err)
		}
	}
	f, _, err := s.Farm(key, nil, now)
	if err != nil || objectByID(t, f, "base-coqueiro").Slot != 2 {
		t.Fatal(f, err)
	}
	if _, err := s.DB.Exec(context.Background(), `UPDATE farms SET objects=jsonb_set(objects,'{4,slot}','1') WHERE user_id=$1`, u.ID); err == nil {
		t.Fatal("SQL aceitou quadrantes duplicados")
	}
}
