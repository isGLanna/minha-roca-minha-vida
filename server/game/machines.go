package farm

import (
	"strings"
	"time"

	"terreno/apps/backend/src/problem"

	"terreno/farm/server/game/economy"
	"terreno/farm/server/game/inventory"
	"terreno/farm/server/game/machines"
)

// Os dois modos de colheita usam a mesma liquidação por canteiro.
func (f *Farm) harvestReady(p *Plot) {
	rule, _ := plantedCrop(*p.Crop)
	f.Coins += rule.reward
	if p.Fertilized {
		f.Coins += economy.FertilizerBonus(rule.reward)
	}
	f.AwardXP(rule.xp)
	p.clear()
	p.NeedsTilling = true
}

// O cliente informa somente o centro. A área, os alvos e o custo são
// determinados aqui com o mesmo relógio e a mesma transação da fazenda.
func (f *Farm) runMachine(c Command, now time.Time) error {
	kind := strings.TrimSuffix(c.Item, "-4")
	if shopByID[c.Item].Category != "maquinas" || (kind != "arador" && kind != "colheitadeira" && kind != "fertilizador") {
		return problem.New(400, "invalid_machine", "Escolha uma máquina válida.")
	}
	if c.Col == nil || c.Row == nil || !f.Bounds.Contains(*c.Col, *c.Row) {
		return problem.New(400, "outside_bounds", "Escolha uma célula dentro da fazenda.")
	}
	if f.Inventory[c.Item] < 1 || f.level() < shopByID[c.Item].Level {
		return problem.New(409, "missing_machine", "Adquira a máquina na loja antes de usá-la.")
	}
	if f.Inventory["gasolina"] < 1 {
		return problem.New(409, "no_fuel", "Compre gasolina na loja para continuar.")
	}
	// Valide a passada inteira antes de tocar nos lotes, nos prêmios ou no saldo.
	area := machines.Area(c.Item, *c.Col, *c.Row)
	targets := make([]*Plot, 0, 9)
	for i := range f.Plots {
		p := &f.Plots[i]
		if !area.Contains(p.Col, p.Row) {
			continue
		}
		if (kind == "arador" && p.NeedsTilling && p.Crop == nil) ||
			(kind == "fertilizador" && !p.NeedsTilling && !p.Fertilized && (p.Crop == nil || now.Before(*p.ReadyAt))) ||
			(kind == "colheitadeira" && p.stageAt(now) == "ready") {
			targets = append(targets, p)
		}
	}
	if len(targets) < 4 || len(targets) > 9 {
		return problem.New(409, "no_targets", "Escolha uma área com quatro a nove canteiros que precisem da máquina.")
	}
	if kind == "fertilizador" && f.Inventory["adubo"] < len(targets) {
		return problem.New(409, "no_fertilizer", "Você precisa de um saco de adubo por canteiro.")
	}
	for _, p := range targets {
		if kind == "arador" {
			p.NeedsTilling = false
		} else if kind == "fertilizador" {
			p.Fertilized = true
			inventory.UseUnit(f.Inventory, "adubo")
		} else {
			f.harvestReady(p)
		}
	}
	inventory.UseUnit(f.Inventory, "gasolina")
	return nil
}
