package farm

import (
	"errors"
	"time"

	"terreno/farm/server/game/progression"
	"terreno/farm/server/game/terrain"
)

// ImportLegacy converte o estado agrícola da instalação anterior com bbolt.
func (f *Farm) ImportLegacy(now time.Time) error {
	if f.XP < 0 {
		return errors.New("XP legado inválido")
	}
	f.XP = progression.ConvertXP(migratedXP(f.XP))
	if f.Inventory == nil {
		f.Inventory = make(map[string]int)
		f.GreenCoins = 5
	}
	if err := f.UpgradeLayout(); err != nil {
		return err
	}
	if n := f.Inventory["goiaba"]; n > 0 {
		f.Inventory["goiabeira"] += n
		delete(f.Inventory, "goiaba")
	}
	f.Products = map[string]int{}
	f.LevelPrizes = []levelPrize{}
	initializeReadyProducers(f.Objects, now)
	f.SplitOrchards()
	return nil
}

// LegacyXPLookup fornece a tabela de conversão do XP para o schema 6.
func LegacyXPLookup() (lookup []int64, minimum, limit int) {
	lookup = make([]int64, (maxLevel-1)*legacyXPPerLevel+1)
	for xp := range lookup {
		lookup[xp] = int64(migratedXPV6(xp))
	}
	return lookup, legacyXPPerLevel, xpV6[len(xpV6)-1]
}

// ProductionTemplates descreve os ciclos iniciais dos objetos legados.
func ProductionTemplates(now time.Time) map[string]*Production {
	templates := make(map[string]*Production, len(producers))
	for kind, r := range producers {
		templates[kind] = r.Cycle(1, now)
	}
	return templates
}

type WorldCell struct {
	Col int `json:"col"`
	Row int `json:"row"`
}

// As duas grades iniciais antigas tinham no máximo 12 × 11 células. Reserve
// primeiro as posições que cabem para não deslocar outras peças em cascata.
func CompactLayout(plots, objects []WorldCell) Bounds {
	b := initialBounds
	for (b.MaxCol-b.MinCol+1)*(b.MaxRow-b.MinRow+1) < len(plots)+len(objects) {
		if b.MaxCol <= b.MaxRow {
			b.MaxCol += 2
		} else {
			b.MaxRow += 2
		}
	}
	occupied := make(map[WorldCell]bool)
	var displaced []*WorldCell
	for _, cells := range [][]WorldCell{plots, objects} {
		for i, cell := range cells {
			if b.Contains(cell.Col, cell.Row) && !occupied[cell] {
				occupied[cell] = true
			} else {
				displaced = append(displaced, &cells[i])
			}
		}
	}
	for _, cell := range displaced {
		// Escolha a célula livre mais próxima, com desempate por linha e coluna.
		var nearest WorldCell
		best := 2*terrain.MaxSize*terrain.MaxSize + 1
		for y := b.MinRow; y <= b.MaxRow; y++ {
			for x := b.MinCol; x <= b.MaxCol; x++ {
				candidate := WorldCell{x, y}
				dx, dy := x-cell.Col, y-cell.Row
				if dist := dx*dx + dy*dy; dist < best && !occupied[candidate] {
					nearest, best = candidate, dist
				}
			}
		}
		*cell = nearest
		occupied[nearest] = true
	}
	return b
}
