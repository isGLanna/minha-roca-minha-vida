package platform

import (
	"context"
	"flag"
	"log"
	"net/http"
	"os"
	"sync"
	"time"

	"github.com/jackc/pgx/v5"

	"terreno/apps/backend/src/controllers"
	"terreno/apps/backend/src/infra"
	"terreno/apps/backend/src/model"
	"terreno/apps/backend/src/repositories"
	farm "terreno/farm/server/game"
	"terreno/farm/server/storage"
)

type User = model.User
type store struct{ *repositories.Store }

func openStore(dsn string) (*store, error) {
	repo, err := controllers.OpenStore(dsn, migrations(), func(ctx context.Context, tx pgx.Tx, id string, now time.Time) error {
		return storage.Insert(ctx, tx, id, farm.New(now))
	})
	if err != nil {
		return nil, err
	}
	return &store{repo}, nil
}

type app struct {
	store     *store
	secure    bool
	now       func() time.Time
	invite    sendInvite
	mu        sync.Mutex
	clients   map[*peer]struct{}
	farmLocks [64]sync.Mutex
	work      sync.Map
}

func newApp(s *store, secure bool) *app {
	return &app{store: s, secure: secure, now: func() time.Time { return time.Now().UTC() }, clients: make(map[*peer]struct{})}
}

func (a *app) sameOrigin(r *http.Request) bool { return controllers.SameOrigin(r, a.secure) }

func (a *app) options() controllers.Options {
	return controllers.Options{
		Now:            func() time.Time { return a.now() },
		Routes:         func(m *http.ServeMux) { a.farmRoutes(m); a.registerPaymentRoutes(m) },
		SessionRevoked: a.revoke,
		BuiltinPaths:   map[string]string{"minha-roca": "#fazenda"},
	}
}

func (a *app) revoke(key string) {
	a.mu.Lock()
	defer a.mu.Unlock()
	for peer := range a.clients {
		if peer.key == key {
			a.drop(peer)
		}
	}
}

func (a *app) close() {
	a.mu.Lock()
	defer a.mu.Unlock()
	for peer := range a.clients {
		a.drop(peer)
	}
}

func dbContext() (context.Context, context.CancelFunc) {
	return context.WithTimeout(context.Background(), 10*time.Second)
}

// Setup conecta a extensão agrícola ao servidor HTTP da plataforma.
func Setup() controllers.Setup {
	legacy := flag.String("legacy-bbolt", "", "Arquivo bbolt obrigatório para importação antes de servir")
	return func(dsn string, secure bool) (*repositories.Store, controllers.Options, func(), error) {
		s, err := openStore(dsn)
		if err != nil {
			return nil, controllers.Options{}, nil, err
		}
		if err = importLegacyFile(s, *legacy); err != nil {
			s.DB.Close()
			return nil, controllers.Options{}, nil, err
		}
		a := newApp(s, secure)
		a.invite = infra.SMTPInvites(invitation)
		return s.Store, a.options(), a.close, nil
	}
}

func importLegacyFile(s *store, source string) error {
	if source == "" {
		source = os.Getenv("LEGACY_BBOLT_PATH")
		if source == "" {
			source = "dados/roca.db"
		}
		if _, err := os.Stat(source); os.IsNotExist(err) {
			return nil
		} else if err != nil {
			return err
		}
	}
	result, err := s.ImportLegacy(context.Background(), source)
	if err != nil {
		return err
	}
	log.Printf("importação bbolt: já aplicada=%t contas=%d sessões=%d recibos=%d", result.AlreadyImported, result.Users, result.Sessions, result.Receipts)
	return nil
}
