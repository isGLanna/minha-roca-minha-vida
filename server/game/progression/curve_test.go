package progression

import "testing"

func TestLevelConversion(t *testing.T) {
	old, current := 0, 0
	for level := 1; level < 100; level++ {
		width := PreviousCost(level)
		next := XPToAdvance(level)
		for _, fraction := range []int{0, width / 2, width - 1} {
			got := ConvertXP(old + fraction)
			want := current + fraction*next/width
			if got != want || got >= current+next {
				t.Fatalf("nível %d, progresso %d: %d, esperado %d", level, fraction, got, want)
			}
		}
		old += width
		current += next
	}
	if old != 322710 || current != 367559 || ConvertXP(old+1024) != current+1024 {
		t.Fatal(old, current)
	}
}

func TestGiftWeights(t *testing.T) {
	for level := 1; level <= 100; level++ {
		w := TierWeights(level)
		if w[1] <= 250+(level-1) || w[2] <= 50+3*(level-1) || w[0]+w[1]+w[2] != 1000 {
			t.Fatal(level, w)
		}
	}
}
