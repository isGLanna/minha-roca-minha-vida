package platform

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	"github.com/gorilla/websocket"

	"terreno/apps/backend/src/model"
	"terreno/apps/backend/src/problem"
	"terreno/apps/backend/src/services"
	farm "terreno/farm/server/game"
)

func TestExpiracaoEValidacaoDeComandos(t *testing.T) {
	s := testStore(t)
	a := newApp(s, false)
	var elapsed atomic.Int64
	start := time.Now().UTC()
	a.now = func() time.Time { return start.Add(time.Duration(elapsed.Load())) }
	_, token, err := s.Register("Ana", "ana@teste.test", "1234", start)
	if err != nil {
		t.Fatal(err)
	}
	cookie := &http.Cookie{Name: cookieName, Value: token}
	server := httptest.NewServer(a.handler(t.TempDir()))
	defer server.Close()
	ws := connect(t, server.URL, cookie)
	receive[snapshot](t, ws)
	for _, raw := range []string{`{"id":"x","type":"harvest","plot":0,"coins":90}`, `null`, `{}{}`} {
		if err := ws.WriteMessage(websocket.TextMessage, []byte(raw)); err != nil {
			t.Fatal(err)
		}
		if p := receive[problem.Problem](t, ws); p.Code != "invalid_json" {
			t.Fatal(p)
		}
	}
	for _, id := range []string{"  ", "\x00", strings.Repeat("x", 81)} {
		send(t, ws, farm.Command{Type: "harvest", ID: id, Plot: address(0)})
		if p := receive[problem.Problem](t, ws); p.Code != "invalid_id" {
			t.Fatal(p)
		}
	}
	f, _, err := s.Farm(services.Digest([]byte(token)), nil, start)
	if err != nil || f.Version != 1 {
		t.Fatal(f, err)
	}
	elapsed.Store(int64(model.SessionTTL))
	request(t, "GET", server.URL+"/api/farm", nil, cookie, 401, nil)
	request(t, "GET", server.URL+"/api/friends", nil, cookie, 401, nil)
	request(t, "POST", server.URL+"/api/logout", nil, cookie, 401, nil)
	send(t, ws, farm.Command{ID: "vencida", Type: "harvest", Plot: address(0)})
	ws.SetReadDeadline(time.Now().Add(3 * time.Second))
	if _, _, err := ws.ReadMessage(); err == nil || !websocket.IsCloseError(err, websocket.CloseAbnormalClosure, websocket.CloseGoingAway, websocket.CloseNormalClosure) {
		t.Fatal("conexão vencida permaneceu aberta", err)
	}
}
