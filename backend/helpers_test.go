package farm

import (
	"errors"
	"testing"

	"terreno/platform/backend/problem"
)

func address[T any](v T) *T { return &v }

func problemCode(err error) string {
	var p *problem.Problem
	if errors.As(err, &p) {
		return p.Code
	}
	return ""
}

func objectByID(t *testing.T, f Farm, id string) WorldObject {
	t.Helper()
	for _, o := range f.Objects {
		if o.ID == id {
			return o
		}
	}
	t.Fatalf("objeto ausente: %s", id)
	return WorldObject{}
}
