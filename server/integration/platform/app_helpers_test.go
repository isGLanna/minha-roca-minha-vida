package platform

import (
	"net/http"
	"terreno/apps/backend/src/controllers"
)

const cookieName = "roca_session"

func (a *app) handler(static string) http.Handler {
	repo := a.store
	if repo == nil {
		return controllers.New(nil, a.secure, a.options()).Handler(static)
	}
	return controllers.New(repo.Store, a.secure, a.options()).Handler(static)
}
