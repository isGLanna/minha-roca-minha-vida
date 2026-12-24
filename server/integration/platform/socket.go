package platform

import (
	"hash/crc32"
	"net/http"
	"net/url"
	"terreno/apps/backend/src/controllers"
	"time"

	"github.com/gorilla/websocket"

	"terreno/apps/backend/src/model"
	"terreno/apps/backend/src/problem"
	"terreno/apps/backend/src/validators"
	farm "terreno/farm/server/game"
	"terreno/farm/server/network"
)

type snapshot = network.Snapshot[farm.Farm, Friend]

type peer struct {
	conn          *websocket.Conn
	key, user     string
	owner         *Friend
	bounds        farm.Bounds
	position      *network.Position
	movedAt       time.Time
	presenceTimer *time.Timer
	send          chan any
	done          chan struct{}
}

// Ordena os commits e as publicações de cada fazenda sem manter o mutex
// de todas as conexões durante as escritas SQL. O número de travas é fixo
// e as visitas sempre adquirem o par em ordem crescente.
func (a *app) lockFarms(actor, target string) func() {
	index := func(id string) int { return int(crc32.ChecksumIEEE([]byte(id)) % uint32(len(a.farmLocks))) }
	i, j := index(actor), index(target)
	if i > j {
		i, j = j, i
	}
	a.farmLocks[i].Lock()
	if i == j {
		return a.farmLocks[i].Unlock
	}
	a.farmLocks[j].Lock()
	return func() { a.farmLocks[j].Unlock(); a.farmLocks[i].Unlock() }
}

func (p *peer) watching() string {
	if p.owner != nil {
		return p.owner.ID
	}
	return p.user
}

// O mutex do hub protege a associação das conexões e o snapshot inicial.
// Só a gorrotina de escrita envia mensagens ao cliente.
func (a *app) drop(p *peer) {
	if _, ok := a.clients[p]; !ok {
		return
	}
	delete(a.clients, p)
	if p.presenceTimer != nil {
		p.presenceTimer.Stop()
	}
	if p.position != nil {
		a.broadcastPresence(p.user)
	}
	close(p.done)
	p.conn.Close()
}
func (a *app) queue(p *peer, payload any) {
	select {
	case p.send <- payload:
	default:
		a.drop(p)
	}
}

const workDuration = 300 * time.Millisecond

// Abas e visitas compartilham o mesmo fazendeiro. A espera acontece antes
// de bloquear qualquer fazenda e nunca prende uma conexão com o banco.
func (a *app) beginWork(p *peer) func() {
	done := make(chan struct{})
	for {
		active, busy := a.work.LoadOrStore(p.user, done)
		if !busy {
			return func() {
				time.AfterFunc(workDuration, func() {
					a.work.Delete(p.user)
					close(done)
				})
			}
		}
		select {
		case <-p.done:
			return nil
		case <-active.(chan struct{}):
		}
	}
}

func (a *app) applyCommand(p *peer, c farm.Command) {
	switch c.Type {
	case "harvest", "earlyHarvest", "collect", "plant", "clear", "fertilize", "till", "machine", "place", "move", "removePlot", "removeObject", "expand":
		finish := a.beginWork(p)
		if finish == nil {
			return
		}
		defer finish()
	}
	unlock := a.lockFarms(p.user, p.watching())
	defer unlock()
	a.mu.Lock()
	_, active := a.clients[p]
	a.mu.Unlock()
	if !active {
		return
	}
	now := a.now()
	if p.owner != nil {
		v, err := a.store.Visit(p.key, p.owner.ID, &c, now)
		a.mu.Lock()
		defer a.mu.Unlock()
		if err != nil {
			a.commandError(p, err, c.ID)
			return
		}
		a.broadcast(v.Owner.ID, v.Farm, p, c.ID, v.HelperXP, now)
		a.broadcast(p.user, v.Helper, nil, "", 0, now)
		return
	}
	f, _, err := a.store.Farm(p.key, &c, now)
	a.mu.Lock()
	defer a.mu.Unlock()
	if err != nil {
		a.commandError(p, err, c.ID)
		return
	}
	a.broadcast(p.user, f, p, c.ID, 0, now)
}
func (a *app) commandError(p *peer, err error, id string) {
	if _, active := a.clients[p]; !active {
		return
	}
	msg := normalizedError(err, id)
	if msg.Status == 401 || msg.Code == "not_friends" {
		a.drop(p)
		return
	}
	a.queue(p, msg)
}
func (a *app) sendFarm(p *peer, f farm.Farm, id string, xp int, now time.Time) {
	if p.owner != nil {
		a.queue(p, network.Snapshot[network.PublicFarm, Friend]{Type: "snapshot", Farm: network.VisitorScene(f), Owner: p.owner, RequestID: id, HelperXP: xp, ServerTime: now})
		return
	}
	p.bounds = f.Bounds
	a.queue(p, snapshot{Type: "snapshot", Farm: f, RequestID: id, ServerTime: now})
}
func (a *app) broadcast(userID string, f farm.Farm, sender *peer, requestID string, xp int, now time.Time) {
	for other := range a.clients {
		if other.watching() != userID {
			continue
		}
		if sender == other {
			a.sendFarm(other, f, requestID, xp, now)
		} else {
			a.sendFarm(other, f, "", 0, now)
		}
	}
}
func (a *app) socket(w http.ResponseWriter, r *http.Request) {
	key := controllers.SessionKey(r)
	user, _, err := a.store.Identify(key, a.now())
	if err != nil {
		controllers.Fail(w, err)
		return
	}
	if !a.sameOrigin(r) {
		controllers.Fail(w, problem.New(403, "origin", "Origem inválida."))
		return
	}
	query, err := url.ParseQuery(r.URL.RawQuery)
	if err != nil || len(query["visit"]) > 1 {
		controllers.Fail(w, problem.New(400, "invalid_visit", "Destino de visita inválido."))
		return
	}
	visit := query.Has("visit")
	if visit {
		ctx, cancel := dbContext()
		_, err = a.store.LookupFriend(ctx, user.ID, query.Get("visit"))
		cancel()
		if err != nil {
			controllers.Fail(w, err)
			return
		}
	}
	upgrader := websocket.Upgrader{CheckOrigin: a.sameOrigin, HandshakeTimeout: 5 * time.Second}
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		return
	}
	p := &peer{conn: conn, key: key, send: make(chan any, 16), done: make(chan struct{})}
	a.mu.Lock()
	now := a.now()
	var f farm.Farm
	var sess model.Session
	if visit {
		var v VisitResult
		v, err = a.store.Visit(key, query.Get("visit"), nil, now)
		owner := v.Owner
		f, sess, p.owner = v.Farm, v.Session, &owner
	} else {
		f, sess, err = a.store.Farm(key, nil, now)
	}
	if err != nil {
		a.mu.Unlock()
		conn.Close()
		return
	}
	p.user = sess.UserID
	a.clients[p] = struct{}{}
	a.sendFarm(p, f, "", 0, now)
	if p.owner != nil {
		if pos := a.ownerPosition(p.owner.ID); pos != nil {
			a.queue(p, network.Presence{Type: "presence", Position: pos})
		}
	}
	a.mu.Unlock()
	defer func() { a.mu.Lock(); a.drop(p); a.mu.Unlock() }()
	go p.write(sess.Expires.Sub(now))
	conn.SetReadLimit(4096)
	conn.SetReadDeadline(time.Now().Add(75 * time.Second))
	conn.SetPongHandler(func(string) error { return conn.SetReadDeadline(time.Now().Add(75 * time.Second)) })
	for {
		msgType, raw, err := conn.ReadMessage()
		if err != nil {
			return
		}
		var c farm.Command
		if msgType != websocket.TextMessage || !validators.DecodeObject(raw, &c) {
			var presence network.Presence
			if msgType == websocket.TextMessage && validators.DecodeObject(raw, &presence) && presence.Type == "presence" {
				a.updatePresence(p, presence.Position)
				continue
			}
			a.mu.Lock()
			if _, ok := a.clients[p]; ok {
				a.queue(p, problem.New(400, "invalid_json", "Comando inválido."))
			}
			a.mu.Unlock()
			continue
		}
		a.applyCommand(p, c)
	}
}
func (p *peer) write(ttl time.Duration) {
	expires := time.NewTimer(ttl)
	ticker := time.NewTicker(25 * time.Second)
	defer expires.Stop()
	defer ticker.Stop()
	defer p.conn.Close()
	for {
		select {
		case <-p.done:
			return
		case <-expires.C:
			return
		case <-ticker.C:
			if err := p.conn.WriteControl(websocket.PingMessage, nil, time.Now().Add(5*time.Second)); err != nil {
				return
			}
		case msg := <-p.send:
			p.conn.SetWriteDeadline(time.Now().Add(5 * time.Second))
			if err := p.conn.WriteJSON(msg); err != nil {
				return
			}
		}
	}
}
