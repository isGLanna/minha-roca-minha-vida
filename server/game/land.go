package farm

import (
	"errors"
	"slices"
	"sort"
	"time"

	"terreno/apps/backend/src/identifier"
	"terreno/apps/backend/src/problem"

	"terreno/farm/server/game/farming"
	"terreno/farm/server/game/terrain"
)

type Bounds = terrain.Bounds

var initialBounds = Bounds{MinCol: -2, MaxCol: 5, MinRow: -2, MaxRow: 5}

func (f *Farm) expand(c Command) error {
	next := f.Bounds
	if err := next.Expand(c.Direction); err != nil {
		return err
	}
	count := max(0, (f.Bounds.MaxCol-f.Bounds.MinCol+f.Bounds.MaxRow-f.Bounds.MinRow-14)/2)
	if f.level() < 4*(count+1) {
		return problem.New(409, "level_locked", "Libere uma nova expansão a cada quatro níveis.")
	}
	var balance *int
	var cost int
	switch c.Currency {
	case "", "greenCoins": // Clientes antigos enviam somente a direção e pagam em notas.
		balance = &f.GreenCoins
		cost = 5 + 2*count
	case "coins":
		balance = &f.Coins
		cost = (next.Area() - f.Bounds.Area()) * terrain.CoinsPerCell
	default:
		return problem.New(400, "invalid_currency", "Escolha moedas ou notas para expandir.")
	}
	if c.ExpectedPrice != 0 && c.ExpectedPrice != cost {
		return problem.New(409, "price_changed", "O preço mudou. Confira a expansão novamente.")
	}
	if *balance < cost {
		return problem.New(409, "insufficient_funds", "Saldo insuficiente para expandir.")
	}
	*balance -= cost
	f.Bounds = next
	return nil
}

type WorldObject struct {
	Wide       bool          `json:"wide,omitempty"`
	Rotation   int           `json:"rotation,omitempty"`
	ID         string        `json:"id"`
	Kind       string        `json:"kind"`
	Col        int           `json:"col"`
	Row        int           `json:"row"`
	Blocking   bool          `json:"blocking"`
	Quantity   int           `json:"quantity"`
	Production *Production   `json:"production,omitempty"`
	Slot       int           `json:"slot"`
	BirthAt    *time.Time    `json:"birthAt,omitempty"`
	GrowAt     *time.Time    `json:"growAt,omitempty"`
	Residents  []WorldObject `json:"residents,omitempty"`
}

func initialObjects() []WorldObject {
	return []WorldObject{
		{ID: "base-curral", Kind: "curral", Wide: true, Col: -2, Row: -2, Blocking: true, Quantity: 1},
		{ID: "base-estabulo", Kind: "estabulo", Wide: true, Col: 2, Row: -2, Blocking: true, Quantity: 1},
		{ID: "base-macieira", Kind: "macieira", Col: -2, Row: 1, Blocking: true, Quantity: 1},
		{ID: "base-mangueira", Kind: "mangueira", Col: -2, Row: 3, Blocking: true, Quantity: 1},
		{ID: "base-coqueiro", Kind: "coqueiro", Col: 5, Row: 2, Blocking: true, Quantity: 1},
	}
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

// A segunda célula do estábulo e do celeiro acompanha a fachada.
func (o WorldObject) extension() [2]int {
	if o.Rotation == 1 || o.Rotation == 2 {
		return [2]int{o.Col, o.Row + 1}
	}
	return [2]int{o.Col + 1, o.Row}
}

func (o WorldObject) extraCells() [][2]int {
	if !o.Wide {
		return nil
	}
	if o.Kind == "curral" {
		return [][2]int{{o.Col + 1, o.Row}, {o.Col, o.Row + 1}, {o.Col + 1, o.Row + 1}}
	}
	return [][2]int{o.extension()}
}

// Se não houver espaço livre, mantém o curral antigo compacto até a próxima mudança.
func (f *Farm) ExpandPens() {
	for i, o := range f.Objects {
		if o.Kind != "curral" || o.Wide {
			continue
		}
		o.Wide = true
		if pos, err := f.site(o, [2]int{o.Col, o.Row}, nil, nil); err == nil {
			o.Col, o.Row = pos[0], pos[1]
			f.Objects[i] = o
		}
	}
}

func (f *Farm) rotateObject(id string) error {
	for i := range f.Objects {
		o := &f.Objects[i]
		if id != "" && o.ID == id {
			next := *o
			next.Rotation = (o.Rotation + 1) % 4
			if terrain.AnimalWidth(next.Kind) == 2 {
				if err := f.rotateAnimal(&next); err != nil {
					return err
				}
			} else if next.Wide {
				if _, err := f.site(next, [2]int{}, &next.Col, &next.Row); err != nil {
					return err
				}
			}
			*o = next
			return nil
		}
	}
	return problem.New(400, "unknown_object", "Escolha um objeto da fazenda.")
}

// O cliente confirma a cultura que será descartada. Um comando antigo
// para solo vazio nunca pode destruir uma plantação que surgiu depois.
func (f *Farm) removePlot(id *int, crop string) error {
	i, err := f.plotIndex(id)
	if err != nil {
		return err
	}
	p := f.Plots[i]
	if (p.Crop != nil && *p.Crop != crop) || (p.Crop == nil && crop != "") {
		return problem.New(409, "occupied", "O canteiro mudou. Confira a plantação antes de remover.")
	}
	if p.Fertilized {
		f.changeDoses(1)
	}
	f.Plots = slices.Delete(f.Plots, i, i+1)
	return nil
}

// Objetos transitáveis também ocupam o espaço para construir e arar.
func (f *Farm) plotAt(col, row *int) (*Plot, error) {
	if col == nil || row == nil {
		return nil, problem.New(400, "invalid_cell", "Informe a coluna e a linha.")
	}
	if !f.Bounds.Contains(*col, *row) {
		return nil, problem.New(409, "outside_bounds", "Expanda o terreno antes de usar esta célula.")
	}
	for _, o := range f.Objects {
		if o.Col == *col && o.Row == *row || slices.Contains(o.extraCells(), [2]int{*col, *row}) {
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
			if o.ID == c.Object && (o.Wide || o.Kind == "curral") {
				if c.Slot != nil || c.Col == nil || c.Row == nil {
					return problem.New(400, "invalid_cell", "Escolha o início da construção.")
				}
				next := *o
				next.Wide = true
				if _, err := f.site(next, [2]int{}, c.Col, c.Row); err != nil {
					return err
				}
				o.Wide = true
				o.Col, o.Row = *c.Col, *c.Row
				return nil
			}
			if o.ID == c.Object && usesQuarter(o.Kind) {
				if c.Col == nil || c.Row == nil {
					return problem.New(400, "invalid_cell", "Informe a coluna e a linha.")
				}
				return f.positionProducer(o, c)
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
	id := terrain.MaxSize*terrain.MaxSize + int(f.Version)
	f.Plots = append(f.Plots, Plot{ID: id, Col: *col, Row: *row})
	return nil
}

// A primeira compra coloca a peça. As próximas atualizam o grupo na mesma célula.
var preferredCell = map[string][2]int{
	"galinha": {3, 4}, "porco": {4, 4}, "vaca": {5, 5}, "cavalo": {5, 4}, "carneiro": {4, 5},
	"mangueira": {-2, -2}, "coqueiro": {5, -1}, "goiabeira": {-2, 5},
	"cajueiro": {-1, -2}, "cajazeira": {0, -2},
	"bananeira": {-2, 0}, "macieira": {-1, 5}, "cerejeira": {1, 5}, "poco": {-1, -2},
	"galinheiro": {4, 2}, "moinho": {3, -2}, "celeiro": {5, -2}, "cabana": {2, 5}, "estabulo": {5, 1}, "oficina": {4, -2},
	"feno": {3, 5}, "cerca": {4, 3}, "fogueira": {1, 3}, "lagoa": {5, 0},
}

func (f *Farm) placePurchased(item ShopItem, quantity int, at time.Time) error {
	return f.placeGroup(item, quantity, at, nil, nil)
}

func (f *Farm) placeGroup(item ShopItem, quantity int, at time.Time, col, row *int) error {
	id := "item-" + item.ID
	// Cada instalação mantém uma lista independente de moradores.
	if item.ID == "galinheiro" || item.ID == "curral" {
		id += "-" + identifier.Hex(8)
		quantity = 1
	}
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
	o := WorldObject{ID: id, Kind: item.ID, Wide: item.ID == "curral" || item.ID == "celeiro" || item.ID == "estabulo", Blocking: item.Category != "animais", Quantity: quantity}
	pos, err := f.site(o, preferredCell[item.ID], col, row)
	if err != nil {
		return err
	}
	o.Col, o.Row = pos[0], pos[1]
	if rule, ok := producers[item.ID]; ok && !at.IsZero() {
		o.Production = rule.Next(quantity, at)
	}
	f.Objects = append(f.Objects, o)
	return nil
}

func (f *Farm) freePosition(pos [2]int, col, row *int) ([2]int, error) {
	return f.site(WorldObject{}, pos, col, row)
}

func (f *Farm) site(piece WorldObject, pos [2]int, col, row *int) ([2]int, error) {
	used := make(map[[2]int]bool, len(f.Objects)+len(f.Plots))
	for _, o := range f.Objects {
		if piece.ID != "" && o.ID == piece.ID {
			continue
		}
		used[[2]int{o.Col, o.Row}] = true
		for _, cell := range o.extraCells() {
			used[cell] = true
		}
	}
	for _, p := range f.Plots {
		used[[2]int{p.Col, p.Row}] = true
	}
	free := func(p [2]int) bool { return !used[p] && f.Bounds.Contains(p[0], p[1]) }
	fits := func(p [2]int) bool {
		piece.Col, piece.Row = p[0], p[1]
		for _, cell := range piece.extraCells() {
			if !free(cell) {
				return false
			}
		}
		return free(p)
	}
	if col != nil || row != nil {
		if !piece.Wide {
			if err := f.requireFreeCell(col, row); err != nil {
				return pos, err
			}
		}
		if col == nil || row == nil {
			return pos, problem.New(400, "invalid_cell", "Informe a coluna e a linha.")
		}
		pos = [2]int{*col, *row}
		if !fits(pos) {
			return pos, problem.New(409, "blocked_cell", "A construção precisa de espaço livre dentro da fazenda.")
		}
		return pos, nil
	}
	if fits(pos) {
		return pos, nil
	}
	for row := f.Bounds.MinRow; row <= f.Bounds.MaxRow; row++ {
		for col := f.Bounds.MinCol; col <= f.Bounds.MaxCol; col++ {
			cell := [2]int{col, row}
			if fits(cell) {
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
	rot := farming.RotAt(ready, duration)
	p.Crop, p.PlantedAt, p.ReadyAt, p.RotAt = &crop, &at, &ready, &rot
	p.Stage = ""
}
func (p *Plot) clear() { *p = Plot{ID: p.ID, Col: p.Col, Row: p.Row} }
func (p Plot) stageAt(now time.Time) string {
	if p.Crop == nil {
		return "empty"
	}
	return farming.StageAt(*p.PlantedAt, *p.ReadyAt, *p.RotAt, now)
}

// RefreshStages calcula os estágios exibidos no instante do snapshot.
func (f *Farm) RefreshStages(now time.Time) {
	f.ExpandPens()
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
