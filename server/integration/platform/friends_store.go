package platform

import (
	"context"
	"errors"
	"strings"
	"terreno/apps/backend/src/repositories"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	"terreno/apps/backend/src/decorators"
	"terreno/apps/backend/src/problem"
	"terreno/apps/backend/src/validators"
	farm "terreno/farm/server/game"
)

func (s *store) Friends(key string, action *FriendAction, now time.Time) (FriendList, string, string, error) {
	if key == "" {
		return FriendList{}, "", "", unauthorized()
	}
	list := FriendList{Friends: []Friend{}, Incoming: []Friend{}, Outgoing: []Friend{}}
	var me, other string
	ctx, cancel := dbContext()
	defer cancel()
	err := decorators.Transaction(ctx, s.DB, func(tx pgx.Tx) error {
		sess, err := repositories.ReadSession(ctx, tx, key, now)
		if err != nil {
			return err
		}
		me = sess.UserID
		if action != nil {
			if action.Action == "gift" {
				other, list.Gift, err = sendGift(ctx, tx, me, action.UserID, now)
			} else {
				other, err = applyFriendAction(*action, ctx, tx, me)
			}
			if err != nil {
				return err
			}
		}
		rows, err := tx.Query(ctx, `SELECT u.id::text,u.name,f.accepted,f.sender_id=$1,farms.avatar,COALESCE(farms.xp,0),g.next_at
			FROM friendships f JOIN users u ON u.id=CASE WHEN f.sender_id=$1 THEN f.recipient_id ELSE f.sender_id END
			LEFT JOIN friend_gifts g ON g.sender_id=$1 AND g.recipient_id=u.id AND f.accepted
 LEFT JOIN farms ON f.accepted AND farms.user_id=u.id
			WHERE f.sender_id=$1 OR f.recipient_id=$1 ORDER BY lower(u.name),u.id`, me)
		if err != nil {
			return err
		}
		defer rows.Close()
		for rows.Next() {
			var user Friend
			var xp int
			var accepted, sent bool
			if err := rows.Scan(&user.ID, &user.Name, &accepted, &sent, &user.Avatar, &xp, &user.NextGiftAt); err != nil {
				return err
			}
			switch {
			case accepted:
				user.Level = farm.LevelForXP(xp)
				list.Friends = append(list.Friends, user)
			case sent:
				list.Outgoing = append(list.Outgoing, user)
			default:
				list.Incoming = append(list.Incoming, user)
			}
		}
		return rows.Err()
	})
	return list, me, other, err
}

func applyFriendAction(a FriendAction, ctx context.Context, tx pgx.Tx, me string) (string, error) {
	switch a.Action {
	case "invite":
		email := strings.ToLower(strings.TrimSpace(a.Email))
		if !validators.ValidEmail(email) {
			return "", problem.New(400, "invalid_input", "Confira o e-mail do convite.")
		}
		var other string
		err := tx.QueryRow(ctx, "SELECT id::text FROM users WHERE email=$1", email).Scan(&other)
		if errors.Is(err, pgx.ErrNoRows) {
			return "", problem.New(404, "friend_unknown", "Não encontramos uma conta com esse e-mail.")
		}
		if err != nil {
			return "", err
		}
		if other == me {
			return "", problem.New(400, "self_invite", "Escolha outra pessoa para convidar.")
		}
		tag, err := tx.Exec(ctx, "INSERT INTO friendships(sender_id,recipient_id) VALUES ($1,$2) ON CONFLICT DO NOTHING", me, other)
		if err == nil && tag.RowsAffected() == 0 {
			return "", problem.New(409, "already_invited", "Você já tem uma amizade ou um convite com essa pessoa.")
		}
		return other, err
	case "accept", "decline":
		var uid pgtype.UUID
		if uid.Scan(a.UserID) != nil {
			return "", problem.New(400, "invalid_friend", "Escolha um convite recebido.")
		}
		query := "UPDATE friendships SET accepted=true"
		if a.Action == "decline" {
			query = "DELETE FROM friendships"
		}
		tag, err := tx.Exec(ctx, query+" WHERE sender_id=$1 AND recipient_id=$2 AND NOT accepted", uid, me)
		if err == nil && tag.RowsAffected() == 0 {
			return "", problem.New(404, "invite_unknown", "O convite não está mais disponível.")
		}
		return uid.String(), err
	default:
		return "", problem.New(400, "invalid_action", "Ação de amizade inválida.")
	}
}

func sendGift(ctx context.Context, tx pgx.Tx, me, id string, now time.Time) (string, string, error) {
	recipient, err := resolveFriend(ctx, tx, me, id)
	if err != nil {
		return "", "", err
	}
	// Apenas uma tentativa simultânea pode reservar a janela deste par.
	tag, err := tx.Exec(ctx, `INSERT INTO friend_gifts(sender_id,recipient_id,next_at) VALUES($1,$2,$3)
 ON CONFLICT(sender_id,recipient_id) DO UPDATE SET next_at=excluded.next_at
 WHERE friend_gifts.next_at <= $4`, me, recipient.ID, now.Add(24*time.Hour), now)
	if err != nil {
		return "", "", err
	}
	if tag.RowsAffected() == 0 {
		return "", "", problem.New(409, "gift_cooldown", "Aguarde 24 horas desde o último presente para este amigo.")
	}
	item, name := farm.CommonGift()
	tag, err = tx.Exec(ctx, `UPDATE farms SET inventory=jsonb_set(inventory,ARRAY[$2::text],to_jsonb(COALESCE((inventory->>$2)::integer,0)+1)),version=version+1 WHERE user_id=$1`, recipient.ID, item)
	if err != nil {
		return "", "", err
	}
	if tag.RowsAffected() != 1 {
		return "", "", pgx.ErrNoRows
	}
	return recipient.ID, name, nil
}
