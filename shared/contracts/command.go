package contracts

type Avatar struct {
	Skin  string `json:"pele"`
	Shirt string `json:"roupa"`
	Hat   string `json:"chapeu"`
	Face  string `json:"rosto,omitempty"`
	Hair  string `json:"cabelo,omitempty"`
	Sex   string `json:"sexo,omitempty"`
	Shape string `json:"formato,omitempty"`
}

type Command struct {
	ID            string  `json:"id"`
	Type          string  `json:"type"`
	Plot          *int    `json:"plot,omitempty"`
	Crop          string  `json:"crop,omitempty"`
	Avatar        *Avatar `json:"avatar,omitempty"`
	Item          string  `json:"item,omitempty"`
	Col           *int    `json:"col,omitempty"`
	Row           *int    `json:"row,omitempty"`
	Slot          *int    `json:"slot,omitempty"`
	Direction     string  `json:"direction,omitempty"`
	Object        string  `json:"object,omitempty"`
	GiftOnly      bool    `json:"giftOnly,omitempty"`
	Currency      string  `json:"currency,omitempty"`
	ExpectedPrice int     `json:"expectedPrice,omitempty"`
	ShelterID     string  `json:"shelterId,omitempty"`
}
