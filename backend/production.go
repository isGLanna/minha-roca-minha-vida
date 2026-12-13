package farm

import (
	"time"

	"terreno/platform/backend/problem"
)

// Ao começar um ciclo, o grupo fixa a quantidade e a recompensa daquela coleta.
type Production struct {
	Product         string    `json:"product"`
	Label           string    `json:"label"`
	Quantity        int       `json:"quantity"`
	ReadyAt         time.Time `json:"readyAt"`
	CooldownSeconds int       `json:"cooldownSeconds"`
	Coins           int       `json:"coins"`
	XP              int       `json:"xp"`
}
type productionRule struct {
	product, label     string
	seconds, coins, xp int
}

const daySeconds = 24 * 60 * 60

var producers = map[string]productionRule{
	"macieira":  {"maca", "Maçã", 2 * daySeconds, 3, 1},
	"mangueira": {"manga", "Manga", 3 * daySeconds, 4, 2},
	"coqueiro":  {"coco", "Coco", 4 * daySeconds, 5, 2},
	"bananeira": {"banana", "Banana", 2 * daySeconds, 3, 1},
	"cerejeira": {"cereja", "Cereja", 3 * daySeconds, 4, 2},
	"goiabeira": {"goiaba", "Goiaba", 4 * daySeconds, 24, 12},
	"cajueiro":  {"caju", "Caju", 5 * daySeconds, 32, 15},
	"cajazeira": {"caja", "Cajá", 6 * daySeconds, 44, 18},
	"galinha":   {"ovo", "Ovo", 30, 2, 1},
	"porco":     {"trufa", "Trufa", 90, 5, 2},
	"vaca":      {"leite", "Leite", 90, 4, 2},
	"cavalo":    {"frete", "Vale de frete", 120, 6, 2},
	"carneiro":  {"la", "Lã", 75, 4, 2},
}

func (r productionRule) cycle(quantity int, ready time.Time) *Production {
	return &Production{r.product, r.label, quantity, ready.UTC(), r.seconds, r.coins * quantity, r.xp * quantity}
}
func (r productionRule) next(quantity int, now time.Time) *Production {
	return r.cycle(quantity, now.Add(time.Duration(r.seconds)*time.Second))
}
func initializeReadyProducers(objects []WorldObject, now time.Time) {
	for i := range objects {
		o := &objects[i]
		if rule, ok := producers[o.Kind]; ok && o.Production == nil {
			o.Production = rule.cycle(o.Quantity, now)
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
		o.Production = rule.next(o.Quantity, now)
		return nil
	}
	return problem.New(400, "unknown_object", "Escolha uma árvore ou um animal da fazenda.")
}
