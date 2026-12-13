package farm

import (
	"slices"
	"time"

	"terreno/platform/backend/problem"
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

type Avatar struct {
	Skin  string `json:"pele"`
	Shirt string `json:"roupa"`
	Hat   string `json:"chapeu"`
	Face  string `json:"rosto,omitempty"`
	Hair  string `json:"cabelo,omitempty"`
	Sex   string `json:"sexo,omitempty"`
}

func (a Avatar) valid() bool {
	return slices.Contains([]string{"", "1", "2", "3", "4"}, a.Hair) && slices.Contains([]string{"", "masculino", "feminino"}, a.Sex) &&
		slices.Contains([]string{"porcelana", "clara", "mel", "media", "escura", "cafe", "branca", "preta", "azul", "rosa", "vermelha", "verde"}, a.Skin) &&
		slices.Contains([]string{"", "sorriso", "alegre", "piscada", "oculos"}, a.Face) &&
		slices.Contains([]string{"verde", "azul", "terracota"}, a.Shirt) &&
		slices.Contains([]string{"palha", "pano", "nenhum"}, a.Hat)
}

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
	Coins       int            `json:"coins"`
	GreenCoins  int            `json:"greenCoins"`
	Inventory   map[string]int `json:"inventory"`
	LevelPrizes []levelPrize   `json:"levelPrizes"`
	Products    map[string]int `json:"products"`
	XP          int            `json:"xp"`
	Version     uint64         `json:"version"`
	Plots       []Plot         `json:"plots"`
	Bounds      Bounds         `json:"bounds"`
	Objects     []WorldObject  `json:"objects"`
	Avatar      Avatar         `json:"avatar"`
}

type Command struct {
	ID        string  `json:"id"`
	Type      string  `json:"type"`
	Plot      *int    `json:"plot,omitempty"`
	Crop      string  `json:"crop,omitempty"`
	Avatar    *Avatar `json:"avatar,omitempty"`
	Item      string  `json:"item,omitempty"`
	Col       *int    `json:"col,omitempty"`
	Row       *int    `json:"row,omitempty"`
	Slot      *int    `json:"slot,omitempty"`
	Direction string  `json:"direction,omitempty"`
	Object    string  `json:"object,omitempty"`
	GiftOnly  bool    `json:"giftOnly,omitempty"`
}

// New prepara a fazenda inicial de uma conta.
func New(now time.Time) Farm {
	f := Farm{Coins: 40, Inventory: make(map[string]int), Products: make(map[string]int), Version: 1, Avatar: Avatar{Skin: "media", Shirt: "verde", Hat: "palha"}, Bounds: initialBounds, Objects: starterObjects(now), Plots: make([]Plot, 12)}
	f.grant(levelRewards[0])
	for i := range f.Plots {
		f.Plots[i] = Plot{ID: i, Col: i % 4, Row: i / 4}
	}
	for i, crop := range []string{"milho", "cenoura"} {
		f.Plots[i].sow(crop, now.Add(-crops[crop].growsIn))
	}
	return f
}

// Apply executa um comando e avança a versão em caso de sucesso.
func (f *Farm) Apply(c Command, now time.Time) error {
	switch c.Type {
	case "removeObject":
		if err := f.storeObject(c.Object); err != nil {
			return err
		}
	case "removePlot":
		if err := f.removePlot(c.Plot); err != nil {
			return err
		}
	case "machine":
		if err := f.runMachine(c, now); err != nil {
			return err
		}
	case "move":
		if err := f.move(c); err != nil {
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
		next := f.Bounds
		if err := next.expand(c.Direction); err != nil {
			return err
		}
		count := max(0, (f.Bounds.MaxCol-f.Bounds.MinCol+f.Bounds.MaxRow-f.Bounds.MinRow-14)/2)
		if f.level() < 5*(count+1) {
			return problem.New(409, "level_locked", "Libere uma nova expansão a cada cinco níveis.")
		}
		cost := 5 + 2*count
		if f.GreenCoins < cost {
			return problem.New(409, "insufficient_funds", "Notas insuficientes para expandir.")
		}
		f.GreenCoins -= cost
		f.Bounds = next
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
		if c.Avatar == nil || !c.Avatar.valid() {
			return problem.New(400, "invalid_avatar", "Escolha uma opção válida para cada parte do avatar.")
		}
		f.Avatar = *c.Avatar
	case "plant", "harvest", "clear", "fertilize":
		p, err := f.plot(c.Plot)
		if err != nil {
			return err
		}
		if p.NeedsTilling && (c.Type == "plant" || c.Type == "fertilize") {
			return problem.New(409, "needs_tilling", "Prepare a terra com a pá antes de plantar ou adubar.")
		}
		switch c.Type {
		case "fertilize":
			if p.Crop != nil && !now.Before(*p.ReadyAt) {
				return problem.New(409, "too_late_to_fertilize", "Adube a terra antes de a plantação amadurecer.")
			}
			if p.Fertilized {
				return problem.New(409, "already_fertilized", "Este canteiro já recebeu adubo.")
			}
			if f.Inventory["adubo"] < 1 {
				return problem.New(409, "no_fertilizer", "Compre adubo na loja antes de adubar.")
			}
			f.useUnit("adubo")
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
		case "harvest":
			if p.Crop == nil {
				return problem.New(409, "empty", "Este canteiro está vazio.")
			}
			if now.Before(*p.ReadyAt) {
				return problem.New(409, "growing", "A plantação ainda está crescendo.")
			}
			if !now.Before(*p.RotAt) {
				return problem.New(409, "rotten", "A safra apodreceu. Limpe o canteiro com a pá.")
			}
			f.harvestReady(p)
		}
	default:
		return problem.New(400, "unknown_command", "Ação desconhecida.")
	}
	f.Version++
	return nil
}
