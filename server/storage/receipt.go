package storage

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"strings"

	"github.com/jackc/pgx/v5"

	"terreno/apps/backend/src/problem"
	farm "terreno/farm/server/game"
)

// O recibo só persiste se toda a transação concluir. O prefixo de visita
// distingue fazendas sem invalidar os recibos de comandos pessoais anteriores.
func ReserveCommand(ctx context.Context, tx pgx.Tx, userID, visitID string, c farm.Command) (bool, error) {
	if strings.TrimSpace(c.ID) == "" || len(c.ID) > 80 || strings.ContainsRune(c.ID, 0) {
		return false, problem.New(400, "invalid_id", "Identificador de comando inválido.")
	}
	data, err := json.Marshal(c)
	if err != nil {
		return false, err
	}
	hash := sha256.Sum256(append([]byte(visitID), data...))
	fingerprint := hex.EncodeToString(hash[:])
	tag, err := tx.Exec(ctx, "INSERT INTO farm_commands(user_id,request_id,digest) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING", userID, c.ID, fingerprint)
	if err != nil || tag.RowsAffected() == 1 {
		return false, err
	}
	var previous string
	if err = tx.QueryRow(ctx, "SELECT digest FROM farm_commands WHERE user_id=$1 AND request_id=$2", userID, c.ID).Scan(&previous); err != nil {
		return false, err
	}
	if previous != fingerprint {
		return false, problem.New(409, "id_conflict", "Este identificador já foi usado em outra ação.")
	}
	return true, nil
}
