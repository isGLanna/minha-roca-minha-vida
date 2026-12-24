package farm

import (
	"math/rand/v2"
	"time"

	"terreno/farm/server/game/inventory"
)

// YoungAnimal acompanha a cria também enquanto não há um objeto no terreno.
type YoungAnimal struct {
	Kind   string    `json:"kind"`
	Adult  string    `json:"adult"`
	GrowAt time.Time `json:"growAt"`
	Object string    `json:"object,omitempty"`
}

var adults = map[string]string{
	"pintinho": "galinha", "leitao": "porco", "cordeiro": "carneiro",
	"bezerro": "vaca", "potro": "cavalo",
}

type family struct {
	mate, young, adult string
}

var families = map[string]family{
	"vaca":           {"boi", "bezerro", "vaca"},
	"nelore":         {"boi", "bezerro", "nelore"},
	"holandesa":      {"boi", "bezerro", "holandesa"},
	"egua":           {"cavalo", "potro", "cavalo"},
	"galinha":        {"", "pintinho", "galinha"},
	"galinha-branca": {"", "pintinho", "galinha-branca"},
	"carneiro":       {"", "cordeiro", "carneiro"},
	"porco":          {"", "leitao", "porco"},
}

func deadline(start time.Time, minDays, maxDays int) time.Time {
	const day = 24 * 60 * 60
	seconds := minDays*day + rand.IntN((maxDays-minDays)*day+1)
	return start.UTC().Add(time.Duration(seconds) * time.Second)
}

func (f *Farm) youngIndex(kind, object string) int {
	if _, ok := adults[kind]; !ok {
		return -1
	}
	for i, y := range f.YoungAnimals {
		if y.Kind == kind && y.Object == object {
			return i
		}
	}
	return -1
}

func (f *Farm) addYoung(kind, adult string, start time.Time, o *WorldObject) {
	y := YoungAnimal{Kind: kind, Adult: adult, GrowAt: deadline(start, 2, 7)}
	if o != nil {
		y.Object = o.ID
		at := y.GrowAt
		o.GrowAt = &at
	}
	f.YoungAnimals = append(f.YoungAnimals, y)
}

func (f *Farm) herdMembers(yield func(*WorldObject) bool) {
	for i := range f.Objects {
		o := &f.Objects[i]
		if !yield(o) {
			return
		}
		for j := range o.Residents {
			if !yield(&o.Residents[j]) {
				return
			}
		}
	}
}

// Uma mudança de instalação altera a ordem dos objetos da fazenda.
// Reservar os pares já formados primeiro evita reiniciar a gestação.
func (f *Farm) mothers(yield func(*WorldObject) bool) {
	for _, scheduled := range []bool{true, false} {
		for o := range f.herdMembers {
			if (o.BirthAt != nil) == scheduled && !yield(o) {
				return
			}
		}
	}
}

// Animais soltos e alojados formam pares. Cada fêmea bovina ou equina recebe
// um prazo. Nos demais grupos, um prazo para cada dois adultos.
func (f *Farm) pairAnimals(now time.Time, apply bool) bool {
	available := map[string]int{}
	for o := range f.herdMembers {
		kind := o.Kind
		if kind == "boi" || kind == "cavalo" {
			available[kind]++
		} else if family, ok := families[kind]; ok && family.mate == "" {
			available[family.young]++
		}
	}
	changed := false
	for o := range f.mothers {
		family, ok := families[o.Kind]
		if !ok {
			continue
		}
		paired := available[family.mate] > 0
		if family.mate == "" {
			paired = available[family.young] >= 2
			available[family.young] -= 2
		}
		if !paired && o.BirthAt == nil || paired && o.BirthAt != nil && now.Before(*o.BirthAt) {
			continue
		}
		if !apply {
			return true
		}
		changed = true
		if !paired {
			o.BirthAt = nil
			continue
		}
		// O crescimento conta desde a data de nascimento, mesmo offline.
		if o.BirthAt != nil {
			f.Inventory[family.young]++
			f.addYoung(family.young, family.adult, *o.BirthAt, nil)
		}
		next := deadline(now, 7, 14)
		o.BirthAt = &next
	}
	return changed
}

func (f *Farm) missingYoung() bool {
	total := 0
	for kind := range adults {
		total += f.Inventory[kind]
	}
	return total > len(f.YoungAnimals)
}

// O estoque de versões anteriores contém apenas quantidades. Inicie os
// prazos ausentes uma vez, preservando as crias que já possuem uma data.
func (f *Farm) startLegacyGrowth(now time.Time) {
	remaining := map[string]int{}
	for kind := range adults {
		remaining[kind] = f.Inventory[kind]
	}
	for _, y := range f.YoungAnimals {
		remaining[y.Kind]--
	}
	for i := range f.Objects {
		o := &f.Objects[i]
		if remaining[o.Kind] > 0 && f.youngIndex(o.Kind, o.ID) < 0 {
			f.addYoung(o.Kind, adults[o.Kind], now, o)
			remaining[o.Kind]--
		}
	}
	for kind, n := range remaining {
		for range n {
			f.addYoung(kind, adults[kind], now, nil)
		}
	}
}

func (f *Farm) advanceHerd(now time.Time) {
	if f.missingYoung() {
		f.startLegacyGrowth(now)
	}
	f.pairAnimals(now, true)
	kept := f.YoungAnimals[:0]
	grew := false
	for _, y := range f.YoungAnimals {
		if now.Before(y.GrowAt) {
			kept = append(kept, y)
			continue
		}
		inventory.UseUnit(f.Inventory, y.Kind)
		f.Inventory[y.Adult]++
		if y.Object != "" {
			f.growPlacedAnimal(y.Object, y.Adult, now)
			grew = true
		}
	}
	clear(f.YoungAnimals[len(kept):])
	f.YoungAnimals = kept
	if grew {
		f.pairAnimals(now, true)
	}
}

// HerdDue permite ler uma fazenda sem bloquear a linha quando nada mudou.
func (f *Farm) HerdDue(now time.Time) bool {
	for _, y := range f.YoungAnimals {
		if !now.Before(y.GrowAt) {
			return true
		}
	}
	return f.missingYoung() || f.pairAnimals(now, false)
}

// RefreshHerd é executado sob bloqueio da linha, inclusive na reconexão.
func (f *Farm) RefreshHerd(now time.Time) bool {
	if !f.HerdDue(now) {
		return false
	}
	f.advanceHerd(now)
	f.Version++
	return true
}
