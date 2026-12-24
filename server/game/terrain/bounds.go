package terrain

import "terreno/apps/backend/src/problem"

const MaxSize = 64
const CoinsPerCell = 1000

type Bounds struct {
	MinCol int `json:"minCol"`
	MaxCol int `json:"maxCol"`
	MinRow int `json:"minRow"`
	MaxRow int `json:"maxRow"`
}

func (b Bounds) Contains(col, row int) bool {
	return col >= b.MinCol && col <= b.MaxCol && row >= b.MinRow && row <= b.MaxRow
}

func (b Bounds) Area() int {
	return (b.MaxCol - b.MinCol + 1) * (b.MaxRow - b.MinRow + 1)
}

func (b *Bounds) Expand(direction string) error {
	next := *b
	switch direction {
	case "south":
		next.MaxRow += 2
	case "east":
		next.MaxCol += 2
	default:
		return problem.New(400, "invalid_direction", "Escolha a borda inferior esquerda ou direita para expandir.")
	}
	if next.MaxCol-next.MinCol+1 > MaxSize || next.MaxRow-next.MinRow+1 > MaxSize {
		return problem.New(409, "expansion_limit", "O terreno atingiu o limite nesta direção.")
	}
	*b = next
	return nil
}
