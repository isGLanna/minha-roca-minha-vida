package platform

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/gorilla/websocket"

	"terreno/apps/backend/src/problem"
	farm "terreno/farm/server/game"
)

func TestBrowserSessionAndRealtime(t *testing.T) {
	dir := t.TempDir()
	if err := os.WriteFile(filepath.Join(dir, "index.html"), []byte("fazenda"), 0600); err != nil {
		t.Fatal(err)
	}
	s := testStore(t)
	srv := httptest.NewServer(newApp(s, false).handler(dir))
	t.Cleanup(srv.Close)
	base := srv.URL
	request(t, "GET", base+"/", nil, nil, 200, nil)
	request(t, "GET", base+"/api/farm", nil, nil, 401, nil)
	var session struct {
		User *User `json:"user"`
	}
	request(t, "GET", base+"/api/session", nil, nil, 200, &session)
	if session.User != nil {
		t.Fatal(session)
	}
	var catalog struct{ Games []struct{ ID string } }
	request(t, "GET", base+"/api/games", nil, nil, 200, &catalog)
	if len(catalog.Games) != 1 || catalog.Games[0].ID != "minha-roca" {
		t.Fatal(catalog)
	}
	body := map[string]string{"name": "Lia", "email": "Lia@EXAMPLE.TEST", "password": "sementes-do-campo"}
	cookies := request(t, "POST", base+"/api/register", body, nil, 201, &session)
	if session.User == nil || session.User.Email != "lia@example.test" || len(cookies) != 1 {
		t.Fatal(session, cookies)
	}
	cookie := cookies[0]
	if !cookie.HttpOnly || cookie.SameSite != http.SameSiteLaxMode || cookie.MaxAge <= 0 {
		t.Fatal(cookie)
	}
	request(t, "POST", base+"/api/register", body, nil, 409, nil)
	request(t, "GET", base+"/api/session", nil, cookie, 200, &session)
	if session.User == nil || session.User.Name != "Lia" {
		t.Fatal(session)
	}
	target := "ws" + strings.TrimPrefix(base, "http") + "/ws"
	for _, example := range []struct {
		h      http.Header
		status int
	}{
		{http.Header{"Origin": {base}}, 401},
		{http.Header{"Origin": {"https://outra.example"}, "Cookie": {cookie.String()}}, 403},
	} {
		_, r, err := websocket.DefaultDialer.Dial(target, example.h)
		if err == nil || r == nil || r.StatusCode != example.status {
			t.Fatal(r, err)
		}
		r.Body.Close()
	}
	first, second := connect(t, base, cookie), connect(t, base, cookie)
	for _, ws := range []*websocket.Conn{first, second} {
		msg := receive[snapshot](t, ws)
		if msg.Type != "snapshot" || msg.Farm.Coins != 40 || msg.Farm.Plots[0].Crop == nil {
			t.Fatal(msg)
		}
	}
	berry := testShopItem("mirtilo")
	harvested := 40 + 10*berry.Reward
	cmd := farm.Command{ID: "a1", Type: "harvest", Plot: address(0)}
	for range 2 {
		send(t, first, cmd)
		for i, ws := range []*websocket.Conn{first, second} {
			msg := receive[snapshot](t, ws)
			if (i == 0) != (msg.RequestID == "a1") || msg.Farm.Version != 2 || msg.Farm.Coins != harvested || msg.Farm.XP != berry.XP {
				t.Fatal(msg)
			}
		}
	}
	send(t, first, farm.Command{ID: "a1", Type: "harvest", Plot: address(1)})
	if msg := receive[problem.Problem](t, first); msg.Code != "id_conflict" || msg.RequestID != "a1" {
		t.Fatal(msg)
	}
	avatar := farm.Avatar{Skin: "azul", Shirt: "azul", Hat: "pano", Face: "oculos", Sex: "feminino"}
	send(t, second, farm.Command{ID: "a2", Type: "customize", Avatar: &avatar})
	if msg := receive[snapshot](t, second); msg.Farm.Avatar != avatar {
		t.Fatal(msg)
	}
	if msg := receive[snapshot](t, first); msg.Farm.Version != 3 {
		t.Fatal(msg)
	}
	send(t, second, farm.Command{ID: "preparo", Type: "till", Col: address(0), Row: address(0)})
	for _, ws := range []*websocket.Conn{first, second} {
		if msg := receive[snapshot](t, ws); msg.Farm.Plots[0].NeedsTilling || msg.Farm.Version != 4 || len(msg.Farm.Plots) != 12 {
			t.Fatal(msg)
		}
	}
	send(t, second, farm.Command{ID: "a3", Type: "plant", Plot: address(0), Crop: "cenoura"})
	if msg := receive[snapshot](t, second); msg.Farm.Coins != harvested-testShopItem("cenoura").Price || msg.Farm.Plots[0].ReadyAt == nil {
		t.Fatal(msg)
	}
	receive[snapshot](t, first)
	send(t, first, farm.Command{ID: "a4", Type: "harvest", Plot: address(0)})
	if msg := receive[problem.Problem](t, first); msg.Code != "growing" {
		t.Fatal(msg)
	}
	request(t, "POST", base+"/api/logout", nil, cookie, 204, nil)
	if _, _, err := first.ReadMessage(); err == nil {
		t.Fatal("socket permaneceu ativo")
	}
	request(t, "GET", base+"/api/farm", nil, cookie, 401, nil)
	bad := map[string]string{"email": body["email"], "password": "senha-errada"}
	request(t, "POST", base+"/api/login", bad, nil, 401, nil)
	secondSession := request(t, "POST", base+"/api/login", body, nil, 200, &session)[0]
	if secondSession.Value == cookie.Value {
		t.Fatal("sessão reaproveitada")
	}
	var persisted snapshot
	request(t, "GET", base+"/api/farm", nil, secondSession, 200, &persisted)
	if persisted.Farm.Avatar != avatar || persisted.Farm.Version != 5 {
		t.Fatal(persisted)
	}
}
