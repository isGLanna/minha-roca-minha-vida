package platform

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"

	"terreno/apps/backend/src/decorators"
	farm "terreno/farm/server/game"
	"terreno/farm/server/storage"
)

func (s *store) CreditPayment(ctx context.Context, provider, paymentID, userID string, amount int) (farm.Farm, error) {
	var f farm.Farm
	err := decorators.Transaction(ctx, s.DB, func(tx pgx.Tx) error {
		if err := tx.QueryRow(ctx, "SELECT "+storage.Columns+" FROM farms f WHERE user_id=$1 FOR UPDATE", userID).Scan(storage.Destinations(&f)...); err != nil {
			return err
		}
		result, err := tx.Exec(ctx, `INSERT INTO payment_credits(provider,payment_id,user_id,amount)
            VALUES ($1,$2,$3,$4) ON CONFLICT(provider,payment_id) DO NOTHING`, provider, paymentID, userID, amount)
		if err != nil {
			return err
		}
		if result.RowsAffected() == 0 {
			var matches bool
			err := tx.QueryRow(ctx, `SELECT user_id=$3 AND amount=$4 FROM payment_credits WHERE provider=$1 AND payment_id=$2`, provider, paymentID, userID, amount).Scan(&matches)
			if err != nil {
				return err
			}
			if !matches {
				return errors.New("pagamento já conciliado com outra conta ou valor")
			}
			return nil
		}
		f.GreenCoins += amount
		f.Version++
		return storage.Save(ctx, tx, userID, f)
	})
	return f, err
}
