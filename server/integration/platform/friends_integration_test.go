package platform

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"slices"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	"github.com/gorilla/websocket"

	"terreno/apps/backend/src/services"

	"terreno/apps/backend/src/problem"
	farm "terreno/farm/server/game"
)

func TestConvitesEVisita(t *testing.T) {
	var clock atomic.Int64
	clock.Store(time.Now().Unix())
	a := newApp(testStore(t), false)
	var sends atomic.Int32
	a.invite = func(to, player, sender string) error {
		if to != "sol@example.test" || player != "Sol" || sender != "Lua" {
			t.Errorf("destino incorreto: %s %s %s", to, player, sender)
		}
		if sends.Add(1) > 1 {
			return http.ErrServerClosed
		}
		return nil
	}
	a.now = func() time.Time { return time.Unix(clock.Load(), 0).UTC() }
	server := httptest.NewServer(a.handler(t.TempDir()))
	defer server.Close()
	base := server.URL
	url := base + "/api/friends"
	request(t, "GET", url, nil, nil, 401, nil)
	request(t, "POST", base+"/api/register", map[string]string{"name": "Lua", "email": "lua@example.test", "password": "000"}, nil, 400, nil)
	register := func(name string) (User, *http.Cookie) {
		t.Helper()
		var result struct{ User User }
		data := map[string]string{"name": name, "email": name + "@example.test", "password": "0012"}
		request(t, "POST", base+"/api/register", data, nil, 201, &result)
		cookies := request(t, "POST", base+"/api/login", data, nil, 200, &result)
		return result.User, cookies[0]
	}
	lua, cLua := register("Lua")
	sol, cSol := register("Sol")
	visit := func(status int) *websocket.Conn {
		t.Helper()
		target := "ws" + strings.TrimPrefix(base, "http") + "/ws?visit=" + sol.ID
		ws, res, err := websocket.DefaultDialer.Dial(target, http.Header{"Origin": {base}, "Cookie": {cLua.String()}})
		if res == nil || res.StatusCode != status || (status == 101) != (err == nil) {
			t.Fatal(res, err)
		}
		res.Body.Close()
		if ws != nil {
			t.Cleanup(func() { ws.Close() })
		}
		return ws
	}
	visit(403)
	invite := FriendAction{Action: "invite", Email: " SOL@example.test "}
	request(t, "POST", url, invite, cSol, 400, nil)
	var list FriendList
	request(t, "POST", url, invite, cLua, 200, &list)
	if list.Delivery != "sent" || sends.Load() != 1 {
		t.Fatal(list.Delivery, sends.Load())
	}
	if len(list.Outgoing) != 1 || list.Outgoing[0].ID != sol.ID || list.Friends == nil || list.Incoming == nil {
		t.Fatal(list)
	}
	request(t, "GET", url, nil, cSol, 200, &list)
	if len(list.Incoming) != 1 || list.Incoming[0].ID != lua.ID || list.Incoming[0].Avatar != nil || list.Incoming[0].Level != 0 {
		t.Fatal(list)
	}
	visit(403)
	request(t, "POST", url, FriendAction{Action: "invite", Email: lua.Email}, cSol, 409, nil)
	request(t, "POST", url, FriendAction{Action: "accept", UserID: sol.ID}, cLua, 404, nil)
	request(t, "POST", url, FriendAction{Action: "decline", UserID: lua.ID}, cSol, 200, &list)
	if len(list.Incoming) != 0 || len(list.Friends) != 0 {
		t.Fatal(list)
	}
	visit(403)
	request(t, "POST", url, invite, cLua, 200, &list)
	if list.Delivery != "failed" || sends.Load() != 2 || len(list.Outgoing) != 1 {
		t.Fatal(list.Delivery, sends.Load())
	}
	owner, helper := connect(t, base, cSol), connect(t, base, cLua)
	receive[snapshot](t, owner)
	receive[snapshot](t, helper)
	request(t, "POST", url, FriendAction{Action: "accept", UserID: lua.ID}, cSol, 200, &list)
	if len(list.Friends) != 1 || list.Friends[0].Name != "Lua" || list.Friends[0].Level != 1 || list.Friends[0].Avatar == nil || *list.Friends[0].Avatar != farm.New(a.now()).Avatar {
		t.Fatal(list)
	}
	for _, ws := range []*websocket.Conn{owner, helper} {
		if msg := receive[snapshot](t, ws); msg.Type != "friendsChanged" {
			t.Fatal(msg)
		}
	}
	visitor := visit(101)
	initial := receive[map[string]json.RawMessage](t, visitor)
	var scene, profile map[string]json.RawMessage
	if json.Unmarshal(initial["farm"], &scene) != nil || json.Unmarshal(initial["owner"], &profile) != nil || len(profile) != 2 || string(profile["id"]) != `"`+sol.ID+`"` {
		t.Fatal("perfil de visita inválido")
	}
	for _, field := range []string{"coins", "greenCoins", "inventory", "products", "xp", "levelPrizes"} {
		if _, ok := scene[field]; ok {
			t.Fatalf("vazamento de %s", field)
		}
	}
	for _, kind := range []string{"plant", "buy", "expand", "customize", "clear", "till", "move", "fertilize", "place", "sell", "machine"} {
		send(t, visitor, farm.Command{Type: kind, ID: kind})
		if msg := receive[problem.Problem](t, visitor); msg.Code != "visit_read_only" || msg.RequestID != kind {
			t.Fatal(msg)
		}
	}
	if _, err := a.store.DB.Exec(t.Context(), "UPDATE farms SET xp=$2, coins=$3 WHERE user_id=$1", sol.ID, xpRequired(5), testShopItem("galinha").Price); err != nil {
		t.Fatal(err)
	}
	send(t, owner, farm.Command{ID: "compra", Type: "buy", Item: "galinha"})
	bought := receive[snapshot](t, owner).Farm
	if msg := receive[snapshot](t, visitor); msg.Farm.Version != bought.Version || msg.RequestID != "" || msg.Owner == nil || msg.Owner.ID != sol.ID {
		t.Fatal(msg)
	}
	berry, apple, chicken := testShopItem("mirtilo"), testShopItem("macieira"), testShopItem("galinha")
	harvest := farm.Command{ID: "colheita", Type: "harvest", Plot: address(0)}
	for _, step := range []struct {
		command     farm.Command
		gain, total int
	}{
		{harvest, berry.XP, berry.XP},
		{harvest, 0, berry.XP},
		{farm.Command{ID: "fruta", Type: "collect", Object: "base-macieira"}, apple.XP, berry.XP + apple.XP},
		{farm.Command{ID: "ovo", Type: "collect", Object: "item-galinha"}, chicken.XP, berry.XP + apple.XP + chicken.XP},
	} {
		if step.command.ID == "ovo" {
			clock.Add(int64(testShopItem("galinha").GrowSeconds))
		}
		send(t, visitor, step.command)
		if msg := receive[snapshot](t, visitor); msg.RequestID != step.command.ID || msg.HelperXP != step.gain || msg.Farm.Plots[0].Crop != nil || msg.Farm.Coins != 0 {
			t.Fatal(msg)
		}
		if msg := receive[snapshot](t, owner); msg.Farm.XP != xpRequired(5)+step.total || msg.RequestID != "" {
			t.Fatal(msg)
		}
		if msg := receive[snapshot](t, helper); msg.Farm.XP != step.total || msg.Farm.Coins != 40 || msg.Farm.GreenCoins != 5 || len(msg.Farm.Products) != 0 || msg.Farm.Plots[0].Crop == nil || msg.RequestID != "" {
			t.Fatal(msg)
		}
	}
	var saved snapshot
	request(t, "GET", base+"/api/farm", nil, cSol, 200, &saved)
	f := saved.Farm
	if !f.Plots[0].NeedsTilling || f.Coins != bought.Coins+10*berry.Reward+apple.Reward+chicken.Reward || f.GreenCoins != bought.GreenCoins || f.Products["ovo"] != 1 || f.Products["maca"] != 1 || f.XP != xpRequired(5)+berry.XP+apple.XP+chicken.XP || f.Version != bought.Version+3 {
		t.Fatal(f)
	}
	send(t, helper, harvest)
	if msg := receive[problem.Problem](t, helper); msg.Code != "id_conflict" {
		t.Fatal(msg)
	}
	request(t, "POST", base+"/api/logout", nil, cLua, 204, nil)
	avatar := farm.Avatar{Skin: "azul", Shirt: "azul", Hat: "pano", Face: "oculos"}
	if _, err := a.store.DB.Exec(t.Context(), "UPDATE farms SET xp=$1,avatar=$2 WHERE user_id=$3", xpRequired(5), avatar, lua.ID); err != nil {
		t.Fatal(err)
	}
	request(t, "GET", url, nil, cSol, 200, &list)
	if len(list.Friends) != 1 || list.Friends[0].Level != 5 || list.Friends[0].Avatar == nil || *list.Friends[0].Avatar != avatar {
		t.Fatal(list)
	}
	for _, ws := range []*websocket.Conn{visitor, helper} {
		ws.SetReadDeadline(time.Now().Add(3 * time.Second))
		if _, _, err := ws.ReadMessage(); err == nil {
			t.Fatal("conexão ativa após sair")
		}
	}
}

func TestAjudaConcorrente(t *testing.T) {
	s := testStore(t)
	now := time.Now().UTC()
	owner, token, err := s.Register("Sol", "sol@example.test", "0000", now)
	if err != nil {
		t.Fatal(err)
	}
	key := services.Digest([]byte(token))
	var keys []string
	for _, name := range []string{"lua", "ana"} {
		u, token, err := s.Register(name, name+"@example.test", "1234", now)
		if err != nil {
			t.Fatal(err)
		}
		helper := services.Digest([]byte(token))
		keys = append(keys, helper)
		if _, _, _, err = s.Friends(key, &FriendAction{Action: "invite", Email: u.Email}, now); err != nil {
			t.Fatal(err)
		}
		if _, _, _, err = s.Friends(helper, &FriendAction{Action: "accept", UserID: owner.ID}, now); err != nil {
			t.Fatal(err)
		}
	}
	results := make(chan error, 2)
	for _, helper := range keys {
		go func() {
			_, err := s.Visit(helper, owner.ID, &farm.Command{ID: "ajuda", Type: "harvest", Plot: address(1)}, now)
			results <- err
		}()
	}
	successes := 0
	for range 2 {
		if err := <-results; err == nil {
			successes++
		} else if normalizedError(err, "").Code != "empty" {
			t.Fatal(err)
		}
	}
	total := 0
	for _, helper := range keys {
		f, _, err := s.Farm(helper, nil, now)
		if err != nil {
			t.Fatal(err)
		}
		total += f.XP
	}
	f, _, err := s.Farm(key, nil, now)
	carrot, corn := testShopItem("cenoura"), testShopItem("milho")
	if err != nil || successes != 1 || f.XP != carrot.XP || total != carrot.XP || f.Coins != 40+10*carrot.Reward || f.Version != 2 {
		t.Fatal(successes, total, f, err)
	}
	if _, err := s.DB.Exec(t.Context(), "UPDATE farms SET xp=$2 WHERE user_id=$1", owner.ID, xpRequired(4)); err != nil {
		t.Fatal(err)
	}
	// A ajuda em solo adubado mantém a divisão de recompensas.
	for _, c := range []farm.Command{
		{ID: "preparo", Type: "till", Col: address(1), Row: address(0)},
		{ID: "comprar-adubo", Type: "buy", Item: "adubo"},
		{ID: "adubo", Type: "fertilize", Plot: address(1)},
		{ID: "semente", Type: "plant", Plot: address(1), Crop: "milho"},
		{ID: "mover", Type: "move", Plot: address(1), Col: address(-2), Row: address(5)},
	} {
		if _, _, err := s.Farm(key, &c, now); err != nil {
			t.Fatal(c, err)
		}
	}
	at := now.Add((time.Duration(testShopItem("milho").GrowSeconds) * time.Second))
	before, _, err := s.Farm(keys[0], nil, at)
	if err != nil {
		t.Fatal(err)
	}
	v, err := s.Visit(keys[0], owner.ID, &farm.Command{ID: "adubado", Type: "harvest", Plot: address(1)}, at)
	if err != nil || v.HelperXP != corn.XP || v.Helper.XP != before.XP+corn.XP || v.Helper.Coins != before.Coins || v.Helper.GreenCoins != before.GreenCoins {
		t.Fatal(v.HelperXP, v.Helper, err)
	}
	saved, _, err := s.Farm(key, nil, at)
	if err != nil || saved.Coins != f.Coins-corn.Price+13*corn.Reward || saved.Inventory["adubo"] != 0 || saved.XP != xpRequired(4)+corn.XP || saved.GreenCoins != 4 || saved.Plots[1].Col != -2 || saved.Plots[1].Row != 5 || !saved.Plots[1].NeedsTilling || saved.Plots[1].Fertilized {
		t.Fatal(saved, err)
	}
}

func TestPresentePorPar(t *testing.T) {
	s := testStore(t)
	now := time.Now().UTC().Truncate(time.Microsecond)
	me, token, err := s.Register("Ana", "ana@example.test", "1234", now)
	if err != nil {
		t.Fatal(err)
	}
	key := services.Digest([]byte(token))
	for _, email := range []string{"bia@example.test", "lia@example.test"} {
		other, tk, e := s.Register("Bia", email, "4321", now)
		if e != nil {
			t.Fatal(e)
		}
		action := &FriendAction{Action: "gift", UserID: other.ID}
		if _, _, _, e = s.Friends(key, action, now); e == nil {
			t.Fatal("sem amizade")
		}
		if _, _, _, e = s.Friends(key, &FriendAction{Action: "invite", Email: email}, now); e != nil {
			t.Fatal(e)
		}
		if _, _, _, e = s.Friends(services.Digest([]byte(tk)), &FriendAction{Action: "accept", UserID: me.ID}, now); e != nil {
			t.Fatal(e)
		}
		results := make(chan error, 2)
		for range 2 {
			go func() { _, _, _, e := s.Friends(key, action, now); results <- e }()
		}
		a, b := <-results, <-results
		if (a == nil) == (b == nil) {
			t.Fatal(a, b)
		}
		if _, _, _, e = s.Friends(key, action, now.Add(24*time.Hour-time.Second)); e == nil {
			t.Fatal("antecipado")
		}
		if _, _, _, e = s.Friends(key, action, now.Add(24*time.Hour)); e != nil {
			t.Fatal(e)
		}
		f, _, e := s.Farm(services.Digest([]byte(tk)), nil, now)
		if e != nil || f.Version != 3 {
			t.Fatal(f.Version, e)
		}
	}
}

func TestPremioPorAjudaEReenvio(t *testing.T) {
	s := testStore(t)
	now := time.Now().UTC()
	owner, token, err := s.Register("Lia", "lia@example.test", "1234", now)
	if err != nil {
		t.Fatal(err)
	}
	helper, second, err := s.Register("Bia", "bia@example.test", "4321", now)
	if err != nil {
		t.Fatal(err)
	}
	a, b := services.Digest([]byte(token)), services.Digest([]byte(second))
	if _, _, _, err = s.Friends(a, &FriendAction{Action: "invite", Email: helper.Email}, now); err != nil {
		t.Fatal(err)
	}
	if _, _, _, err = s.Friends(b, &FriendAction{Action: "accept", UserID: owner.ID}, now); err != nil {
		t.Fatal(err)
	}
	if _, err = s.DB.Exec(context.Background(), `UPDATE farms SET xp=CASE WHEN user_id=$1 THEN 49 ELSE 109 END,
		inventory=inventory || CASE WHEN user_id=$1 THEN '{"uva":2}'::jsonb ELSE '{"galinha":1}'::jsonb END`, owner.ID); err != nil {
		t.Fatal(err)
	}
	c := farm.Command{ID: "ajuda", Type: "harvest", Plot: address(0)}
	var first VisitResult
	for i := range 2 {
		result, err := s.Visit(b, owner.ID, &c, now)
		if err != nil {
			t.Fatal(err)
		}
		if i == 0 {
			first = result
		}
		if !slices.Equal(first.Farm.LevelPrizes, result.Farm.LevelPrizes) || !slices.Equal(first.Helper.LevelPrizes, result.Helper.LevelPrizes) {
			t.Fatal("o reenvio alterou os prêmios")
		}
	}
	f, _, err := s.Farm(a, nil, now)
	berry := testShopItem("mirtilo")
	if err != nil || f.XP != 49+berry.XP || f.Version != 2 || f.GreenCoins != 8 || f.Inventory["uva"] != 2 || f.Coins != 40+10*berry.Reward {
		t.Fatal(f, err)
	}
	g, _, err := s.Farm(b, nil, now)
	if err != nil || g.XP != 109+berry.XP || g.Version != 2 || g.GreenCoins != 9 || g.Inventory["galinha"] != 1 || g.Inventory["uva"] != 0 || g.Coins != 40 || len(g.Objects) != 5 {
		t.Fatal(g, err)
	}
	checkPrizesIntegration(t, f, 1, 2)
	checkPrizesIntegration(t, g, 1, 3)
	if !slices.Equal(first.Farm.LevelPrizes, f.LevelPrizes) || !slices.Equal(first.Helper.LevelPrizes, g.LevelPrizes) {
		t.Fatal("o histórico mudou após recarregar as duas fazendas")
	}
	for _, cmd := range []farm.Command{
		{ID: "posicao", Type: "place", Item: "galinha"},
		{ID: "posicao", Type: "place", Item: "galinha"},
		{ID: "venda", Type: "sell", Item: "galinha"},
		{ID: "venda", Type: "sell", Item: "galinha"},
	} {
		if g, _, err = s.Farm(b, &cmd, now); err != nil {
			t.Fatal(err)
		}
	}
	if g.Inventory["galinha"] != 0 || len(g.Objects) != 5 || g.Version != 4 || g.Coins != 40+testShopItem("galinha").SellPrice {
		t.Fatal(g)
	}
	// Duas abas tentam usar o último presente. Uma intenção de uso gratuito
	// não pode virar uma cobrança mesmo se o nível já permitir compra.
	sell := farm.Command{Type: "sell", Item: "uva", ID: "venda-uva"}
	if _, _, err = s.Farm(a, &sell, now); err != nil {
		t.Fatal(err)
	}
	if _, err = s.DB.Exec(context.Background(), "UPDATE farms SET xp=$2 WHERE user_id=$1", owner.ID, xpRequired(30)); err != nil {
		t.Fatal(err)
	}
	results := make(chan error, 2)
	for i, id := range []string{"um", "dois"} {
		go func() {
			_, _, err := s.Farm(a, &farm.Command{Type: "plant", Crop: "uva", ID: id, Plot: address(2 + i), GiftOnly: true}, now)
			results <- err
		}()
	}
	success := 0
	for range 2 {
		if err := <-results; err == nil {
			success++
		} else if normalizedError(err, "").Code != "no_seed" {
			t.Fatal(err)
		}
	}
	f, _, err = s.Farm(a, nil, now)
	if err != nil || success != 1 || f.Inventory["uva"] != 0 || f.GreenCoins != 8 || f.Version != 4 || f.Coins != 40+10*berry.Reward+testShopItem("uva").SellPrice {
		t.Fatal(success, f, err)
	}
}
