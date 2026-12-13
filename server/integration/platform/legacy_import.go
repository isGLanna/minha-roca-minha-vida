package platform

import (
	"context"
	"crypto/sha256"
	"encoding/binary"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"
	bolt "go.etcd.io/bbolt"

	"terreno/apps/backend/src/decorators"
	"terreno/apps/backend/src/model"
	farm "terreno/farm/server/game"
	"terreno/farm/server/storage"
)

type LegacyAccount struct {
	User       model.User
	Salt, Hash []byte
	Iterations int
}
type LegacyReceipt struct{ ID, Digest string }
type LegacyFarm struct {
	Farm   farm.Farm
	Recent []LegacyReceipt
}
type importResult struct {
	Users, Sessions, Receipts int
	AlreadyImported           bool
}

func (s *store) ImportLegacy(ctx context.Context, path string) (importResult, error) {
	var report importResult
	src, err := bolt.Open(path, 0400, &bolt.Options{ReadOnly: true, Timeout: 2 * time.Second})
	if err != nil {
		return report, fmt.Errorf("abrir bbolt somente leitura: %w", err)
	}
	defer src.Close()
	err = src.View(func(source *bolt.Tx) error {
		hash := sha256.New()
		for _, name := range []string{"accounts_v1", "email_index_v1", "farms_v1", "sessions_v1"} {
			b := source.Bucket([]byte(name))
			if b == nil {
				return fmt.Errorf("bucket legado ausente: %s", name)
			}
			hash.Write(binary.AppendUvarint(nil, uint64(len(name))))
			hash.Write([]byte(name))
			err := b.ForEach(func(k, v []byte) error {
				hash.Write(binary.AppendUvarint(nil, uint64(len(k))))
				hash.Write(k)
				hash.Write(binary.AppendUvarint(nil, uint64(len(v))))
				hash.Write(v)
				return nil
			})
			if err != nil {
				return err
			}
		}
		checksum := hex.EncodeToString(hash.Sum(nil))
		return decorators.Transaction(ctx, s.DB, func(tx pgx.Tx) error {
			if _, err := tx.Exec(ctx, "SELECT pg_advisory_xact_lock(1900,2)"); err != nil {
				return err
			}
			var previous string
			err := tx.QueryRow(ctx, "SELECT digest FROM legacy_imports WHERE source='bbolt-v1'").Scan(&previous)
			if err == nil {
				if previous != checksum {
					return errors.New("origem bbolt mudou depois da importação; reconcilie o backup antes de servir")
				}
				report.AlreadyImported = true
				return nil
			}
			if !errors.Is(err, pgx.ErrNoRows) {
				return err
			}
			if err := importAccounts(ctx, source, tx, &report); err != nil {
				return err
			}
			err = source.Bucket([]byte("sessions_v1")).ForEach(func(k, v []byte) error {
				var sess model.Session
				if err := json.Unmarshal(v, &sess); err != nil {
					return err
				}
				// A subquery escalar ausente viola NOT NULL e aborta toda a importação.
				_, err := tx.Exec(ctx, `INSERT INTO sessions(token_hash,user_id,expires_at) VALUES
                    ($1,(SELECT user_id FROM legacy_user_ids WHERE legacy_id=$2),$3)`, string(k), sess.UserID, sess.Expires)
				if err == nil {
					report.Sessions++
				}
				return err
			})
			if err != nil {
				return err
			}
			_, err = tx.Exec(ctx, "INSERT INTO legacy_imports(source,digest) VALUES ('bbolt-v1',$1)", checksum)
			return err
		})
	})
	return report, err
}

func importAccounts(ctx context.Context, source *bolt.Tx, tx pgx.Tx, report *importResult) error {
	farms := source.Bucket([]byte("farms_v1"))
	emails := source.Bucket([]byte("email_index_v1"))
	err := source.Bucket([]byte("accounts_v1")).ForEach(func(k, v []byte) error {
		var a LegacyAccount
		var saved LegacyFarm
		if err := json.Unmarshal(v, &a); err != nil {
			return err
		}
		if string(k) != a.User.ID || string(emails.Get([]byte(a.User.Email))) != a.User.ID || len(a.Salt) == 0 || len(a.Hash) != 32 || a.Iterations <= 0 {
			return errors.New("cadastro legado inconsistente")
		}
		if err := json.Unmarshal(farms.Get(k), &saved); err != nil {
			return fmt.Errorf("fazenda legada: %w", err)
		}
		if err := saved.Farm.ImportLegacy(time.Now().UTC()); err != nil {
			return err
		}
		var id string
		err := tx.QueryRow(ctx, `INSERT INTO users(name,email,salt,password_hash,password_iterations)
            VALUES ($1,$2,$3,$4,$5) RETURNING id::text`, a.User.Name, a.User.Email, a.Salt, a.Hash, a.Iterations).Scan(&id)
		if err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, "INSERT INTO legacy_user_ids(legacy_id,user_id) VALUES ($1,$2)", a.User.ID, id); err != nil {
			return err
		}
		if err := storage.Insert(ctx, tx, id, saved.Farm); err != nil {
			return err
		}
		for _, r := range saved.Recent {
			if _, err := tx.Exec(ctx, "INSERT INTO farm_commands(user_id,request_id,digest) VALUES ($1,$2,$3)", id, r.ID, r.Digest); err != nil {
				return err
			}
			report.Receipts++
		}
		report.Users++
		return nil
	})
	if err != nil {
		return err
	}
	if farms.Stats().KeyN != report.Users || emails.Stats().KeyN != report.Users {
		return errors.New("quantidade de fazendas ou índice de e-mails inconsistente")
	}
	return nil
}
