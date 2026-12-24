package progression

// As três faixas somam mil posições. Só a resposta pública converte para %.
func TierWeights(level int) [3]int {
	i := level - 1
	rare, epic := 260+140*i/99, 60+440*i/99
	return [3]int{1000 - rare - epic, rare, epic}
}

// Conserva a curva anterior para migrar a fração de cada nível.
func PreviousCost(level int) int {
	i := level - 1
	base := 2 * (25 + 5*i + i*i/4)
	expansions := level / 5
	width := 8 + 2*(expansions/2)
	height := 8 + 2*((expansions+1)/2)
	return base + 4*(width*height-64)
}

// Preserva as dez primeiras passagens. O acréscimo cresce até 20% de 99 para 100.
func XPToAdvance(level int) int {
	old := PreviousCost(level)
	return old + (old*min(89, max(0, level-10))+222)/445
}

// A migração e a importação usam a mesma fração inteira do nível antigo.
func ConvertXP(xp int) int {
	total := 0
	for level := 1; level < 100; level++ {
		old, next := PreviousCost(level), XPToAdvance(level)
		if xp < old {
			return total + xp*next/old
		}
		total += next
		xp -= old
	}
	return total + xp
}
