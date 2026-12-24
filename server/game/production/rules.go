package production

const hourSeconds = 60 * 60
const daySeconds = 24 * hourSeconds

func Rules() map[string]Rule {
	return map[string]Rule{
		"macieira":       {"maca", "Maçã", 2 * daySeconds, 80, 1},
		"mangueira":      {"manga", "Manga", 3 * daySeconds, 144, 2},
		"coqueiro":       {"coco", "Coco", 4 * daySeconds, 204, 2},
		"bananeira":      {"banana", "Banana", 2 * daySeconds, 88, 1},
		"cerejeira":      {"cereja", "Cereja", 3 * daySeconds, 162, 2},
		"goiabeira":      {"goiaba", "Goiaba", 4 * daySeconds, 256, 12},
		"cajueiro":       {"caju", "Caju", 5 * daySeconds, 284, 15},
		"cajazeira":      {"caja", "Cajá", 6 * daySeconds, 364, 18},
		"galinha":        {"ovo", "Ovo", 24 * hourSeconds, 280, 1},
		"galinha-branca": {"ovo", "Ovo", 8 * hourSeconds, 100, 1},
		"nelore":         {"leite", "Leite", 16 * hourSeconds, 220, 2},
		"holandesa":      {"leite", "Leite", 12 * hourSeconds, 175, 2},
		"egua":           {"frete", "Vale de frete", 16 * hourSeconds, 250, 2},
		"porco":          {"trufa", "Trufa", 12 * hourSeconds, 153, 2},
		"vaca":           {"leite", "Leite", 24 * hourSeconds, 312, 2},
		"cavalo":         {"frete", "Vale de frete", 18 * hourSeconds, 270, 2},
		"carneiro":       {"la", "Lã", 24 * hourSeconds, 318, 2},
	}
}
