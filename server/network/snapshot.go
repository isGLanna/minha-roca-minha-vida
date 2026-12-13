package network

import (
	"time"

	farm "terreno/farm/server/game"
)

type Snapshot[T, Owner any] struct {
	Type       string    `json:"type"`
	Farm       T         `json:"farm"`
	ServerTime time.Time `json:"serverTime"`
	RequestID  string    `json:"requestId,omitempty"`
	Owner      *Owner    `json:"owner,omitempty"`
	HelperXP   int       `json:"helperXP,omitempty"`
}

// A cena da visita projeta explicitamente os campos públicos da fazenda.
type PublicFarm struct {
	Version uint64             `json:"version"`
	Plots   []farm.Plot        `json:"plots"`
	Bounds  farm.Bounds        `json:"bounds"`
	Objects []farm.WorldObject `json:"objects"`
	Avatar  farm.Avatar        `json:"avatar"`
}

func VisitorScene(f farm.Farm) PublicFarm {
	return PublicFarm{f.Version, f.Plots, f.Bounds, f.Objects, f.Avatar}
}
