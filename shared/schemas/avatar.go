package schemas

import (
	"regexp"
	"slices"

	"terreno/farm/shared/contracts"
)

var rgbColor = regexp.MustCompile(`^#[0-9a-fA-F]{6}$`)

func ValidAvatar(a contracts.Avatar) bool {
	return slices.Contains([]string{"", "1", "2", "3", "4"}, a.Hair) && slices.Contains([]string{"", "masculino", "feminino"}, a.Sex) &&
		(slices.Contains([]string{"porcelana", "clara", "mel", "media", "escura", "cafe", "branca", "preta", "azul", "rosa", "vermelha", "verde"}, a.Skin) || rgbColor.MatchString(a.Skin)) &&
		slices.Contains([]string{"", "sorriso", "alegre", "piscada", "oculos"}, a.Face) &&
		slices.Contains([]string{"", "oval", "redondo", "marcado"}, a.Shape) &&
		(slices.Contains([]string{"verde", "azul", "terracota"}, a.Shirt) || rgbColor.MatchString(a.Shirt)) &&
		slices.Contains([]string{"palha", "pano", "nenhum"}, a.Hat)
}
