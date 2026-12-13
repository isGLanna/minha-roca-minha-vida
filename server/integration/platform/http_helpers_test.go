package platform

import (
	"bytes"
	"encoding/json"
	"net/http"
	"strings"
	"testing"
	"time"

	"github.com/gorilla/websocket"

	farm "terreno/farm/server/game"
)

func request(t *testing.T, method, url string, data any, cookie *http.Cookie, status int, target any) []*http.Cookie {
	t.Helper()
	raw, err := json.Marshal(data)
	if err != nil {
		t.Fatal(err)
	}
	r, err := http.NewRequest(method, url, bytes.NewReader(raw))
	if err != nil {
		t.Fatal(err)
	}
	r.Header.Set("Content-Type", "application/json")
	if cookie != nil {
		r.AddCookie(cookie)
	}
	res, err := http.DefaultClient.Do(r)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	if res.StatusCode != status {
		t.Fatalf("%s %s: %s", method, url, res.Status)
	}
	if target != nil {
		if err := json.NewDecoder(res.Body).Decode(target); err != nil {
			t.Fatal(err)
		}
	}
	return res.Cookies()
}

func receive[T any](t *testing.T, ws *websocket.Conn) T {
	t.Helper()
	ws.SetReadDeadline(time.Now().Add(3 * time.Second))
	var v T
	if err := ws.ReadJSON(&v); err != nil {
		t.Fatal(err)
	}
	return v
}

func send(t *testing.T, ws *websocket.Conn, cmd farm.Command) {
	t.Helper()
	if err := ws.WriteJSON(cmd); err != nil {
		t.Fatal(err)
	}
}

func connect(t *testing.T, base string, cookie *http.Cookie) *websocket.Conn {
	t.Helper()
	target := "ws" + strings.TrimPrefix(base, "http") + "/ws"
	h := http.Header{"Origin": {base}, "Cookie": {cookie.String()}}
	ws, _, err := websocket.DefaultDialer.Dial(target, h)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { ws.Close() })
	return ws
}
