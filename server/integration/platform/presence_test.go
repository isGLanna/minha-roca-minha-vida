package platform

import (
	"testing"
	"time"

	farm "terreno/farm/server/game"
	"terreno/farm/server/network"
)

func TestOwnerPresence(t *testing.T) {
	owner := &peer{user: "lia", bounds: farm.Bounds{MaxRow: 5, MaxCol: 5}}
	visitor := &peer{user: "beto", owner: &Friend{ID: "lia"}, send: make(chan any, 8)}
	other := &peer{user: "bia", owner: &Friend{ID: "rui"}, send: make(chan any, 8)}
	hub := &app{clients: map[*peer]struct{}{owner: {}, visitor: {}, other: {}}}
	receive := func(want *network.Position) {
		t.Helper()
		select {
		case raw := <-visitor.send:
			got := raw.(network.Presence)
			if got.Type != "presence" || got.Position != want {
				t.Fatalf("presença inesperada: %+v", got)
			}
		case <-time.After(time.Second):
			t.Fatal("presença ausente")
		}
	}
	start := &network.Position{Col: 1, Row: 1}
	end := &network.Position{Col: 2, Row: 1}
	hub.updatePresence(visitor, start)
	hub.updatePresence(owner, &network.Position{Col: 9})
	hub.updatePresence(owner, start)
	receive(start)
	hub.updatePresence(owner, end)
	receive(end)
	hub.updatePresence(owner, nil)
	receive(nil)
	if len(other.send) != 0 || visitor.position != nil {
		t.Fatal("posição compartilhada fora da fazenda")
	}
}
