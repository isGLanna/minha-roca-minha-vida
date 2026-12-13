package farm

import (
	"time"

	"terreno/apps/backend/src/problem"

	"terreno/farm/server/game/production"
)

type Production = production.Cycle

var producers = production.Rules()

func initializeReadyProducers(objects []WorldObject, now time.Time) {
	for i := range objects {
		o := &objects[i]
		if rule, ok := producers[o.Kind]; ok && o.Production == nil {
			o.Production = rule.Cycle(o.Quantity, now)
		}
	}
}
func starterObjects(now time.Time) []WorldObject {
	objects := initialObjects()
	initializeReadyProducers(objects, now)
	return objects
}
func (f *Farm) collect(objectID string, now time.Time) error {
	for i := range f.Objects {
		o := &f.Objects[i]
		if o.ID != objectID {
			continue
		}
		rule, ok := producers[o.Kind]
		if !ok || o.Production == nil {
			return problem.New(409, "not_producer", "Este objeto não tem produção para coletar.")
		}
		p := o.Production
		if now.Before(p.ReadyAt) {
			return problem.New(409, "production_wait", "Aguarde a próxima produção.")
		}
		f.Products[p.Product] += p.Quantity
		f.Coins += p.Coins
		f.AwardXP(p.XP)
		o.Production = rule.Next(o.Quantity, now)
		return nil
	}
	return problem.New(400, "unknown_object", "Escolha uma árvore ou um animal da fazenda.")
}
