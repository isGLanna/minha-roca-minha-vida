package network

// A posição é transitória e não altera a versão da fazenda.
type Position struct {
	Col float64 `json:"col"`
	Row float64 `json:"row"`
}

type Presence struct {
	Type     string    `json:"type"`
	Position *Position `json:"position"`
}
