package farm

import (
	"testing"
)

func TestTerrenoDensoPreservaTodasAsPecas(t *testing.T) {
	for _, n := range []int{64, 65, 90, 132} {
		cells := make([]WorldCell, n)
		for i := range cells {
			cells[i] = WorldCell{i%12 - 4, i/12 - 4}
		}
		b := CompactLayout(cells[:n-5], cells[n-5:])
		if (b == initialBounds) != (n == 64) {
			t.Fatal(n, b)
		}
		used := map[WorldCell]bool{}
		for _, c := range cells {
			if !b.Contains(c.Col, c.Row) || used[c] {
				t.Fatal(n, b, c)
			}
			used[c] = true
		}
	}
}
