package production

const daySeconds = 24 * 60 * 60

func Rules() map[string]Rule {
	return map[string]Rule{
		"macieira":  {"maca", "Maçã", 2 * daySeconds, 3, 1},
		"mangueira": {"manga", "Manga", 3 * daySeconds, 4, 2},
		"coqueiro":  {"coco", "Coco", 4 * daySeconds, 5, 2},
		"bananeira": {"banana", "Banana", 2 * daySeconds, 3, 1},
		"cerejeira": {"cereja", "Cereja", 3 * daySeconds, 4, 2},
		"goiabeira": {"goiaba", "Goiaba", 4 * daySeconds, 24, 12},
		"cajueiro":  {"caju", "Caju", 5 * daySeconds, 32, 15},
		"cajazeira": {"caja", "Cajá", 6 * daySeconds, 44, 18},
		"galinha":   {"ovo", "Ovo", 30, 2, 1},
		"porco":     {"trufa", "Trufa", 90, 5, 2},
		"vaca":      {"leite", "Leite", 90, 4, 2},
		"cavalo":    {"frete", "Vale de frete", 120, 6, 2},
		"carneiro":  {"la", "Lã", 75, 4, 2},
	}

}
