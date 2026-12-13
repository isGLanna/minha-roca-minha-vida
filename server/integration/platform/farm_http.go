package platform

import (
	"net/http"
	"terreno/apps/backend/src/controllers"

	farm "terreno/farm/server/game"
)

func (a *app) farmRoutes(m *http.ServeMux) {
	m.HandleFunc("GET /api/shop", func(w http.ResponseWriter, r *http.Request) {
		controllers.WriteJSON(w, 200, farm.ShopCatalog())
	})
	m.HandleFunc("GET /api/friends", a.friends)
	m.HandleFunc("POST /api/friends", a.friends)
	m.HandleFunc("GET /api/crops", func(w http.ResponseWriter, r *http.Request) {
		controllers.WriteJSON(w, 200, farm.CropCatalog(a.now()))
	})
	m.HandleFunc("GET /api/farm", func(w http.ResponseWriter, r *http.Request) {
		now := a.now()
		f, _, err := a.store.Farm(controllers.SessionKey(r), nil, now)
		if err != nil {
			controllers.Fail(w, err)
			return
		}
		controllers.WriteJSON(w, 200, snapshot{Type: "snapshot", Farm: f, ServerTime: now})
	})
	m.HandleFunc("GET /ws", a.socket)
}
