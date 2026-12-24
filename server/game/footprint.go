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
		next := WorldObject{ID: id, Rotation: young.Rotation, Kind: adult, Col: young.Col, Row: young.Row, Quantity: 1}
		// Perto da borda, crescer na direção oposta pode preservar a posição
		// original. Dentre os espaços livres, prefira a maior área em comum.
		var occupied uint64
		for _, other := range f.Objects {
			if other.ID != id && other.Col == young.Col && other.Row == young.Row {
				occupied |= terrain.Footprint(other.Kind, other.Slot, other.Rotation)
			}
		}
		origin := terrain.Footprint(young.Kind, young.Slot, young.Rotation)
		first, end := animalSlots(adult)
		best := -1
		for slot := first; slot < end; slot++ {
			area := terrain.Footprint(adult, slot, next.Rotation)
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

// O giro conserva a âncora sempre que possível. Na borda, usa o espaço
// anterior do mesmo eixo, sem atravessar a divisa do quadrado.
func (f *Farm) rotateAnimal(next *WorldObject) error {
	slot := next.Slot
	if slot < 4 {
		// Quadrantes anteriores à grade de nonos. Mantém o lado do quadrante original.
		slot = 4 + 2*(slot%2) + 6*(slot/2)
	}
	if next.Rotation%2 != 0 && slot >= 10 {
		slot -= 3
	}
	if next.Rotation%2 == 0 && (slot-4)%3 == 2 {
		slot--
	}
	return f.positionProducer(next, Command{Col: &next.Col, Row: &next.Row, Slot: &slot})
}
