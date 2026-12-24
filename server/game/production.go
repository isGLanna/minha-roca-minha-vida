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
		return f.collectProducer(o, now, false)
	}
	if shelter, index := f.findResident(objectID); index >= 0 {
		return f.collectProducer(&shelter.Residents[index], now, true)
	}
	return problem.New(400, "unknown_object", "Escolha uma árvore ou um animal da fazenda.")
}

func (f *Farm) collectProducer(o *WorldObject, now time.Time, housed bool) error {
	rule, ok := producers[o.Kind]
	if !ok || o.Production == nil {
		return problem.New(409, "not_producer", "Este objeto não tem produção para coletar.")
	}
	p := o.Production
	if now.Before(p.ReadyAt) {
		return problem.New(409, "production_wait", "Aguarde a próxima produção.")
	}
	cycles := 1
	next := now
	if housed && p.CooldownSeconds > 0 {
		interval := time.Duration(p.CooldownSeconds) * time.Second
		cycles += min(shelterCycles-1, int(now.Sub(p.ReadyAt)/interval))
		// Um reservatório cheio pausa a produção até o recolhimento.
		if cycles < shelterCycles {
			next = p.ReadyAt.Add(time.Duration(cycles-1) * interval)
		}
	}
	f.Products[p.Product] += p.Quantity * cycles
	f.Coins += p.Coins * cycles
	f.AwardXP(p.XP * cycles)
	o.Production = rule.Next(o.Quantity, next)
	return nil
}
