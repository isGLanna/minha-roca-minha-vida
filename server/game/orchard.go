package farm

import (
	"time"

	"terreno/apps/backend/src/identifier"
	"terreno/apps/backend/src/problem"
	"terreno/farm/server/game/terrain"
)

func usesQuarter(kind string) bool {
	_, ok := producers[kind]
	return ok || shopByID[kind].Category == "animais"
}

func invalidTreeSlot() error {
	return problem.New(400, "invalid_slot", "Escolha uma posição válida para o animal ou a árvore.")
}

// A lavoura e os demais objetos reservam a célula inteira. Ao mover, a
// origem fica livre para a nova posição, mesmo se houver sobreposição parcial.
func (f *Farm) positionProducer(object *WorldObject, c Command) error {
	first, end := animalSlots(object.Kind)
	return f.positionInSlots(object, c, usesQuarter, first, end)
}

func animalSlots(kind string) (int, int) {
	if terrain.AnimalWidth(kind) > 0 {
		return 4, 13
	}
	return 0, 4
}

func (f *Farm) positionInSlots(object *WorldObject, c Command, accepts func(string) bool, first, end int) error {
	explicit := c.Col != nil || c.Row != nil
	if explicit && (c.Col == nil || c.Row == nil) {
		return problem.New(400, "invalid_cell", "Informe a coluna e a linha.")
	}
	if c.Slot != nil {
		if !explicit || (terrain.AnimalWidth(object.Kind) == 2 && *c.Slot < first) || terrain.Footprint(object.Kind, *c.Slot, object.Rotation) == 0 {
			return invalidTreeSlot()
		}
		first, end = *c.Slot, *c.Slot+1
	}
	if explicit && !f.Bounds.Contains(*c.Col, *c.Row) {
		return problem.New(409, "outside_bounds", "Expanda o terreno antes de usar esta célula.")
	}
	used := make(map[[2]int]uint64, len(f.Plots)+len(f.Objects))
	for _, p := range f.Plots {
		used[[2]int{p.Col, p.Row}] = terrain.FullCell
	}
	for _, o := range f.Objects {
		if o.ID == object.ID {
			continue
		}
		key := [2]int{o.Col, o.Row}
		for _, cell := range o.extraCells() {
			used[cell] = terrain.FullCell
		}
		if accepts(o.Kind) {
			used[key] |= terrain.Footprint(o.Kind, o.Slot, o.Rotation)
		} else {
			used[key] = terrain.FullCell
		}
	}
	try := func(col, row int) bool {
		mask := used[[2]int{col, row}]
		for i := first; i < end; i++ {
			area := terrain.Footprint(object.Kind, i, object.Rotation)
			if area != 0 && mask&area == 0 {
				object.Col, object.Row, object.Slot = col, row, i
				return true
			}
		}
		return false
	}
	if explicit {
		if try(*c.Col, *c.Row) {
			return nil
		}
		return problem.New(409, "blocked_cell", "Essa posição está ocupada. Escolha outro espaço para o animal ou a árvore.")
	}
	if f.Bounds.Contains(object.Col, object.Row) && try(object.Col, object.Row) {
		return nil
	}
	for row := f.Bounds.MinRow; row <= f.Bounds.MaxRow; row++ {
		for col := f.Bounds.MinCol; col <= f.Bounds.MaxCol; col++ {
			if try(col, row) {
				return nil
			}
		}
	}
	return problem.New(409, "no_space", "Libere um espaço ou expanda a fazenda para colocar o animal ou a árvore.")
}

func (f *Farm) placeProducer(kind string, c Command, now time.Time) error {
	id := "item-" + kind
	if _, resident := f.findResident(id); resident >= 0 {
		id += "-" + identifier.Hex(8)
	}
	for _, o := range f.Objects {
		if o.ID == id {
			id += "-" + identifier.Hex(8)
			break
		}
	}
	cell := preferredCell[kind]
	object := WorldObject{ID: id, Kind: kind, Col: cell[0], Row: cell[1], Blocking: shopByID[kind].Category == "arvores", Quantity: 1}
	if err := f.positionProducer(&object, c); err != nil {
		return err
	}
	if rule, ok := producers[kind]; ok {
		object.Production = rule.Next(1, now)
	}
	f.Objects = append(f.Objects, object)
	return nil
}

// O inventário já inclui os exemplares plantados. Ao separar grupos antigos,
// mantemos os prazos ativos. O excesso sem espaço permanece no caderno.
// SplitOrchards distribui grupos antigos de produtores pelos quadrantes.
func (f *Farm) SplitOrchards() { f.splitGroups(usesQuarter) }

// A migração 12 ainda reserva uma célula inteira para cada grupo de animais.
func (f *Farm) SplitTreesOnly() {
	f.splitGroups(func(kind string) bool { return shopByID[kind].Category == "arvores" })
}

func (f *Farm) splitGroups(accepts func(string) bool) {
	for i, group := range f.Objects {
		if group.Quantity < 2 || !accepts(group.Kind) {
			continue
		}
		rule := producers[group.Kind]
		if group.Production == nil {
			group.Production = rule.Next(group.Quantity, time.Now().UTC())
		}
		f.Objects[i].Quantity = 1
		f.Objects[i].Production = rule.Cycle(1, group.Production.ReadyAt)
		for n := 1; n < group.Quantity; n++ {
			next := group
			next.Quantity = 1
			next.ID += "-" + identifier.Hex(8)
			// Migrações 12 e 16 ainda usam apenas os quadrantes originais.
			if err := f.positionInSlots(&next, Command{}, accepts, 0, 4); err != nil {
				break
			}
			ready := group.Production.ReadyAt
			if n >= group.Production.Quantity {
				ready = ready.Add(time.Duration(rule.Seconds) * time.Second)
			}
			next.Production = rule.Cycle(1, ready)
			f.Objects = append(f.Objects, next)
		}
	}
}
