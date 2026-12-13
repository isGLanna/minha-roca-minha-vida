package inventory

// UseUnit consome uma unidade depois que a operação validou o estoque.
func UseUnit(stock map[string]int, id string) {
	stock[id]--
	if stock[id] == 0 {
		delete(stock, id)
	}
}
