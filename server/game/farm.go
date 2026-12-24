package farm

import (
	"maps"
	"slices"
	"time"

	"terreno/apps/backend/src/problem"

	"terreno/farm/server/game/economy"
	"terreno/farm/shared/contracts"
	"terreno/farm/shared/schemas"
)

type cropRule struct {
	cost, reward, xp int
	growsIn          time.Duration
}

// Apenas safras antigas podem usar esta regra. A loja vende a goiabeira.
var legacyGuava = cropRule{24, 15774, 36, 36 * time.Hour}

func plantedCrop(id string) (cropRule, bool) {
	if id == "goiaba" {
		return legacyGuava, true
	}
	rule, ok := crops[id]
	return rule, ok
}

var crops = make(map[string]cropRule)

type Avatar = contracts.Avatar

type Plot struct {
	ID           int        `json:"id"`
	Col          int        `json:"col"`
	Row          int        `json:"row"`
	Crop         *string    `json:"crop"`
	PlantedAt    *time.Time `json:"plantedAt"`
	ReadyAt      *time.Time `json:"readyAt"`
	RotAt        *time.Time `json:"rotAt"`
	Stage        string     `json:"stage,omitempty"`
	Fertilized   bool       `json:"fertilized"`
	NeedsTilling bool       `json:"needsTilling"`
}

type Farm struct {
	Coins        int            `json:"coins"`
	GreenCoins   int            `json:"greenCoins"`
	Inventory    map[string]int `json:"inventory"`
	YoungAnimals []YoungAnimal  `json:"youngAnimals"`
	LevelPrizes  []levelPrize   `json:"levelPrizes"`
	Products     map[string]int `json:"products"`
	XP           int            `json:"xp"`
	Version      uint64         `json:"version"`
	Plots        []Plot         `json:"plots"`
	Bounds       Bounds         `json:"bounds"`
	Objects      []WorldObject  `json:"objects"`
	Avatar       Avatar         `json:"avatar"`
}

type Command = contracts.Command

// New prepara a fazenda inicial de uma conta.
func New(now time.Time) Farm {
	f := Farm{Coins: 40, Inventory: make(map[string]int), Products: make(map[string]int), Version: 1, Avatar: Avatar{Skin: "media", Shirt: "verde", Hat: "palha"}, Bounds: initialBounds, Objects: starterObjects(now), Plots: make([]Plot, 12)}
	f.YoungAnimals = []YoungAnimal{}
	f.grant(levelRewards[0])
	for i := range f.Plots {
		f.Plots[i] = Plot{ID: i, Col: i % 4, Row: i / 4}
	}
	for i, crop := range []string{"mirtilo", "cenoura"} {
		f.Plots[i].sow(crop, now.Add(-crops[crop].growsIn))
	}
	return f
}

// Apply executa um comando e avança a versão em caso de sucesso.
func (f *Farm) Apply(c Command, now time.Time) error {
	f.ExpandPens()
	if !f.HerdDue(now) {
		return f.applyCommand(c, now)
	}
	// Faça aniversários e nascimentos antes da venda. Uma rejeição não
	// pode alterar nem o rebanho nem os prazos da fazenda original.
	next := *f
	next.Inventory = maps.Clone(f.Inventory)
	next.YoungAnimals = slices.Clone(f.YoungAnimals)
	next.Objects = slices.Clone(f.Objects)
	for i := range next.Objects {
		next.Objects[i].Residents = slices.Clone(next.Objects[i].Residents)
	}
	next.advanceHerd(now)
	if err := next.applyCommand(c, now); err != nil {
		return err
	}
	*f = next
	return nil
}

func (f *Farm) applyCommand(c Command, now time.Time) error {
	switch c.Type {
	case "removeObject":
		if err := f.storeObject(c.Object); err != nil {
			return err
		}
	case "rotate":
		if err := f.rotateObject(c.Object); err != nil {
			return err
		}
	case "removePlot":
		if err := f.removePlot(c.Plot, c.Crop); err != nil {
			return err
		}
	case "machine":
		if err := f.runMachine(c, now); err != nil {
			return err
		}
	case "move":
		if err := f.moveWithShelter(c, now); err != nil {
			return err
		}
	case "collect":
		if err := f.collect(c.Object, now); err != nil {
			return err
		}
	case "till":
		if err := f.till(c.Col, c.Row); err != nil {
			return err
		}
	case "expand":
		if err := f.expand(c); err != nil {
			return err
		}
	case "buy", "sell", "place":
		if original, ok := starterObject(c.Item); c.Type == "place" && ok {
			if err := f.restoreStarter(original, c, now); err != nil {
				return err
			}
			break
		}
		item, ok := shopByID[c.Item]
		if !ok {
			return problem.New(400, "invalid_item", "Item desconhecido.")
		}
		if err := f.inventoryCommand(c, item, now); err != nil {
			return err
		}
	case "customize":
		if c.Avatar == nil || !schemas.ValidAvatar(*c.Avatar) {
			return problem.New(400, "invalid_avatar", "Escolha uma opção válida para cada parte do avatar.")
		}
		f.Avatar = *c.Avatar
	case "plant", "harvest", "earlyHarvest", "clear", "fertilize":
		p, err := f.plot(c.Plot)
		if err != nil {
			return err
		}
		if p.NeedsTilling && (c.Type == "plant" || c.Type == "fertilize") {
			return problem.New(409, "needs_tilling", "Prepare a terra com a pá antes de plantar ou adubar.")
		}
		switch c.Type {
		case "fertilize":
			if p.Crop != nil {
				return problem.New(409, "too_late_to_fertilize", "Adube a terra antes de plantar.")
			}
			if p.Fertilized {
				return problem.New(409, "already_fertilized", "Este canteiro já recebeu adubo.")
			}
			if f.fertilizerDoses() < 1 {
				return problem.New(409, "no_fertilizer", "Compre adubo na loja antes de adubar.")
			}
			f.changeDoses(-1)
			p.Fertilized = true
		case "clear":
			if p.stageAt(now) != "rotten" {
				return problem.New(409, "not_rotten", "A pá limpa culturas apodrecidas.")
			}
			p.clear()
		case "plant":
			if _, ok := crops[c.Crop]; !ok {
				return problem.New(400, "invalid_crop", "Semente desconhecida.")
			}
			if p.Crop != nil {
				return problem.New(409, "occupied", "Este canteiro já está plantado.")
			}
			if err := f.consumeSeed(c.Crop, c.GiftOnly); err != nil {
				return err
			}
			p.sow(c.Crop, now)
		case "harvest", "earlyHarvest":
			if p.Crop == nil {
				return problem.New(409, "empty", "Este canteiro está vazio.")
			}
			if c.Type == "earlyHarvest" && c.Crop != *p.Crop {
				return problem.New(409, "crop_changed", "A plantação mudou. Confira o canteiro.")
			}
			early := c.Type == "earlyHarvest" && p.stageAt(now) == "early"
			if now.Before(*p.ReadyAt) && !early {
				return problem.New(409, "growing", "A plantação ainda está crescendo.")
			}
			if !now.Before(*p.RotAt) {
				return problem.New(409, "rotten", "A safra apodreceu. Limpe o canteiro com a pá.")
			}
			f.harvestCrop(p, early)
		}
	default:
		return problem.New(400, "unknown_command", "Ação desconhecida.")
	}
	if c.Type == "buy" || c.Type == "sell" || c.Type == "place" || c.Type == "removeObject" {
		f.pairAnimals(now, true)
	}
	f.Version++
	return nil
}

func (f *Farm) fertilizerDoses() int {
	return f.Inventory["adubo"]*economy.DosesPerBag + f.Inventory["adubo-dose"]
}

// Só sacos inteiros ficam disponíveis para revenda.
func (f *Farm) changeDoses(delta int) {
	n := f.fertilizerDoses() + delta
	f.Inventory["adubo"], f.Inventory["adubo-dose"] = n/economy.DosesPerBag, n%economy.DosesPerBag
	for _, key := range []string{"adubo", "adubo-dose"} {
		if f.Inventory[key] == 0 {
			delete(f.Inventory, key)
		}
	}
}
