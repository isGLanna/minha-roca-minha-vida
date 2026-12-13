package platform

import (
	"time"

	farm "terreno/farm/server/game"
)

type Friend struct {
	NextGiftAt *time.Time   `json:"nextGiftAt,omitempty"`
	ID         string       `json:"id"`
	Name       string       `json:"name"`
	Avatar     *farm.Avatar `json:"avatar,omitempty"`
	Level      int          `json:"level,omitempty"`
}

type FriendList struct {
	Gift     string   `json:"gift,omitempty"`
	Delivery string   `json:"delivery,omitempty"`
	Friends  []Friend `json:"friends"`
	Incoming []Friend `json:"incoming"`
	Outgoing []Friend `json:"outgoing"`
}
