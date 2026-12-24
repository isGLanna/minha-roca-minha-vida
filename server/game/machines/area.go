package machines

import (
	"strings"

	"terreno/farm/server/game/terrain"
)

// Em grades pares o clique marca a primeira célula. Em 3 × 3 marca o centro.
func Area(item string, col, row int) terrain.Bounds {
	side, offset := 3, 1
	if strings.HasSuffix(item, "-4") {
		side, offset = 2, 0
	}
	if strings.HasSuffix(item, "-16") {
		side, offset = 4, 0
	}
	col, row = col-offset, row-offset
	return terrain.Bounds{MinCol: col, MaxCol: col + side - 1, MinRow: row, MaxRow: row + side - 1}
}
