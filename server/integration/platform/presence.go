package platform

import (
	"time"

	"terreno/farm/server/network"
)

// Com várias abas abertas, a última que se moveu em casa representa o dono.
// As consultas e transmissões de presença acontecem sob o mutex do hub.
func (a *app) ownerPosition(user string) *network.Position {
	var latest *peer
	for p := range a.clients {
		if p.owner == nil && p.user == user && p.position != nil && (latest == nil || p.movedAt.After(latest.movedAt)) {
			latest = p
		}
	}
	if latest == nil {
		return nil
	}
	return latest.position
}

func (a *app) broadcastPresence(user string) {
	message := network.Presence{Type: "presence", Position: a.ownerPosition(user)}
	for visitor := range a.clients {
		if visitor.owner != nil && visitor.owner.ID == user {
			a.queue(visitor, message)
		}
	}
}

func (a *app) updatePresence(p *peer, pos *network.Position) {
	a.mu.Lock()
	defer a.mu.Unlock()
	if _, ok := a.clients[p]; !ok || p.owner != nil {
		return
	}
	now := time.Now()
	if pos != nil {
		b := p.bounds
		if pos.Col < float64(b.MinCol) || pos.Col > float64(b.MaxCol) || pos.Row < float64(b.MinRow) || pos.Row > float64(b.MaxRow) {
			return
		}
		if p.position != nil && *p.position == *pos {
			return
		}
	} else if p.position == nil {
		return
	}
	previous := p.movedAt
	p.position = pos
	p.movedAt = now
	// Agrupa atualizações que chegam juntas sem perder a posição final.
	if p.presenceTimer != nil {
		return
	}
	if wait := 40*time.Millisecond - now.Sub(previous); wait > 0 {
		p.presenceTimer = time.AfterFunc(wait, func() {
			a.mu.Lock()
			defer a.mu.Unlock()
			p.presenceTimer = nil
			if _, active := a.clients[p]; active {
				a.broadcastPresence(p.user)
			}
		})
		return
	}
	a.broadcastPresence(p.user)
}
