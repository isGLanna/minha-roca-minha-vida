package platform

import (
	"errors"
	"time"

	"github.com/jackc/pgx/v5"

	"terreno/apps/backend/src/decorators"
	"terreno/apps/backend/src/model"
	farm "terreno/farm/server/game"
	"terreno/farm/server/storage"
)

func (s *store) FarmByUserID(id string) (farm.Farm, error) {
	ctx, cancel := dbContext()
	defer cancel()
	var f farm.Farm
	err := s.DB.QueryRow(ctx, "SELECT "+storage.Columns+" FROM farms f WHERE user_id=$1", id).Scan(storage.Destinations(&f)...)
	return f, err
}

func (s *store) Farm(key string, c *farm.Command, now time.Time) (farm.Farm, model.Session, error) {
	if key == "" {
		return farm.Farm{}, model.Session{}, unauthorized()
	}
	var f farm.Farm
	var sess model.Session
	ctx, cancel := dbContext()
	defer cancel()
	query := `SELECT ` + storage.Columns + `,s.user_id::text,s.expires_at FROM sessions s JOIN farms f ON f.user_id=s.user_id
        WHERE s.token_hash=$1 AND s.expires_at>$2`
	read := func(row pgx.Row) error {
		err := row.Scan(append(storage.Destinations(&f), &sess.UserID, &sess.Expires)...)
		if errors.Is(err, pgx.ErrNoRows) {
			return unauthorized()
		}
		return err
	}
	if c == nil {
		err := read(s.DB.QueryRow(ctx, query, key, now))
		if err != nil {
			return f, sess, err
		}
		if !f.HerdDue(now) {
			f.RefreshStages(now)
			return f, sess, nil
		}
		// Uma aba concorrente pode ter recebido a cria após a primeira leitura.
		f = farm.Farm{}
	}
	err := decorators.Transaction(ctx, s.DB, func(tx pgx.Tx) error {
		if err := read(tx.QueryRow(ctx, query+" FOR UPDATE OF f FOR SHARE OF s", key, now)); err != nil {
			return err
		}
		if c == nil {
			if !f.RefreshHerd(now) {
				return nil
			}
			return storage.Save(ctx, tx, sess.UserID, f)
		}
		duplicate, err := storage.ReserveCommand(ctx, tx, sess.UserID, "", *c)
		if err != nil || duplicate {
			return err
		}
		if err = f.Apply(*c, now); err != nil {
			return err
		}
		return storage.Save(ctx, tx, sess.UserID, f)
	})
	if err == nil {
		f.RefreshStages(now)
	}
	return f, sess, err
}
