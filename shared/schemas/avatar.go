package schemas

import (
	"slices"

	"terreno/farm/shared/contracts"
)

func ValidAvatar(a contracts.Avatar) bool {
	return slices.Contains([]string{"", "1", "2", "3", "4"}, a.Hair) && slices.Contains([]string{"", "masculino", "feminino"}, a.Sex) &&
		slices.Contains([]string{"porcelana", "clara", "mel", "media", "escura", "cafe", "branca", "preta", "azul", "rosa", "vermelha", "verde"}, a.Skin) &&
		slices.Contains([]string{"", "sorriso", "alegre", "piscada", "oculos"}, a.Face) &&
		slices.Contains([]string{"verde", "azul", "terracota"}, a.Shirt) &&
		slices.Contains([]string{"palha", "pano", "nenhum"}, a.Hat)
}
