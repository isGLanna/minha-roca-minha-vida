package platform

import (
	"context"
	"net/url"
	"os"
	"testing"

	"github.com/jackc/pgx/v5/pgxpool"

	"terreno/apps/backend/src/identifier"
)

func isolatedTestDSN(t *testing.T) string {
	t.Helper()
	base := os.Getenv("ROCA_TEST_DATABASE_URL")
	if base == "" {
		t.Skip("configure ROCA_TEST_DATABASE_URL para testar PostgreSQL real")
	}
	ctx := context.Background()
	admin, err := pgxpool.New(ctx, base)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(admin.Close)
	schema := "roca_test_" + identifier.Hex(8)
	if _, err = admin.Exec(ctx, "CREATE SCHEMA "+schema); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		if _, err := admin.Exec(ctx, "DROP SCHEMA "+schema+" CASCADE"); err != nil {
			t.Error(err)
		}
	})
	u, err := url.Parse(base)
	if err != nil {
		t.Fatal(err)
	}
	q := u.Query()
	q.Set("search_path", schema)
	u.RawQuery = q.Encode()
	return u.String()
}

func newTestDatabase(t *testing.T) (*store, string) {
	t.Helper()
	dsn := isolatedTestDSN(t)
	s, err := openStore(dsn)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(s.DB.Close)
	return s, dsn
}

func testStore(t *testing.T) *store { t.Helper(); s, _ := newTestDatabase(t); return s }
