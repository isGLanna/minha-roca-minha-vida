package production

import "time"

// Ao começar um ciclo, o grupo fixa a quantidade e a recompensa daquela coleta.
type Cycle struct {
	Product         string    `json:"product"`
	Label           string    `json:"label"`
	Quantity        int       `json:"quantity"`
	ReadyAt         time.Time `json:"readyAt"`
	CooldownSeconds int       `json:"cooldownSeconds"`
	Coins           int       `json:"coins"`
	XP              int       `json:"xp"`
}

func (r Rule) Cycle(quantity int, ready time.Time) *Cycle {
	return &Cycle{r.Product, r.Label, quantity, ready.UTC(), r.Seconds, r.Coins * quantity, r.XP * quantity}
}
func (r Rule) Next(quantity int, now time.Time) *Cycle {
	return r.Cycle(quantity, now.Add(time.Duration(r.Seconds)*time.Second))
}

type Rule struct {
	Product, Label     string
	Seconds, Coins, XP int
}
