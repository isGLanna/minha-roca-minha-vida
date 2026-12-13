package progression

// As três faixas somam mil posições. Só a resposta pública converte para %.
func TierWeights(level int) [3]int {
	i := level - 1
	return [3]int{700 - 4*i, 250 + i, 50 + 3*i}
}

// Uma expansão a cada cinco níveis, alternando os lados de um lote 8×8.
// Usa o potencial da fazenda, sem penalizar quem já comprou as expansões.
func XPToAdvance(level int) int {
	i := level - 1
	base := 3 * (25 + 5*i + i*i/4)
	expansions := level / 5
	width := 8 + 2*(expansions/2)
	height := 8 + 2*((expansions+1)/2)
	return base + 4*(width*height-64)
}
