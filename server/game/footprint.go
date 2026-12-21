package farm

import (
	"math/bits"
	"slices"
	"time"

	"terreno/farm/server/game/terrain"
)

// O inventário inclui as unidades no campo. O crescimento só altera o
// posicionamento aqui, a troca das quantidades acontece na rotina do rebanho.
func (f *Farm) growPlacedAnimal(id, adult string, now time.Time) bool {
	for i, young := range f.Objects {
		if young.ID != id {
			continue
		}
		next := WorldObject{ID: id, Kind: adult, Col: young.Col, Row: young.Row, Quantity: 1}
		// Perto da borda, crescer para a esquerda pode preservar a posição
		// original. Dentre os espaços livres, prefira a maior área em comum.
		var occupied uint64
		for _, other := range f.Objects {
			if other.ID != id && other.Col == young.Col && other.Row == young.Row {
				occupied |= terrain.Footprint(other.Kind, other.Slot)
			}
		}
		origin := terrain.Footprint(young.Kind, young.Slot)
		first, end := animalSlots(adult)
		best := -1
		for slot := first; slot < end; slot++ {
			area := terrain.Footprint(adult, slot)
			if area == 0 || area&occupied != 0 {
				continue
			}
			overlap := bits.OnesCount64(origin & area)
			if overlap > best || (overlap == best && slot == young.Slot) {
				next.Slot, best = slot, overlap
			}
		}
		if best < 0 {
			f.Objects = slices.Delete(f.Objects, i, i+1)
			return false
		}
		if rule, ok := producers[adult]; ok {
			next.Production = rule.Next(1, now)
		}
		f.Objects[i] = next
		return true
	}
	return false
}
