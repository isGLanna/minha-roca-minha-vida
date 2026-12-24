package platform

import (
	"context"
	"encoding/json"
	"path/filepath"
	"reflect"
	"terreno/apps/backend/src/repositories"
	"testing"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	bolt "go.etcd.io/bbolt"

	"terreno/apps/backend/src/identifier"

	"terreno/apps/backend/src/model"

	"terreno/apps/backend/src/services"
	farm "terreno/farm/server/game"
	"terreno/farm/server/storage"
)

func TestHarvestWindowUpgrade(t *testing.T) {
	ctx := t.Context()
	db, err := pgxpool.New(ctx, isolatedTestDSN(t))
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	tx, err := db.Begin(ctx)
	if err != nil {
		t.Fatal(err)
	}
	defer tx.Rollback(ctx)
	_, err = tx.Exec(ctx, `CREATE TEMP TABLE farms(user_id int, plots jsonb);
	INSERT INTO farms VALUES(1,jsonb_build_array(
	  jsonb_build_object('plantedAt', now()-interval '1 hour','readyAt',now(),'rotAt',now()+interval '3 hours'),
	  jsonb_build_object('plantedAt', now()-interval '5 hours','readyAt',now()-interval '4 hours','rotAt',now()-interval '1 hour'),
	  jsonb_build_object('plantedAt', now()-interval '2 days','readyAt',now(),'rotAt',now()+interval '1 day'),
	  '{"crop":null}'::jsonb));`)
	if err != nil {
		t.Fatal(err)
	}
	for pass := 0; pass < 2; pass++ {
		tag, err := tx.Exec(ctx, storage.HarvestWindowSQL)
		if err != nil || tag.RowsAffected() != int64(1-pass) {
			t.Fatal(tag, err)
		}
	}
	var valid bool
	err = tx.QueryRow(ctx, `SELECT (plots#>>'{0,rotAt}')::timestamptz=now()+interval '12 hours'
	AND (plots#>>'{1,rotAt}')::timestamptz=now()-interval '1 hour'
	AND (plots#>>'{2,rotAt}')::timestamptz=now()+interval '48 hours'
	AND plots->3='{"crop":null}'::jsonb FROM farms`).Scan(&valid)
	if err != nil || !valid {
		t.Fatal(valid, err)
	}
}

func TestLegacyImportPreservesLoginSessionAndProgress(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	now := time.Now().UTC().Truncate(time.Microsecond)
	path := filepath.Join(t.TempDir(), "original.db")
	db, err := bolt.Open(path, 0600, nil)
	if err != nil {
		t.Fatal(err)
	}
	u := User{ID: "aabbccdd00112233445566778899abcd", Name: "Lua", Email: "lua@example.test"}
	token := identifier.Hex(32)
	tokenHash := services.Digest([]byte(token))
	salt := []byte("0123456789abcdef")
	hash, err := services.PasswordKey("senha-original", salt, services.PasswordIterations)
	if err != nil {
		t.Fatal(err)
	}
	oldCommand := farm.Command{ID: "old", Type: "harvest", Plot: address(1)}
	raw, _ := json.Marshal(oldCommand)
	f := farm.New(now)
	f.Coins, f.XP, f.Version = 91, 49, 8
	f.Plots[1] = farm.Plot{ID: 1}
	f.Avatar = farm.Avatar{Skin: "escura", Shirt: "azul", Hat: "pano"}
	// O formato de origem antecede as chaves greenCoins e inventory.
	farmJSON := map[string]any{"coins": f.Coins, "xp": f.XP, "version": f.Version, "plots": f.Plots, "avatar": f.Avatar}
	err = db.Update(func(tx *bolt.Tx) error {
		for _, name := range []string{"accounts_v1", "email_index_v1", "farms_v1", "sessions_v1"} {
			if _, err := tx.CreateBucket([]byte(name)); err != nil {
				return err
			}
		}
		put := func(bucket, key string, v any) error {
			data, err := json.Marshal(v)
			if err != nil {
				return err
			}
			return tx.Bucket([]byte(bucket)).Put([]byte(key), data)
		}
		if err := put("accounts_v1", u.ID, LegacyAccount{User: u, Salt: salt, Hash: hash, Iterations: services.PasswordIterations}); err != nil {
			return err
		}
		if err := tx.Bucket([]byte("email_index_v1")).Put([]byte(u.Email), []byte(u.ID)); err != nil {
			return err
		}
		if err := put("farms_v1", u.ID, map[string]any{"Farm": farmJSON, "Recent": []LegacyReceipt{{ID: oldCommand.ID, Digest: services.Digest(raw)}}}); err != nil {
			return err
		}
		return put("sessions_v1", tokenHash, model.Session{UserID: u.ID, Expires: now.Add(time.Hour)})
	})
	if err != nil {
		t.Fatal(err)
	}
	if err := db.Close(); err != nil {
		t.Fatal(err)
	}
	report, err := s.ImportLegacy(ctx, path)
	if err != nil || report.Users != 1 || report.Receipts != 1 || report.Sessions != 1 {
		t.Fatal(report, err)
	}
	profile, _, err := s.Identify(tokenHash, now)
	if err != nil || profile.ID == u.ID || profile.Email != u.Email {
		t.Fatal(profile, err)
	}
	var version int
	if err := s.DB.QueryRow(ctx, "SELECT uuid_extract_version(user_id) FROM legacy_user_ids WHERE legacy_id=$1 AND user_id=$2", u.ID, profile.ID).Scan(&version); err != nil || version != 7 {
		t.Fatal(version, err)
	}
	_, newToken, err := s.Login(u.Email, "senha-original", now)
	if err != nil {
		t.Fatal(err)
	}
	restored, _, err := s.Farm(tokenHash, &oldCommand, now)
	if err != nil || restored.Coins != 91 || restored.GreenCoins != 5 || restored.Version != 8 || restored.XP != 159 || restored.Avatar != f.Avatar || restored.Inventory == nil || restored.Plots[1].Crop != nil {
		t.Fatal(restored, err)
	}
	key := services.Digest([]byte(newToken))
	if _, err := s.DB.Exec(ctx, "UPDATE farms SET coins=$2 WHERE user_id=$1", profile.ID, testShopItem("galinha-branca").Price); err != nil {
		t.Fatal(err)
	}
	purchase, _, err := s.Farm(key, &farm.Command{ID: "compra", Type: "buy", Item: "galinha-branca"}, now)
	if err != nil {
		t.Fatal(err)
	}
	if err := s.Revoke(tokenHash, now); err != nil {
		t.Fatal(err)
	}
	report, err = s.ImportLegacy(ctx, path)
	if err != nil || !report.AlreadyImported {
		t.Fatal(report, err)
	}
	if _, _, err := s.Identify(tokenHash, now); err == nil {
		t.Fatal("sessão revogada reapareceu")
	}
	current, _, err := s.Farm(key, nil, now)
	if err != nil || current.Version != purchase.Version || current.Inventory["galinha-branca"] != 1 || current.Inventory["gasolina"] != 0 {
		t.Fatal(current, err)
	}
	// Uma nova origem com a mesma identidade legada precisa de reconciliação explícita.
	changed, err := bolt.Open(path, 0600, nil)
	if err != nil {
		t.Fatal(err)
	}
	err = changed.Update(func(tx *bolt.Tx) error {
		timeout, err := json.Marshal(model.Session{UserID: u.ID, Expires: now.Add(2 * time.Hour)})
		if err != nil {
			return err
		}
		return tx.Bucket([]byte("sessions_v1")).Put([]byte(tokenHash), timeout)
	})
	if err != nil {
		t.Fatal(err)
	}
	if err := changed.Close(); err != nil {
		t.Fatal(err)
	}
	if _, err = s.ImportLegacy(ctx, path); err == nil {
		t.Fatal("cópia divergente foi aceita")
	}
	if _, _, err = s.Identify(tokenHash, now); err == nil {
		t.Fatal("sessão revogada reapareceu")
	}
}

func TestUpgradeTerrenoV1(t *testing.T) {
	ctx := context.Background()
	dsn := isolatedTestDSN(t)
	old, err := pgxpool.New(ctx, dsn)
	if err != nil {
		t.Fatal(err)
	}
	defer old.Close()
	if _, err := old.Exec(ctx, InitialSQL()); err != nil {
		t.Fatal(err)
	}
	if _, err := old.Exec(ctx, "CREATE TABLE schema_migrations(version integer PRIMARY KEY, applied_at timestamptz DEFAULT now()); INSERT INTO schema_migrations(version) VALUES(1)"); err != nil {
		t.Fatal(err)
	}
	now := time.Now().UTC().Truncate(time.Microsecond)
	ready := now.Add(-34 * time.Hour)
	var userID string
	err = old.QueryRow(ctx, "INSERT INTO users(name,email,salt,password_hash,password_iterations) VALUES ('Ana','a@teste.local',$1,$2,600000) RETURNING id::text", make([]byte, 16), make([]byte, 32)).Scan(&userID)
	if err != nil {
		t.Fatal(err)
	}
	tokenHash := services.Digest([]byte(identifier.Hex(32)))
	if _, err := old.Exec(ctx, "INSERT INTO sessions VALUES($1,$2,$3)", tokenHash, userID, now.Add(time.Hour)); err != nil {
		t.Fatal(err)
	}
	oldPlots := make([]map[string]any, 12)
	for i := range oldPlots {
		oldPlots[i] = map[string]any{"id": i, "crop": nil, "readyAt": nil}
	}
	oldPlots[4] = map[string]any{"id": 4, "crop": "milho", "readyAt": ready}
	if _, err := old.Exec(ctx, "INSERT INTO farms(user_id,coins,green_coins,xp,version,plots,avatar,inventory) VALUES($1,37,8,9,11,$2,$3,$4)", userID, oldPlots, farm.Avatar{Skin: "escura", Shirt: "azul", Hat: "pano"}, map[string]int{"estabulo": 3, "cenoura": 2}); err != nil {
		t.Fatal(err)
	}
	s, err := openStore(dsn)
	if err != nil {
		t.Fatal(err)
	}
	defer s.DB.Close()
	f, _, err := s.Farm(tokenHash, nil, now)
	if err != nil {
		t.Fatal(err)
	}
	p := f.Plots[4]
	if f.Bounds != testInitialBounds || len(f.Plots) != 12 || p.Col != 0 || p.Row != 1 || !p.ReadyAt.Equal(ready) || !p.RotAt.Equal(ready.Add(32*time.Hour)) || p.Stage != "rotten" || f.GreenCoins != 8 || f.Coins != 37 || f.XP != 27 || f.Version != 11 || f.Inventory["cenoura"] != 2 {
		t.Fatal(f)
	}
	stables := map[string]int{}
	for _, o := range f.Objects {
		if o.Kind == "estabulo" {
			stables[o.ID] = o.Quantity
		}
	}
	if stables["base-estabulo"] != 1 || stables["item-estabulo"] != 3 {
		t.Fatal(stables)
	}
	if _, err := s.DB.Exec(ctx, "UPDATE farms SET plots=jsonb_set(plots,'{1,col}','0') WHERE user_id=$1", userID); err == nil {
		t.Fatal("banco aceitou sobreposição de lotes")
	}
	cleaned, _, err := s.Farm(tokenHash, &farm.Command{Type: "clear", ID: "limpa", Plot: address(4)}, now)
	if err != nil || cleaned.Plots[4].Stage != "empty" || cleaned.Coins != 37 {
		t.Fatal(cleaned, err)
	}
	again, err := openStore(dsn)
	if err != nil {
		t.Fatal(err)
	}
	defer again.DB.Close()
	reloaded, _, err := again.Farm(tokenHash, nil, now)
	if err != nil || reloaded.Version != 12 || reloaded.Plots[4].Crop != nil || len(reloaded.Objects) != 6 {
		t.Fatal(reloaded, err)
	}
}

func TestMigracaoTerrenoV7(t *testing.T) {
	ctx := context.Background()
	dsn := isolatedTestDSN(t)
	db, err := pgxpool.New(ctx, dsn)
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	for _, sql := range []string{InitialSQL(), storage.WorldSQL, storage.ProductionSQL, FriendsSQL, storage.SoilSQL, storage.PrizesSQL,
		"CREATE TABLE schema_migrations(version integer PRIMARY KEY, applied_at timestamptz DEFAULT now()); INSERT INTO schema_migrations(version) SELECT generate_series(1,7)"} {
		if _, err := db.Exec(ctx, sql); err != nil {
			t.Fatal(err)
		}
	}
	now := time.Now().UTC()
	legacy := farm.New(now)
	legacy.Plots[0].Col, legacy.Plots[0].Row = 6, -3
	legacy.Plots[0].Fertilized = true
	legacy.Objects[2].Col, legacy.Objects[2].Row = -3, 5
	legacy.Inventory["cenoura"] = 7
	cases := []struct {
		name          string
		before, after farm.Bounds
	}{
		{"original", farm.Bounds{MinCol: -4, MaxCol: 7, MinRow: -4, MaxRow: 6}, testInitialBounds},
		{"recente", farm.Bounds{MinCol: -3, MaxCol: 6, MinRow: -3, MaxRow: 5}, testInitialBounds},
		{"ampliada", farm.Bounds{MinCol: -4, MaxCol: 8, MinRow: -3, MaxRow: 5}, farm.Bounds{MinCol: -4, MaxCol: 9, MinRow: -3, MaxRow: 6}},
		{"maxima", farm.Bounds{MinCol: -3, MaxCol: 60, MinRow: -3, MaxRow: 60}, farm.Bounds{MinCol: -3, MaxCol: 60, MinRow: -3, MaxRow: 60}},
	}
	for _, tc := range cases {
		var id string
		if err := db.QueryRow(ctx, "INSERT INTO users(name,email,salt,password_hash,password_iterations) VALUES ('Ana',$1,$2,$3,600000) RETURNING id::text", tc.name+"@example.test", make([]byte, 16), make([]byte, 32)).Scan(&id); err != nil {
			t.Fatal(err)
		}
		b := tc.before
		if _, err := db.Exec(ctx, `INSERT INTO farms(user_id,coins,green_coins,xp,version,plots,avatar,inventory,objects,min_col,max_col,min_row,max_row,level_prizes)
			VALUES ($1,40,5,0,1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`, id, legacy.Plots, legacy.Avatar, legacy.Inventory, legacy.Objects, b.MinCol, b.MaxCol, b.MinRow, b.MaxRow, legacy.LevelPrizes); err != nil {
			t.Fatal(err)
		}
		if _, err := db.Exec(ctx, "INSERT INTO sessions VALUES ($1,$2,$3)", tc.name, id, now.Add(time.Hour)); err != nil {
			t.Fatal(err)
		}
	}
	s, err := openStore(dsn)
	if err != nil {
		t.Fatal(err)
	}
	defer s.DB.Close()
	legacy.RefreshStages(now)
	for _, tc := range cases {
		f, _, err := s.Farm(tc.name, nil, now)
		if err != nil || f.Bounds != tc.after {
			t.Fatal(tc.name, f.Bounds, err)
		}
		if tc.after == testInitialBounds {
			if f.Plots[0].Col != 5 || f.Plots[0].Row != -2 || f.Objects[2].Col != -2 || f.Objects[2].Row != 5 {
				t.Fatal(tc.name, f.Plots[0], f.Objects[2])
			}
			f.Plots[0].Col, f.Plots[0].Row = 6, -3
			f.Objects[2].Col, f.Objects[2].Row = -3, 5
		}
		f.Bounds = legacy.Bounds
		if !reflect.DeepEqual(f, legacy) {
			t.Fatal("perda de dados", tc.name, f, legacy)
		}
	}
	if _, err := db.Exec(ctx, "UPDATE farms SET max_col=6 WHERE min_col=-2"); err == nil {
		t.Fatal("banco aceitou largura ímpar")
	}
}

func TestMigrarXPDeV5(t *testing.T) {
	ctx := context.Background()
	dsn := isolatedTestDSN(t)
	db, err := pgxpool.New(ctx, dsn)
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	for _, sql := range []string{InitialSQL(), storage.WorldSQL, storage.ProductionSQL, FriendsSQL, storage.SoilSQL,
		"CREATE TABLE schema_migrations(version integer PRIMARY KEY, applied_at timestamptz DEFAULT now()); INSERT INTO schema_migrations(version) VALUES(1),(2),(3),(4),(5)"} {
		if _, err = db.Exec(ctx, sql); err != nil {
			t.Fatal(err)
		}
	}
	now := time.Now().UTC()
	old := &store{&repositories.Store{DB: db}}
	var id string
	if err = db.QueryRow(ctx, "INSERT INTO users(name,email,salt,password_hash,password_iterations) VALUES('Lia','lia@example.test',$1,$2,600000) RETURNING id::text", make([]byte, 16), make([]byte, 32)).Scan(&id); err != nil {
		t.Fatal(err)
	}
	key := services.Digest([]byte(identifier.Hex(32)))
	if _, err = db.Exec(ctx, "INSERT INTO sessions VALUES($1,$2,$3)", key, id, now.Add(time.Hour)); err != nil {
		t.Fatal(err)
	}
	// 49 XP antigos representam 24/25 do segundo nível.
	move := farm.Command{ID: "antes", Type: "move", Plot: address(1), Col: address(0), Row: address(-1)}
	initial := farm.New(now)
	// A versão 5 entregava o segundo lote com feijão maduro.
	initial.Plots[1].Crop = address("feijao")
	initial.Plots[1].PlantedAt = address(now.Add(-12 * time.Hour))
	initial.Plots[1].ReadyAt = &now
	initial.Plots[1].RotAt = address(now.Add(6 * time.Hour))
	if err = initial.Apply(move, now); err != nil {
		t.Fatal(err)
	}
	if _, err = db.Exec(ctx, `INSERT INTO farms(user_id,coins,green_coins,xp,version,plots,avatar,inventory,objects)
		VALUES($1,40,5,49,2,$2,$3,'{"gasolina":1}',$4)`, id, initial.Plots, initial.Avatar, initial.Objects); err != nil {
		t.Fatal(err)
	}
	data, err := json.Marshal(move)
	if err != nil {
		t.Fatal(err)
	}
	if _, err = db.Exec(ctx, "INSERT INTO farm_commands VALUES($1,$2,$3)", id, move.ID, services.Digest(data)); err != nil {
		t.Fatal(err)
	}
	for range 2 {
		s, err := openStore(dsn)
		if err != nil {
			t.Fatal(err)
		}
		f, _, err := s.Farm(key, &move, now)
		s.DB.Close()
		if err != nil || f.XP != 159 || farm.LevelForXP(f.XP) != 3 || f.Version != 2 || f.GreenCoins != 5 || len(f.Inventory) != 1 || f.Inventory["gasolina"] != 1 || f.LevelPrizes == nil || len(f.LevelPrizes) != 0 {
			t.Fatal(f, err)
		}
	}
	f, _, err := old.Farm(key, &farm.Command{Type: "harvest", Plot: address(1), ID: "depois"}, now)
	// A colheita do feijão preserva o nível até o próximo marco.
	if err != nil || f.XP != 159+testShopItem("feijao").XP || farm.LevelForXP(f.XP) != 3 || f.Inventory["gasolina"] != 1 || f.GreenCoins != 5 {
		t.Fatal(f, err)
	}
	checkPrizesIntegration(t, f)
	f.AwardXP(xpRequired(4) - f.XP)
	checkPrizesIntegration(t, f, 4)
}

func TestUpgradeProducaoV2(t *testing.T) {
	ctx := context.Background()
	dsn := isolatedTestDSN(t)
	db, err := pgxpool.New(ctx, dsn)
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	for _, sql := range []string{InitialSQL(), storage.WorldSQL, "CREATE TABLE schema_migrations(version integer PRIMARY KEY, applied_at timestamptz DEFAULT now()); INSERT INTO schema_migrations(version) VALUES(1),(2)"} {
		if _, err := db.Exec(ctx, sql); err != nil {
			t.Fatal(err)
		}
	}
	var userID string
	err = db.QueryRow(ctx, "INSERT INTO users(name,email,salt,password_hash,password_iterations) VALUES('Lia','lia@teste.local',$1,$2,600000) RETURNING id::text", make([]byte, 16), make([]byte, 32)).Scan(&userID)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Now().UTC()
	old := farm.New(now)
	for i := range old.Objects {
		old.Objects[i].Production = nil
	}
	old.Inventory["galinha"] = 3
	old.Inventory["macieira"] = 5
	old.Objects = append(old.Objects,
		farm.WorldObject{ID: "item-macieira", Kind: "macieira", Col: -1, Row: 5, Blocking: true, Quantity: 5},
		farm.WorldObject{ID: "item-galinha", Kind: "galinha", Col: 3, Row: 4, Quantity: 3},
	)
	if _, err := db.Exec(ctx, "INSERT INTO farms(user_id,coins,green_coins,xp,version,plots,avatar,inventory,objects) VALUES ($1,34,7,9,15,$2,$3,$4,$5)", userID, old.Plots, old.Avatar, old.Inventory, old.Objects); err != nil {
		t.Fatal(err)
	}
	key := services.Digest([]byte(identifier.Hex(32)))
	if _, err := db.Exec(ctx, "INSERT INTO sessions VALUES($1,$2,$3)", key, userID, now.Add(time.Hour)); err != nil {
		t.Fatal(err)
	}
	s, err := openStore(dsn)
	if err != nil {
		t.Fatal(err)
	}
	defer s.DB.Close()
	now = time.Now().UTC()
	f, _, err := s.Farm(key, nil, now)
	if err != nil {
		t.Fatal(err)
	}
	var hens []string
	placed := 0
	for _, obj := range f.Objects {
		if obj.Kind == "galinha" {
			p := obj.Production
			if obj.Quantity != 1 || p == nil || p.Quantity != 1 || p.Coins != 18 || p.XP != 1 || p.ReadyAt.After(now) {
				t.Fatal("produção individual da galinha migrada", obj)
			}
			hens = append(hens, obj.ID)
		}
		if obj.Kind == "macieira" && obj.ID != "base-macieira" {
			placed += obj.Quantity
			if obj.Quantity != 1 {
				t.Fatal("árvore ainda agrupada", obj)
			}
		}
	}
	if placed != 5 || f.Inventory["macieira"] != 5 || len(hens) != 3 || len(f.Objects) != 13 {
		t.Fatal("A migração não individualizou o pomar e as galinhas", f.Objects, f.Inventory)
	}
	// A abertura agenda a primeira cria para o par de galinhas migradas.
	if f.Version != 16 || f.Products == nil || f.Coins != 34 || f.Inventory["galinha"] != 3 {
		t.Fatal(f)
	}
	for _, id := range hens {
		c := farm.Command{ID: "coleta-" + id, Type: "collect", Object: id}
		f, _, err = s.Farm(key, &c, now)
		if err != nil {
			t.Fatal(err)
		}
	}
	if f.Products["ovo"] != 3 || f.Coins != 88 || f.XP != 30 || f.GreenCoins != 7 {
		t.Fatal(f)
	}
	again, err := openStore(dsn)
	if err != nil {
		t.Fatal(err)
	}
	defer again.DB.Close()
	c := farm.Command{ID: "antes-da-hora", Type: "collect", Object: "item-galinha"}
	if _, _, err = again.Farm(key, &c, now); err == nil || normalizedError(err, "").Code != "production_wait" {
		t.Fatal(err)
	}
}

func TestMigracaoSoloV4(t *testing.T) {
	ctx := context.Background()
	dsn := isolatedTestDSN(t)
	db, err := pgxpool.New(ctx, dsn)
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	for _, sql := range []string{InitialSQL(), storage.WorldSQL, storage.ProductionSQL, FriendsSQL,
		"CREATE TABLE schema_migrations(version integer PRIMARY KEY, applied_at timestamptz DEFAULT now()); INSERT INTO schema_migrations(version) VALUES(1),(2),(3),(4)"} {
		if _, err := db.Exec(ctx, sql); err != nil {
			t.Fatal(err)
		}
	}
	now := time.Now().UTC()
	var u User
	err = db.QueryRow(ctx, "INSERT INTO users(name,email,salt,password_hash,password_iterations) VALUES ('Ana','ana@example.test',$1,$2,600000) RETURNING id::text", make([]byte, 16), make([]byte, 32)).Scan(&u.ID)
	if err != nil {
		t.Fatal(err)
	}
	key := services.Digest([]byte(identifier.Hex(32)))
	if _, err := db.Exec(ctx, "INSERT INTO sessions VALUES($1,$2,$3)", key, u.ID, now.Add(time.Hour)); err != nil {
		t.Fatal(err)
	}
	initial := farm.New(now)
	if _, err := db.Exec(ctx, "INSERT INTO farms(user_id,coins,green_coins,xp,version,plots,avatar,inventory,objects) VALUES ($1,40,5,0,1,$2,$3,$4,$5)", u.ID, initial.Plots, initial.Avatar, initial.Inventory, initial.Objects); err != nil {
		t.Fatal(err)
	}
	if _, err := db.Exec(ctx, `UPDATE farms SET min_col=-6,max_row=8,plots=(
		SELECT jsonb_agg(p-'fertilized'-'needsTilling' ORDER BY ord)
		FROM jsonb_array_elements(plots) WITH ORDINALITY AS cells(p,ord)) WHERE user_id=$1`, u.ID); err != nil {
		t.Fatal(err)
	}
	s, err := openStore(dsn)
	if err != nil {
		t.Fatal(err)
	}
	defer s.DB.Close()
	state, _, err := s.Farm(key, nil, now)
	if err != nil || state.Bounds != (farm.Bounds{MinCol: -6, MaxCol: 7, MinRow: -4, MaxRow: 9}) || state.Plots[2].Fertilized || state.Plots[2].NeedsTilling || state.Version != 1 {
		t.Fatal(state, err)
	}
	c := farm.Command{ID: "movimento", Type: "move", Object: "base-coqueiro", Col: address(-6), Row: address(8)}
	for range 2 {
		f, _, err := s.Farm(key, &c, now)
		if err != nil || f.Version != 2 {
			t.Fatal(f, err)
		}
		if o := objectByID(t, f, c.Object); o.Col != -6 || o.Row != 8 || !o.Production.ReadyAt.Equal(now) {
			t.Fatal(o)
		}
	}
	if _, err := db.Exec(ctx, `UPDATE farms SET plots=jsonb_set(plots,'{0,needsTilling}','true') WHERE user_id=$1`, u.ID); err == nil {
		t.Fatal("solo esgotado com cultura")
	}
}
