package platform

import (
	"context"
	"errors"
	"terreno/apps/backend/src/repositories"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	"terreno/apps/backend/src/decorators"
	"terreno/apps/backend/src/model"
	"terreno/apps/backend/src/problem"
	farm "terreno/farm/server/game"
	"terreno/farm/server/storage"
)

type VisitResult struct {
	Owner        Friend
	Session      model.Session
	Farm, Helper farm.Farm
	HelperXP     int
}

func visitDenied() error {
	return problem.New(403, "not_friends", "Só é possível visitar amigos com o convite aceito.")
}

func resolveFriend(ctx context.Context, db interface {
	QueryRow(context.Context, string, ...any) pgx.Row
}, me, id string) (Friend, error) {
	var owner Friend
	var target pgtype.UUID
	if target.Scan(id) != nil {
		return owner, visitDenied()
	}
	err := db.QueryRow(ctx, `SELECT u.id::text,u.name FROM users u
		JOIN friendships f ON (f.sender_id=$1 AND f.recipient_id=u.id) OR (f.recipient_id=$1 AND f.sender_id=u.id)
		WHERE u.id=$2 AND f.accepted`, me, target).Scan(&owner.ID, &owner.Name)
	if errors.Is(err, pgx.ErrNoRows) {
		return owner, visitDenied()
	}
	return owner, err
}

func (s *store) Visit(key, id string, command *farm.Command, now time.Time) (VisitResult, error) {
	var v VisitResult
	ctx, cancel := dbContext()
	defer cancel()
	err := decorators.Transaction(ctx, s.DB, func(tx pgx.Tx) error {
		var err error
		v.Session, err = repositories.ReadSession(ctx, tx, key, now)
		if err != nil {
			return err
		}
		me := v.Session.UserID
		v.Owner, err = resolveFriend(ctx, tx, me, id)
		if err != nil {
			return err
		}
		if command == nil {
			return tx.QueryRow(ctx, "SELECT "+storage.Columns+" FROM farms f WHERE user_id=$1", v.Owner.ID).Scan(storage.Destinations(&v.Farm)...)
		}
		if command.Type != "harvest" && command.Type != "collect" {
			return problem.New(403, "visit_read_only", "Em uma visita você só pode colher ou recolher produtos.")
		}
		// Ordem fixa dos bloqueios, inclusive quando dois amigos se ajudam em paralelo.
		first, second := me, v.Owner.ID
		if first > second {
			first, second = second, first
		}
		for _, userID := range []string{first, second} {
			f := &v.Farm
			if userID == me {
				f = &v.Helper
			}
			if err := tx.QueryRow(ctx, "SELECT "+storage.Columns+" FROM farms f WHERE user_id=$1 FOR UPDATE", userID).Scan(storage.Destinations(f)...); err != nil {
				return err
			}
		}
		duplicate, err := storage.ReserveCommand(ctx, tx, me, v.Owner.ID, *command)
		if err != nil || duplicate {
			return err
		}
		before := v.Farm.XP
		if err = v.Farm.Apply(*command, now); err != nil {
			return err
		}
		v.HelperXP = v.Farm.XP - before
		v.Helper.AwardXP(v.HelperXP)
		v.Helper.Version++
		if err = storage.Save(ctx, tx, v.Owner.ID, v.Farm); err != nil {
			return err
		}
		_, err = tx.Exec(ctx, "UPDATE farms SET xp=$2,version=$3,green_coins=$4,inventory=$5,level_prizes=$6 WHERE user_id=$1", me, v.Helper.XP, v.Helper.Version, v.Helper.GreenCoins, v.Helper.Inventory, v.Helper.LevelPrizes)
		return err
	})
	if err == nil {
		v.Farm.RefreshStages(now)
		v.Helper.RefreshStages(now)
	}
	return v, err
}

func (s *store) LookupFriend(ctx context.Context, me, id string) (Friend, error) {
	return resolveFriend(ctx, s.DB, me, id)
}
