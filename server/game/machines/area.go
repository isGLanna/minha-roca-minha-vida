package machines

import (
	"strings"

	"terreno/farm/server/game/terrain"
)

// Area distingue as passadas de quatro e nove células pelo sufixo da máquina.
func Area(item string, col, row int) terrain.Bounds {
	offset := 1
	if strings.HasSuffix(item, "-4") {
		offset = 0
	}
	return terrain.Bounds{MinCol: col - offset, MaxCol: col + 1, MinRow: row - offset, MaxRow: row + 1}
}
