package farm

import "slices"

// O valor usa centavos de real. O navegador escolhe apenas o pacote.
type GreenPack struct {
	ID     string `json:"id"`
	Coins  int    `json:"coins"`
	Amount int    `json:"amount"`
}

var greenPacks = []GreenPack{
	{"folha-10", 10, 249},
	{"folha-25", 25, 490},
	{"folha-50", 50, 890},
	{"folha-100", 100, 1590},
}

func FindPack(id string) (GreenPack, bool) {
	for _, p := range greenPacks {
		if p.ID == id {
			return p, true
		}
	}
	return GreenPack{}, false
}

// Sessões criadas com o catálogo anterior ainda podem ser confirmadas.
func SettledPack(id string) (GreenPack, bool) {
	if id == "folha-90" {
		return GreenPack{id, 90, 1490}, true
	}
	return FindPack(id)
}

func GreenPacks() []GreenPack { return slices.Clone(greenPacks) }
