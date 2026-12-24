package farm

import (
	"slices"
	"time"

	"terreno/apps/backend/src/problem"
)

const shelterCycles = 3

func (o WorldObject) capacity() int {
	switch o.Kind {
	case "galinheiro", "curral", "celeiro", "estabulo":
		return 9 * (1 + len(o.extraCells()))
	}
	return 0
}

func occupiedShelter() error {
	return problem.New(409, "occupied_shelter", "Retire os animais da instalação antes de guardar ou vender.")
}

func (f *Farm) findResident(id string) (*WorldObject, int) {
	for i := range f.Objects {
		o := &f.Objects[i]
		for j := range o.Residents {
			if o.Residents[j].ID == id {
				return o, j
			}
		}
	}
	return nil, -1
}

func (f *Farm) moveWithShelter(c Command, now time.Time) error {
	if c.ShelterID != "" {
		if c.Object == "" || c.Plot != nil || c.Col != nil || c.Row != nil || c.Slot != nil {
			return problem.New(400, "invalid_target", "Escolha um animal e uma instalação.")
		}
		return f.houseAnimal(c.Object, c.ShelterID, now)
	}
	if c.Object != "" {
		if shelter, index := f.findResident(c.Object); index >= 0 {
			if c.Plot != nil || c.Col == nil || c.Row == nil {
				return problem.New(400, "invalid_cell", "Escolha uma posição no terreno.")
			}
			animal := shelter.Residents[index]
			if err := f.positionProducer(&animal, c); err != nil {
				return err
			}
			// Retirar o animal recolhe o que estiver pronto, sem perder a produção.
			if p := animal.Production; p != nil && !now.Before(p.ReadyAt) {
				if err := f.collectProducer(&animal, now, true); err != nil {
					return err
				}
			}
			shelter.Residents = slices.Delete(shelter.Residents, index, index+1)
			f.Objects = append(f.Objects, animal)
			return nil
		}
	}
	return f.move(c)
}

func (f *Farm) houseAnimal(id, destination string, now time.Time) error {
	index := slices.IndexFunc(f.Objects, func(o WorldObject) bool { return o.ID == id })
	if index < 0 {
		return problem.New(400, "unknown_object", "Escolha um animal que esteja no terreno.")
	}
	animal := f.Objects[index]
	item := shopByID[animal.Kind]
	if item.Category != "animais" || item.InventoryOnly || animal.Quantity != 1 {
		return problem.New(400, "invalid_resident", "Somente animais adultos podem ser alojados.")
	}
	for i := range f.Objects {
		shelter := &f.Objects[i]
		if shelter.ID != destination || shelter.capacity() == 0 {
			continue
		}
		if shelter.Kind == "galinheiro" && animal.Kind != "galinha" && animal.Kind != "galinha-branca" {
			return problem.New(409, "invalid_resident", "O galinheiro recebe apenas galinhas adultas.")
		}
		if len(shelter.Residents) >= shelter.capacity() {
			return problem.New(409, "shelter_full", "Esta instalação está cheia.")
		}
		// Antes de entrar, o animal solto podia guardar somente uma coleta.
		if p := animal.Production; p != nil && p.ReadyAt.Before(now) {
			cycle := *p
			cycle.ReadyAt = now.UTC()
			animal.Production = &cycle
		}
		shelter.Residents = append(shelter.Residents, animal)
		f.Objects = slices.Delete(f.Objects, index, index+1)
		return nil
	}
	return problem.New(400, "invalid_shelter", "Escolha um galinheiro, um curral, um estábulo ou um celeiro.")
}
