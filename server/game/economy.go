package farm

import "slices"

const rareSeedTier = 4

// Ordem histórica do lucro líquido diário por unidade dentro de cada tier.
// A posição comprime os extremos sem recalcular a referência a cada compra.
var cropRanks = map[int][]string{
	1: {"espinafre", "feijao", "amendoim", "morango", "milho", "cenoura", "trigo", "melancia", "couve", "quiabo", "batata-doce", "abacaxi", "mandioca", "mirtilo"},
	2: {"amora", "arroz", "maracuja", "maxixe", "chuchu", "girassol", "framboesa", "jilo", "melao", "uva", "pimenta-malagueta", "tulipa", "abobora"},
	3: {"carambola", "kiwi", "copo-de-leite", "lichia", "inhame", "taioba", "acerola", "abobora-gigante"},
	4: {"pitaya", "mutante"},
}

func cropPercentile(id string, tier int) float64 {
	// As novas culturas não deslocam a posição histórica das anteriores.
	if tier == 1 {
		switch id {
		case "rabanete":
			return 0.25
		case "alface":
			return 0.5
		case "beterraba":
			return 0.75
		}
	}
	group := cropRanks[tier]
	rank := slices.Index(group, id)
	if rank < 0 {
		panic("semente sem posição no tier: " + id)
	}
	return float64(rank) / float64(max(1, len(group)-1))
}
