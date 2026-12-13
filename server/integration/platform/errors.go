package platform

import (
	"errors"

	"terreno/apps/backend/src/problem"
)

func unauthorized() *problem.Problem {
	return problem.New(401, "unauthorized", "Entre na sua conta para acessar a fazenda.")
}
func normalizedError(err error, id string) problem.Problem {
	var p *problem.Problem
	if errors.As(err, &p) {
		cp := *p
		cp.RequestID = id
		return cp
	}
	return problem.Problem{Type: "error", Code: "internal", Message: "Não foi possível salvar ou consultar os dados.", RequestID: id, Status: 500}
}
