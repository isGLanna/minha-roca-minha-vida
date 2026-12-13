package farm

import (
	"time"

	"terreno/platform/backend/identifier"
	"terreno/platform/backend/problem"
)

func isTree(kind string) bool { return shopByID[kind].Category == "arvores" }

func invalidTreeSlot() error {
	return problem.New(400, "invalid_slot", "Escolha um dos quatro espaços para a árvore.")
}

// Cada bit indica um quadrante ocupado. Outros objetos e a lavoura
// reservam a célula inteira. A árvore em movimento libera a posição de origem.
func (f *Farm) positionTree(tree *WorldObject, c Command) error {
	explicit := c.Col != nil || c.Row != nil
	if explicit && (c.Col == nil || c.Row == nil) {
		return problem.New(400, "invalid_cell", "Informe a coluna e a linha.")
	}
	if c.Slot != nil && (!explicit || *c.Slot < 0 || *c.Slot >= 4) {
		return invalidTreeSlot()
	}
	if explicit && !f.Bounds.contains(*c.Col, *c.Row) {
		return problem.New(409, "outside_bounds", "Expanda o terreno antes de usar esta célula.")
	}
	const full = 15
	used := make(map[[2]int]int, len(f.Plots)+len(f.Objects))
	for _, p := range f.Plots {
		used[[2]int{p.Col, p.Row}] = full
	}
	for _, o := range f.Objects {
		if o.ID == tree.ID {
			continue
		}
		key := [2]int{o.Col, o.Row}
		if isTree(o.Kind) {
			used[key] |= 1 << o.Slot
		} else {
			used[key] = full
		}
	}
	try := func(col, row int) bool {
		mask := used[[2]int{col, row}]
		for i := 0; i < 4; i++ {
			if (c.Slot == nil || i == *c.Slot) && mask&(1<<i) == 0 {
				tree.Col, tree.Row, tree.Slot = col, row, i
				return true
			}
		}
		return false
	}
	if explicit {
		if try(*c.Col, *c.Row) {
			return nil
		}
		return problem.New(409, "blocked_cell", "Essa posição está ocupada. Escolha outro espaço para a árvore.")
	}
	if f.Bounds.contains(tree.Col, tree.Row) && try(tree.Col, tree.Row) {
		return nil
	}
	for row := f.Bounds.MinRow; row <= f.Bounds.MaxRow; row++ {
		for col := f.Bounds.MinCol; col <= f.Bounds.MaxCol; col++ {
			if try(col, row) {
				return nil
			}
		}
	}
	return problem.New(409, "no_space", "Libere um espaço ou expanda a fazenda para colocar a árvore.")
}

func (f *Farm) placeTree(kind string, c Command, now time.Time) error {
	id := "item-" + kind
	for _, o := range f.Objects {
		if o.ID == id {
			id += "-" + identifier.Hex(8)
			break
		}
	}
	cell := preferredCell[kind]
	tree := WorldObject{ID: id, Kind: kind, Col: cell[0], Row: cell[1], Blocking: true, Quantity: 1}
	if err := f.positionTree(&tree, c); err != nil {
		return err
	}
	tree.Production = producers[kind].next(1, now)
	f.Objects = append(f.Objects, tree)
	return nil
}

// O inventário já inclui os exemplares plantados. Ao separar grupos antigos,
// mantemos os prazos ativos. O excesso sem espaço permanece no caderno.
// SplitOrchards distribui grupos antigos de árvores pelos quadrantes.
func (f *Farm) SplitOrchards() {
	for i, group := range f.Objects {
		if group.Quantity < 2 || !isTree(group.Kind) {
			continue
		}
		rule := producers[group.Kind]
		if group.Production == nil {
			group.Production = rule.next(group.Quantity, time.Now().UTC())
		}
		f.Objects[i].Quantity = 1
		f.Objects[i].Production = rule.cycle(1, group.Production.ReadyAt)
		for n := 1; n < group.Quantity; n++ {
			next := group
			next.Quantity = 1
			next.ID += "-" + identifier.Hex(8)
			if err := f.positionTree(&next, Command{}); err != nil {
				break
			}
			ready := group.Production.ReadyAt
			if n >= group.Production.Quantity {
				ready = ready.Add(time.Duration(rule.seconds) * time.Second)
			}
			next.Production = rule.cycle(1, ready)
			f.Objects = append(f.Objects, next)
		}
	}
}
