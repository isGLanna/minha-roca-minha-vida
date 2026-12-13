package platform

import (
	"net/http"
	"terreno/apps/backend/src/controllers"
)

func (a *app) friends(w http.ResponseWriter, r *http.Request) {
	var action *FriendAction
	if r.Method == http.MethodPost {
		action = &FriendAction{}
		if !controllers.ReadObject(w, r, action, 4096) {
			return
		}
	}
	list, me, other, err := a.store.Friends(controllers.SessionKey(r), action, a.now())
	if err != nil {
		controllers.Fail(w, err)
		return
	}
	if action != nil {
		if action.Action == "gift" {
			a.publishGift(other)
		}
		a.mu.Lock()
		for p := range a.clients {
			if p.owner == nil && (p.user == me || p.user == other) {
				a.queue(p, map[string]string{"type": "friendsChanged"})
			}
		}
		a.mu.Unlock()
		if action.Action == "invite" {
			list.Delivery = a.notifyInvite(me, other)
		}
	}
	controllers.WriteJSON(w, http.StatusOK, list)
}

func (a *app) publishGift(id string) {
	unlock := a.lockFarms(id, id)
	defer unlock()
	f, err := a.store.FarmByUserID(id)
	if err != nil {
		return
	}
	now := a.now()
	f.RefreshStages(now)
	a.mu.Lock()
	defer a.mu.Unlock()
	a.broadcast(id, f, nil, "", 0, now)
}
