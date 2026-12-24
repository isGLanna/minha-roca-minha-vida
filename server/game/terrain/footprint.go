package terrain

// Os slots antigos 0–3 ocupam quadrantes. Os slots 4–12 percorrem a grade
// de terços em ordem de leitura. Cada bit vale 1/36 da célula, de modo
// que quadrantes e terços possam compartilhar a mesma célula sem colisões.
const FullCell uint64 = 1<<36 - 1

func AnimalWidth(kind string) int {
	switch kind {
	case "vaca", "nelore", "holandesa", "boi", "cavalo", "egua":
		return 2
	case "galinha", "galinha-branca", "pintinho", "bezerro", "potro", "leitao", "cordeiro":
		return 1
	}
	return 0
}

// Footprint devolve zero para uma âncora inválida, inclusive quando o
// comprimento de um animal faria sua posição invadir a próxima linha.
func Footprint(kind string, slot, rotation int) uint64 {
	if slot < 0 || slot > 12 {
		return 0
	}
	if slot < 4 {
		const quarter = 7 | 7<<6 | 7<<12
		return quarter << (3*(slot%2) + 18*(slot/2))
	}
	x, y := (slot-4)%3, (slot-4)/3
	width := AnimalWidth(kind)
	height := 1
	if rotation%2 != 0 {
		width, height = height, width
	}
	if width == 0 || height == 0 || x+width > 3 || y+height > 3 {
		return 0
	}
	row := uint64(1)<<(2*width) - 1
	area := row | row<<6
	if height == 2 {
		area |= area << 12
	}
	return area << (2*x + 12*y)
}
