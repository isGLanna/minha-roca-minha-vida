package farm

import (
	"maps"
	"strings"
	"time"

	"terreno/apps/backend/src/problem"

	"terreno/farm/server/game/economy"
	"terreno/farm/server/game/inventory"
	"terreno/farm/server/game/machines"
)

// Os dois modos de colheita usam a mesma liquidação por canteiro.
func (f *Farm) harvestCrop(p *Plot, early bool) {
	rule, _ := plantedCrop(*p.Crop)
	coins := rule.reward * economy.HarvestUnits(p.Fertilized)
	if early {
		coins /= 2
	}
	f.Coins += coins
	f.AwardXP(rule.xp)
	p.clear()
	p.NeedsTilling = true
}

// O cliente informa a posição e, no cultivador, a semente. A área, os alvos e o custo são
// determinados aqui com o mesmo relógio e a mesma transação da fazenda.
func (f *Farm) runMachine(c Command, now time.Time) error {
	kind, _, _ := strings.Cut(c.Item, "-")
	if shopByID[c.Item].Category != "maquinas" || (kind != "cultivador" && kind != "arador" && kind != "colheitadeira" && kind != "fertilizador") {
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
	targets := make([]*Plot, 0, area.Area())
	for i := range f.Plots {
		p := &f.Plots[i]
		if !area.Contains(p.Col, p.Row) {
			continue
		}
		if (kind == "cultivador" && p.Crop == nil) || (kind == "arador" && p.NeedsTilling && p.Crop == nil) ||
			(kind == "fertilizador" && !p.NeedsTilling && !p.Fertilized && p.Crop == nil) ||
			(kind == "colheitadeira" && p.stageAt(now) == "ready") {
			targets = append(targets, p)
		}
	}
	if len(targets) < 4 || len(targets) > area.Area() {
		return problem.New(409, "no_targets", "Escolha uma área com pelo menos quatro canteiros que precisem da máquina.")
	}
	if kind == "fertilizador" && f.fertilizerDoses() < len(targets) {
		return problem.New(409, "no_fertilizer", "Você precisa de uma dose de adubo por canteiro.")
	}
	if kind == "cultivador" {
		if _, ok := crops[c.Crop]; !ok {
			return problem.New(400, "invalid_crop", "Escolha uma semente para o cultivador.")
		}
		// Simula a compra do lote inteiro antes de alterar o saldo, o estoque ou a terra.
		draft := *f
		draft.Inventory = maps.Clone(f.Inventory)
		for range targets {
			if err := draft.consumeSeed(c.Crop, c.GiftOnly); err != nil {
				return err
			}
		}
		f.Inventory, f.Coins, f.GreenCoins = draft.Inventory, draft.Coins, draft.GreenCoins
	}
	for _, p := range targets {
		if kind == "cultivador" {
			p.NeedsTilling = false
			p.sow(c.Crop, now)
		} else if kind == "arador" {
			p.NeedsTilling = false
		} else if kind == "fertilizador" {
			p.Fertilized = true
			f.changeDoses(-1)
		} else {
			f.harvestCrop(p, false)
		}
	}
	inventory.UseUnit(f.Inventory, "gasolina")
	return nil
}
