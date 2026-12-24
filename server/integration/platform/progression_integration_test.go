package platform

import (
	"testing"

	"terreno/farm/server/game/progression"
	"terreno/farm/server/storage"
)

func TestProgressionUpgrade(t *testing.T) {
	s := testStore(t)
	ctx := t.Context()
	tx, err := s.DB.Begin(ctx)
	if err != nil {
		t.Fatal(err)
	}
	defer tx.Rollback(ctx)
	if _, err := tx.Exec(ctx, `CREATE TEMP TABLE farms AS
 SELECT x AS original, x AS xp FROM generate_series(0, 330000, 317) x
 UNION ALL SELECT x,x FROM unnest(ARRAY[0,182,322709,322710,322711]) x`); err != nil {
		t.Fatal(err)
	}
	if err := storage.UpgradeProgression(ctx, tx); err != nil {
		t.Fatal(err)
	}
	rows, err := tx.Query(ctx, "SELECT original,xp FROM farms")
	if err != nil {
		t.Fatal(err)
	}
	defer rows.Close()
	for rows.Next() {
		var original, xp int
		if err := rows.Scan(&original, &xp); err != nil {
			t.Fatal(err)
		}
		if want := progression.ConvertXP(original); xp != want {
			t.Fatalf("%d XP migrados para %d, esperado %d", original, xp, want)
		}
	}
	if err := rows.Err(); err != nil {
		t.Fatal(err)
	}
}
