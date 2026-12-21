package platform

import (
	"context"
	"strconv"
	"testing"
	"time"

	"terreno/apps/backend/src/services"
	farm "terreno/farm/server/game"
	"terreno/farm/server/game/terrain"
)

func TestGrowthOnFullCellReturnsAdultToInventory(t *testing.T) {
	s := testStore(t)
	now := time.Now().UTC()
	u, token, err := s.Register("Ana", "crescimento@example.test", "senha-segura", now)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := s.DB.Exec(context.Background(), `UPDATE farms SET inventory=inventory || '{"bezerro":1,"galinha":3}'::jsonb WHERE user_id=$1`, u.ID); err != nil {
		t.Fatal(err)
	}
	key := services.Digest([]byte(token))
	// As três galinhas bloqueiam a coluna do meio. Nenhum retângulo
	// de dois nonos cabe nesta célula, mesmo com cinco nonos livres.
	for i, slot := range []int{4, 5, 8, 11} {
		kind := "galinha"
		if i == 0 {
			kind = "bezerro"
		}
		c := farm.Command{ID: "colocar-" + strconv.Itoa(i), Type: "place", Item: kind, Col: address(-1), Row: address(-1), Slot: address(slot)}
		if _, _, err := s.Farm(key, &c, now); err != nil {
			t.Fatal(err)
		}
	}
	saved, err := s.FarmByUserID(u.ID)
	if err != nil {
		t.Fatal(err)
	}
	due := objectByID(t, saved, "item-bezerro").GrowAt
	if due == nil {
		t.Fatal("prazo de crescimento ausente")
	}
	_, renewed, err := s.Login(u.Email, "senha-segura", *due)
	if err != nil {
		t.Fatal(err)
	}
	if _, _, err := s.Farm(services.Digest([]byte(renewed)), nil, *due); err != nil {
		t.Fatal(err)
	}
	got, err := s.FarmByUserID(u.ID)
	if err != nil || got.Inventory["vaca"] != 1 || got.Inventory["bezerro"] != 0 || got.Inventory["galinha"] != 3 || len(got.Objects) != len(saved.Objects)-1 {
		t.Fatal(got.Inventory, err)
	}
	for _, o := range got.Objects {
		if o.Kind == "vaca" || o.Kind == "bezerro" {
			t.Fatal("o adulto não cabe no terreno", o)
		}
		if o.Kind == "galinha" && o.Slot != objectByID(t, saved, o.ID).Slot {
			t.Fatal("posição da vizinha alterada", o)
		}
	}
}

func TestFootprintAgreement(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	for _, kind := range []string{"galinha", "galinha-branca", "porco", "carneiro", "vaca", "nelore", "holandesa", "boi", "cavalo", "egua", "pintinho", "bezerro", "potro", "leitao", "cordeiro", "macieira"} {
		for anchor := -1; anchor <= 13; anchor++ {
			var area uint64
			if err := s.DB.QueryRow(ctx, "SELECT farm_footprint($1,$2)", kind, anchor).Scan(&area); err != nil {
				t.Fatal(err)
			}
			if want := terrain.Footprint(kind, anchor); area != want {
				t.Fatalf("%s em %d, banco=%d, servidor=%d", kind, anchor, area, want)
			}
		}
	}
	for _, slot := range []int{4, 5, 6, 9} {
		var valid bool
		err := s.DB.QueryRow(ctx, `SELECT valid_farm_layout('[]', jsonb_build_array(
			'{"id":"c","col":0,"row":0,"kind":"cavalo","slot":4,"blocking":false,"quantity":1}'::jsonb,
			jsonb_build_object('id','g','col',0,'row',0,'kind','galinha','slot',$1::integer,'blocking',false,'quantity',1)
		), 0,0,0,0)`, slot).Scan(&valid)
		if err != nil || valid != (slot > 5) {
			t.Fatal(slot, valid, err)
		}
	}
}
