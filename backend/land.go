package farm

import (
	"errors"
	"slices"
	"sort"
	"time"

	"terreno/platform/backend/identifier"
	"terreno/platform/backend/problem"
)

const maxWorldSize = 64

type Bounds struct {
	MinCol int `json:"minCol"`
	MaxCol int `json:"maxCol"`
	MinRow int `json:"minRow"`
	MaxRow int `json:"maxRow"`
}

var initialBounds = Bounds{-2, 5, -2, 5}

type WorldObject struct {
	ID         string      `json:"id"`
	Kind       string      `json:"kind"`
	Col        int         `json:"col"`
	Row        int         `json:"row"`
	Blocking   bool        `json:"blocking"`
	Quantity   int         `json:"quantity"`
	Production *Production `json:"production,omitempty"`
	Slot       int         `json:"slot"`
}

func initialObjects() []WorldObject {
	return []WorldObject{
		{"base-curral", "curral", -2, -2, true, 1, nil, 0},
		{"base-estabulo", "estabulo", 2, -2, true, 1, nil, 0},
		{"base-macieira", "macieira", -2, 1, true, 1, nil, 0},
		{"base-mangueira", "mangueira", -2, 3, true, 1, nil, 0},
		{"base-coqueiro", "coqueiro", 5, 2, true, 1, nil, 0},
	}
}

func (b Bounds) contains(col, row int) bool {
	return col >= b.MinCol && col <= b.MaxCol && row >= b.MinRow && row <= b.MaxRow
}
func (b *Bounds) expand(direction string) error {
	next := *b
	switch direction {
	case "south":
		next.MaxRow += 2
	case "east":
		next.MaxCol += 2
	default:
		return problem.New(400, "invalid_direction", "Escolha a borda inferior esquerda ou direita para expandir.")
	}
	if next.MaxCol-next.MinCol+1 > maxWorldSize || next.MaxRow-next.MinRow+1 > maxWorldSize {
		return problem.New(409, "expansion_limit", "O terreno atingiu o limite nesta direção.")
	}
	*b = next
	return nil
}

func (f *Farm) plotIndex(id *int) (int, error) {
	if id != nil {
		for i := range f.Plots {
			if f.Plots[i].ID == *id {
				return i, nil
			}
		}
	}
	return -1, problem.New(400, "invalid_plot", "Escolha um canteiro preparado.")
}

func (f *Farm) plot(id *int) (*Plot, error) {
	i, err := f.plotIndex(id)
	if err != nil {
		return nil, err
	}
	return &f.Plots[i], nil
}

func (f *Farm) removePlot(id *int) error {
	i, err := f.plotIndex(id)
	if err != nil {
		return err
	}
	p := f.Plots[i]
	if p.Crop != nil {
		return problem.New(409, "occupied", "Colha ou limpe a plantação antes de desfazer o canteiro.")
	}
	if p.Fertilized {
		f.Inventory["adubo"]++
	}
	f.Plots = slices.Delete(f.Plots, i, i+1)
	return nil
}

// Objetos transitáveis também ocupam o espaço para construir e arar.
func (f *Farm) plotAt(col, row *int) (*Plot, error) {
	if col == nil || row == nil {
		return nil, problem.New(400, "invalid_cell", "Informe a coluna e a linha.")
	}
	if !f.Bounds.contains(*col, *row) {
		return nil, problem.New(409, "outside_bounds", "Expanda o terreno antes de usar esta célula.")
	}
	for _, o := range f.Objects {
		if o.Col == *col && o.Row == *row {
			return nil, problem.New(409, "blocked_cell", "Esta célula está ocupada.")
		}
	}
	for i, p := range f.Plots {
		if p.Col == *col && p.Row == *row {
			return &f.Plots[i], nil
		}
	}
	return nil, nil
}

func (f *Farm) requireFreeCell(col, row *int) error {
	p, err := f.plotAt(col, row)
	if err != nil {
		return err
	}
	if p != nil {
		return problem.New(409, "already_tilled", "Esta célula já possui um canteiro.")
	}
	return nil
}

func (f *Farm) move(c Command) error {
	if (c.Plot == nil) == (c.Object == "") {
		return problem.New(400, "invalid_target", "Escolha um único canteiro ou objeto para mover.")
	}
	if c.Object != "" {
		for i := range f.Objects {
			o := &f.Objects[i]
			if o.ID == c.Object && isTree(o.Kind) {
				if c.Col == nil || c.Row == nil {
					return problem.New(400, "invalid_cell", "Informe a coluna e a linha.")
				}
				return f.positionTree(o, c)
			}
		}
	}
	if c.Slot != nil {
		return invalidTreeSlot()
	}
	if err := f.requireFreeCell(c.Col, c.Row); err != nil {
		return err
	}
	if c.Plot != nil {
		p, err := f.plot(c.Plot)
		if err != nil {
			return err
		}
		p.Col, p.Row = *c.Col, *c.Row
		return nil
	}
	for i := range f.Objects {
		o := &f.Objects[i]
		if o.ID == c.Object {
			o.Col, o.Row = *c.Col, *c.Row
			return nil
		}
	}
	return problem.New(400, "unknown_object", "Escolha um objeto da fazenda.")
}

func (f *Farm) placePath(col, row *int) error {
	if err := f.requireFreeCell(col, row); err != nil {
		return err
	}
	f.Objects = append(f.Objects, WorldObject{
		ID: "caminho-" + identifier.Hex(8), Kind: "caminho",
		Col: *col, Row: *row, Quantity: 1,
	})
	return nil
}

func (f *Farm) till(col, row *int) error {
	p, err := f.plotAt(col, row)
	if err != nil {
		return err
	}
	if p != nil {
		if !p.NeedsTilling {
			return problem.New(409, "already_tilled", "Esta célula já possui um canteiro preparado.")
		}
		p.NeedsTilling = false
		return nil
	}
	// A versão cresce a cada ação. Reserve os IDs antigos (0 a 4095)
	// para que comandos em fila nunca atinjam outro canteiro.
	id := maxWorldSize*maxWorldSize + int(f.Version)
	f.Plots = append(f.Plots, Plot{ID: id, Col: *col, Row: *row})
	return nil
}

// A primeira compra coloca a peça. As próximas atualizam o grupo na mesma célula.
var preferredCell = map[string][2]int{
	"galinha": {3, 4}, "porco": {4, 4}, "vaca": {5, 5}, "cavalo": {5, 4}, "carneiro": {4, 5},
	"mangueira": {-2, -2}, "coqueiro": {5, -1}, "goiabeira": {-2, 5},
	"cajueiro": {-1, -2}, "cajazeira": {0, -2},
	"bananeira": {-2, 0}, "macieira": {-1, 5}, "cerejeira": {1, 5}, "poco": {-1, -2},
	"moinho": {3, -2}, "celeiro": {5, -2}, "cabana": {2, 5}, "estabulo": {5, 1}, "oficina": {4, -2},
	"feno": {3, 5}, "cerca": {4, 3}, "fogueira": {1, 3}, "lagoa": {5, 0},
}

func (f *Farm) placePurchased(item ShopItem, quantity int, at time.Time) error {
	return f.placeGroup(item, quantity, at, nil, nil)
}

func (f *Farm) placeGroup(item ShopItem, quantity int, at time.Time, col, row *int) error {
	id := "item-" + item.ID
	explicit := col != nil || row != nil
	for i, o := range f.Objects {
		if o.ID == id {
			if explicit && (col == nil || row == nil || *col != o.Col || *row != o.Row) {
				return problem.New(409, "group_exists", "Esse item já tem um grupo na fazenda.")
			}
			f.Objects[i].Quantity = quantity
			return nil
		}
	}
	pos, err := f.freePosition(preferredCell[item.ID], col, row)
	if err != nil {
		return err
	}
	o := WorldObject{ID: id, Kind: item.ID, Col: pos[0], Row: pos[1], Blocking: item.Category != "animais", Quantity: quantity}
	if rule, ok := producers[item.ID]; ok && !at.IsZero() {
		o.Production = rule.next(quantity, at)
	}
	f.Objects = append(f.Objects, o)
	return nil
}

func (f *Farm) freePosition(pos [2]int, col, row *int) ([2]int, error) {
	if col != nil || row != nil {
		if err := f.requireFreeCell(col, row); err != nil {
			return pos, err
		}
		return [2]int{*col, *row}, nil
	}
	used := make(map[[2]int]bool, len(f.Objects)+len(f.Plots))
	for _, o := range f.Objects {
		used[[2]int{o.Col, o.Row}] = true
	}
	for _, p := range f.Plots {
		used[[2]int{p.Col, p.Row}] = true
	}
	if !used[pos] && f.Bounds.contains(pos[0], pos[1]) {
		return pos, nil
	}
	for row := f.Bounds.MinRow; row <= f.Bounds.MaxRow; row++ {
		for col := f.Bounds.MinCol; col <= f.Bounds.MaxCol; col++ {
			cell := [2]int{col, row}
			if !used[cell] {
				return cell, nil
			}
		}
	}
	return pos, problem.New(409, "no_space", "Expanda o terreno para colocar este item.")
}

func (p *Plot) sow(crop string, at time.Time) {
	rule, _ := plantedCrop(crop)
	duration := rule.growsIn
	ready := at.Add(duration)
	rot := ready.Add(max(3*time.Hour, duration/2))
	p.Crop, p.PlantedAt, p.ReadyAt, p.RotAt = &crop, &at, &ready, &rot
	p.Stage = ""
}
func (p *Plot) clear() { *p = Plot{ID: p.ID, Col: p.Col, Row: p.Row} }
func (p Plot) stageAt(now time.Time) string {
	if p.Crop == nil {
		return "empty"
	}
	if !now.Before(*p.RotAt) {
		return "rotten"
	}
	if !now.Before(*p.ReadyAt) {
		return "ready"
	}
	duration := p.ReadyAt.Sub(*p.PlantedAt)
	if !now.Before(p.PlantedAt.Add(2 * duration / 3)) {
		return "growing2"
	}
	if !now.Before(p.PlantedAt.Add(duration / 3)) {
		return "growing1"
	}
	return "seed"
}

// RefreshStages calcula os estágios exibidos no instante do snapshot.
func (f *Farm) RefreshStages(now time.Time) {
	for i := range f.Plots {
		f.Plots[i].Stage = f.Plots[i].stageAt(now)
	}
}

// O esquema v1 persistia a ordem original, o ID, a cultura e a hora de maturação.
// UpgradeLayout adapta o terreno e os ciclos de cultivo da primeira versão.
func (f *Farm) UpgradeLayout() error {
	if len(f.Plots) != 12 {
		return errors.New("fazenda v1 com quantidade inválida de canteiros")
	}
	// A versão 1 ainda não tinha expansões. A importação bbolt usa a grade atual.
	f.Bounds = initialBounds
	f.Objects = initialObjects()
	for i := range f.Plots {
		p := &f.Plots[i]
		if p.ID != i {
			return errors.New("ID de canteiro legado inconsistente")
		}
		p.Col, p.Row = i%4, i/4
		if p.Crop == nil {
			p.clear()
			continue
		}
		rule, ok := plantedCrop(*p.Crop)
		if !ok || p.ReadyAt == nil {
			return errors.New("cultivo legado inconsistente")
		}
		p.sow(*p.Crop, p.ReadyAt.Add(-rule.growsIn))
	}
	ids := make([]string, 0, len(f.Inventory))
	for id := range f.Inventory {
		ids = append(ids, id)
	}
	sort.Strings(ids)
	for _, id := range ids {
		item, ok := shopByID[id]
		if ok && item.Category != "sementes" && id != "gasolina" && f.Inventory[id] > 0 {
			if err := f.placePurchased(item, f.Inventory[id], time.Time{}); err != nil {
				return err
			}
		}
	}
	return nil
}
