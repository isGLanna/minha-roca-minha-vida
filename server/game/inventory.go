package farm

import (
	"fmt"
	"slices"
	"strings"
	"time"

	"terreno/apps/backend/src/problem"

	"terreno/farm/server/game/inventory"
)

// As peças de entrada usam IDs próprios no caderno, mesmo quando há
// exemplares da mesma espécie à venda. Não entram no catálogo de compras.
var starterItems = []ShopItem{
	{ID: "base-curral", Name: "Curral", Category: "construcoes"},
	{ID: "base-estabulo", Name: "Estábulo", Category: "construcoes"},
	{ID: "base-macieira", Name: "Macieira", Category: "arvores"},
	{ID: "base-mangueira", Name: "Mangueira", Category: "arvores"},
	{ID: "base-coqueiro", Name: "Coqueiro", Category: "arvores"},
}

func starterObject(id string) (WorldObject, bool) {
	for _, o := range initialObjects() {
		if o.ID == id {
			return o, true
		}
	}
	return WorldObject{}, false
}

func (f *Farm) storeObject(id string) error {
	for i, o := range f.Objects {
		if o.ID != id {
			continue
		}
		if len(o.Residents) > 0 {
			return occupiedShelter()
		}
		// Grupos adquiridos já contam no inventário. Remover a peça
		// libera as unidades para uso, sem creditá-las novamente.
		if _, initial := starterObject(id); initial {
			f.Inventory[id] = 1
		}
		if i := f.youngIndex(o.Kind, id); i >= 0 {
			f.YoungAnimals[i].Object = ""
		}
		f.Objects = slices.Delete(f.Objects, i, i+1)
		return nil
	}
	return problem.New(400, "unknown_object", "Escolha um objeto da fazenda.")
}

func (f *Farm) restoreStarter(o WorldObject, c Command, now time.Time) error {
	if f.Inventory[o.ID] < 1 {
		return problem.New(409, "no_item", "Esta peça não está guardada.")
	}
	if usesQuarter(o.Kind) {
		if err := f.positionProducer(&o, c); err != nil {
			return err
		}
	} else {
		if c.Slot != nil {
			return invalidTreeSlot()
		}
		pos, err := f.site(o, [2]int{o.Col, o.Row}, c.Col, c.Row)
		if err != nil {
			return err
		}
		o.Col, o.Row = pos[0], pos[1]
	}
	if rule, ok := producers[o.Kind]; ok {
		o.Production = rule.Next(o.Quantity, now)
	}
	inventory.UseUnit(f.Inventory, o.ID)
	f.Objects = append(f.Objects, o)
	return nil
}

func (f *Farm) funds(item ShopItem) (*int, error) {
	if f.level() < item.Level {
		return nil, problem.New(409, "level_locked", fmt.Sprintf("Disponível a partir do nível %d.", item.Level))
	}
	balance := &f.Coins
	if item.Currency == "greenCoins" {
		balance = &f.GreenCoins
	}
	if *balance < item.Price {
		return nil, problem.New(409, "insufficient_funds", "Saldo insuficiente para este item.")
	}
	return balance, nil
}

func (f *Farm) consumeSeed(id string, giftOnly bool) error {
	// Estoque legado e presentes dispensam a compra e o desbloqueio.
	if f.Inventory[id] > 0 {
		inventory.UseUnit(f.Inventory, id)
		return nil
	}
	if giftOnly {
		return problem.New(409, "no_seed", "Essa semente já foi usada. Escolha outra para plantar.")
	}
	item, ok := shopByID[id]
	if !ok || item.Category != "sementes" {
		return problem.New(400, "invalid_crop", "Semente desconhecida.")
	}
	if item.PackSize > 0 {
		return problem.New(409, "no_seed", "Compre um pacote na loja antes de plantar.")
	}
	balance, err := f.funds(item)
	if err != nil {
		return err
	}
	*balance -= item.Price
	return nil
}

// O inventário inclui as peças no terreno. As peças iniciais não são vendáveis.
func (f *Farm) placed(id string) (units, last int) {
	last = -1
	for i, o := range f.Objects {
		for _, resident := range o.Residents {
			if resident.Kind == id {
				units++
			}
		}
		if o.Kind == id && !strings.HasPrefix(o.ID, "base-") {
			units += o.Quantity
			last = i
		}
	}
	return units, last
}

func (f *Farm) inventoryCommand(c Command, item ShopItem, now time.Time) error {
	if c.Type == "buy" {
		if c.Currency == "coins" && item.CoinPrice > 0 {
			item.Price, item.Currency = item.CoinPrice, "coins"
		} else if c.Currency != "" && c.Currency != item.Currency {
			return problem.New(400, "invalid_currency", "Moeda indisponível para esta compra.")
		}
		if c.ExpectedPrice != 0 && c.ExpectedPrice != item.Price {
			return problem.New(409, "price_changed", "O preço mudou. Confira a loja novamente.")
		}
	}
	if item.InventoryOnly && c.Type != "place" {
		return problem.New(409, "young_animal", "Filhotes não podem ser comprados nem vendidos.")
	}
	if c.Slot != nil && (!usesQuarter(item.ID) || c.Type == "sell") {
		return invalidTreeSlot()
	}
	owned := f.Inventory[item.ID]
	placed, last := f.placed(item.ID)
	if c.Type == "sell" {
		if owned <= 0 || item.SellPrice <= 0 {
			return problem.New(409, "no_item", "Não há uma unidade deste item para vender.")
		}
		if owned == placed {
			if last < 0 || len(f.Objects[last].Residents) > 0 {
				return occupiedShelter()
			}
			f.removePlacedUnit(last)
		}
		inventory.UseUnit(f.Inventory, item.ID)
		f.Coins += item.SellPrice
		return nil
	}
	if item.PackSize > 0 || item.Category == "maquinas" || item.Category == "insumos" {
		if c.Type != "buy" {
			return problem.New(400, "inventory_only", "Use este item pelo caderno.")
		}
		if item.Category == "maquinas" && owned > 0 {
			return problem.New(409, "already_owned", "Você já possui esta máquina.")
		}
		balance, err := f.funds(item)
		if err != nil {
			return err
		}
		*balance -= item.Price
		f.Inventory[item.ID] += max(1, item.PackSize)
		return nil
	}
	if item.Category == "sementes" {
		return problem.New(400, "plant_only", "Escolha a semente e plante diretamente em um canteiro.")
	}
	var balance *int
	if c.Type == "buy" {
		var err error
		balance, err = f.funds(item)
		if err != nil {
			return err
		}
	} else if owned <= placed {
		return problem.New(409, "no_item", "Não há uma unidade guardada para colocar.")
	}
	if usesQuarter(item.ID) {
		if err := f.placeProducer(item.ID, c, now); err != nil {
			return err
		}
		if i := f.youngIndex(item.ID, ""); i >= 0 {
			o := &f.Objects[len(f.Objects)-1]
			f.YoungAnimals[i].Object = o.ID
			at := f.YoungAnimals[i].GrowAt
			o.GrowAt = &at
		}
	} else if item.ID == "caminho" {
		if c.Type == "place" && c.Col == nil && c.Row == nil {
			pos, err := f.freePosition([2]int{}, nil, nil)
			if err != nil {
				return err
			}
			c.Col, c.Row = &pos[0], &pos[1]
		}
		if err := f.placePath(c.Col, c.Row); err != nil {
			return err
		}
	} else if err := f.placeGroup(item, placed+1, now, c.Col, c.Row); err != nil {
		return err
	}
	if balance != nil {
		*balance -= item.Price
		f.Inventory[item.ID]++
	}
	return nil
}

func (f *Farm) removePlacedUnit(index int) {
	o := &f.Objects[index]
	if o.Quantity == 1 {
		f.Objects = slices.Delete(f.Objects, index, index+1)
		return
	}
	o.Quantity--
	// Os últimos exemplares adicionados ainda podem estar fora do ciclo atual.
	// Se o grupo ativo diminuiu, preserve o prazo e retire só a fração vendida.
	if p := o.Production; p != nil && p.Quantity > o.Quantity {
		p.Coins -= p.Coins / p.Quantity
		p.XP -= p.XP / p.Quantity
		p.Quantity--
	}
}
