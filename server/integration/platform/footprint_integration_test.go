package platform

import (
	"context"
	"strconv"
	"testing"
	"time"

	"github.com/jackc/pgx/v5"
	"terreno/apps/backend/src/controllers"
	"terreno/apps/backend/src/services"
	farm "terreno/farm/server/game"
	"terreno/farm/server/game/terrain"
	"terreno/farm/server/storage"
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
		c := farm.Command{ID: "colocar-" + strconv.Itoa(i), Type: "place", Item: kind, Col: address(0), Row: address(-1), Slot: address(slot)}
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
			for rotation := 0; rotation < 4; rotation++ {
				var area uint64
				if err := s.DB.QueryRow(ctx, "SELECT farm_footprint($1,$2,$3)", kind, anchor, rotation).Scan(&area); err != nil {
					t.Fatal(err)
				}
				if want := terrain.Footprint(kind, anchor, rotation); area != want {
					t.Fatalf("%s em %d, banco=%d, servidor=%d", kind, anchor, area, want)
				}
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

func TestLegacyAnimalRotation(t *testing.T) {
	dsn := isolatedTestDSN(t)
	old, err := controllers.OpenStore(dsn, migrations()[:20], func(ctx context.Context, tx pgx.Tx, id string, now time.Time) error {
		f := farm.New(now)
		f.Objects = []farm.WorldObject{
			{ID: "edge", Kind: "cavalo", Col: 4, Row: 1, Slot: 11, Rotation: 3, Quantity: 1},
			{ID: "free", Kind: "egua", Col: 4, Row: 2, Slot: 4, Rotation: 1, Quantity: 1},
			{ID: "blocked", Kind: "vaca", Col: 4, Row: 3, Slot: 4, Rotation: 1, Quantity: 1},
			{ID: "neighbor", Kind: "galinha", Col: 4, Row: 3, Slot: 7, Quantity: 1},
		}
		return storage.Insert(ctx, tx, id, f)
	})
	if err != nil {
		t.Fatal(err)
	}
	u, _, err := old.Register("Ana", "rotation@example.test", "senha-segura", time.Now().UTC())
	old.DB.Close()
	if err != nil {
		t.Fatal(err)
	}
	current, err := openStore(dsn)
	if err != nil {
		t.Fatal(err)
	}
	defer current.DB.Close()
	f, err := current.FarmByUserID(u.ID)
	if err != nil {
		t.Fatal(err)
	}
	if len(f.Objects) != 4 || f.Objects[0].Rotation != 2 || f.Objects[1].Rotation != 1 || f.Objects[2].Rotation != 0 || f.Objects[3].Slot != 7 {
		t.Fatal(f.Objects)
	}
}
