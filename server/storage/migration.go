package storage

import (
	"context"
	"time"

	"github.com/jackc/pgx/v5"

	farm "terreno/farm/server/game"
	"terreno/farm/server/game/progression"
)

// Usa o mesmo cálculo da importação bbolt. A tabela fixa de conversão evita
// carregar os registros das fazendas e mantém o UPDATE em uma única consulta.
func UpgradeXP(ctx context.Context, tx pgx.Tx) error {
	lookup, minimum, limit := farm.LegacyXPLookup()
	_, err := tx.Exec(ctx, `UPDATE farms SET xp=($1::bigint[])[1+least(xp,$2)::integer]
		WHERE xp >= $3 AND xp < $4`, lookup, len(lookup)-1, minimum, limit)
	return err
}

func UpgradeLayoutAndValidate(ctx context.Context, tx pgx.Tx) error {
	if err := upgradeFarmLayouts(ctx, tx); err != nil {
		return err
	}
	_, err := tx.Exec(ctx, "ALTER TABLE farms VALIDATE CONSTRAINT farms_layout_check")
	return err
}

// As recompensas vêm do mesmo catálogo usado no plantel novo. A projeção conserva
// a ordem e os demais campos dos objetos, inclusive itens de versões anteriores.
func UpgradeProducers(ctx context.Context, tx pgx.Tx) error {
	_, err := tx.Exec(ctx, `UPDATE farms SET objects=(
		SELECT COALESCE(jsonb_agg(CASE WHEN basis IS NULL OR item ? 'production' THEN item ELSE
		    item || jsonb_build_object('production',basis || jsonb_build_object(
		        'quantity', n, 'coins',(basis->>'coins')::bigint*n,'xp',(basis->>'xp')::bigint*n
		    )) END ORDER BY ord),'[]'::jsonb)
		FROM jsonb_array_elements(objects) WITH ORDINALITY parts(item,ord)
		CROSS JOIN LATERAL (SELECT ($1::jsonb)->(item->>'kind') AS basis, (item->>'quantity')::bigint AS n) rules
	)`, farm.ProductionTemplates(time.Now().UTC()))
	return err
}

// O DDL mantém a tabela bloqueada durante a conversão. A paginação limita memória.
func upgradeFarmLayouts(ctx context.Context, tx pgx.Tx) error {
	last := "00000000-0000-0000-0000-000000000000"
	type entry struct {
		ID   string
		Farm farm.Farm
	}
	for {
		rows, err := tx.Query(ctx, "SELECT user_id::text,plots,inventory FROM farms WHERE user_id>$1 ORDER BY user_id LIMIT 100", last)
		if err != nil {
			return err
		}
		batch, err := pgx.CollectRows(rows, func(row pgx.CollectableRow) (entry, error) {
			var e entry
			err := row.Scan(&e.ID, &e.Farm.Plots, &e.Farm.Inventory)
			return e, err
		})
		if err != nil {
			return err
		}
		for _, e := range batch {
			if err := e.Farm.UpgradeLayout(); err != nil {
				return err
			}
			if _, err := tx.Exec(ctx, "UPDATE farms SET plots=$2, objects=$3 WHERE user_id=$1", e.ID, e.Farm.Plots, e.Farm.Objects); err != nil {
				return err
			}
			last = e.ID
		}
		if len(batch) < 100 {
			return nil
		}
	}
}

func UpgradeBounds(ctx context.Context, tx pgx.Tx) error {
	const layouts = `SELECT user_id::text,plots,objects FROM farms
		WHERE ($1::uuid IS NULL OR user_id > $1)
		AND (max_col-min_col+1,max_row-min_row+1) IN ((10,9),(12,11))
		ORDER BY user_id LIMIT 100`
	// Atualize só as coordenadas, preservando a ordem e todos os campos dos ciclos.
	const save = `UPDATE farms SET min_col=$2,max_col=$3,min_row=$4,max_row=$5,
		plots=(SELECT jsonb_agg(item || ($6::jsonb -> (ord-1)::int) ORDER BY ord)
			FROM jsonb_array_elements(plots) WITH ORDINALITY p(item,ord)),
		objects=(SELECT COALESCE(jsonb_agg(item || ($7::jsonb -> (ord-1)::int) ORDER BY ord),'[]')
			FROM jsonb_array_elements(objects) WITH ORDINALITY o(item,ord))
		WHERE user_id=$1`
	type layout struct {
		ID             string
		Plots, Objects []farm.WorldCell
	}
	var last *string
	for {
		rows, err := tx.Query(ctx, layouts, last)
		if err != nil {
			return err
		}
		batch, err := pgx.CollectRows(rows, pgx.RowToStructByPos[layout])
		if err != nil {
			return err
		}
		for _, e := range batch {
			b := farm.CompactLayout(e.Plots, e.Objects)
			if _, err := tx.Exec(ctx, save, e.ID, b.MinCol, b.MaxCol, b.MinRow, b.MaxRow, e.Plots, e.Objects); err != nil {
				return err
			}
			last = &e.ID
		}
		if len(batch) < 100 {
			break
		}
	}
	// Arredonde para cima os eixos ímpares dos terrenos já expandidos.
	_, err := tx.Exec(ctx, `UPDATE farms SET
		max_col=max_col+(max_col-min_col+1)%2, max_row=max_row+(max_row-min_row+1)%2
		WHERE (max_col-min_col+1)%2=1 OR (max_row-min_row+1)%2=1;
		ALTER TABLE farms VALIDATE CONSTRAINT farms_bounds_check`)
	return err
}

func UpgradeTreeSlots(ctx context.Context, tx pgx.Tx) error { return splitGroups(ctx, tx, "farm_tree") }
func UpgradeAnimalSlots(ctx context.Context, tx pgx.Tx) error {
	return splitGroups(ctx, tx, "farm_quarter")
}
func splitGroups(ctx context.Context, tx pgx.Tx, predicate string) error {
	last := "00000000-0000-0000-0000-000000000000"
	for {
		var f farm.Farm
		err := tx.QueryRow(ctx, `SELECT user_id::text,plots,objects,min_col,max_col,min_row,max_row FROM farms
			WHERE user_id > $1 AND EXISTS (
				SELECT FROM jsonb_array_elements(objects) o
				WHERE `+predicate+`(o->>'kind') AND (o->>'quantity')::int > 1)
			ORDER BY user_id LIMIT 1`, last).Scan(&last, &f.Plots, &f.Objects, &f.Bounds.MinCol, &f.Bounds.MaxCol, &f.Bounds.MinRow, &f.Bounds.MaxRow)
		if err == pgx.ErrNoRows {
			return nil
		}
		if err != nil {
			return err
		}
		if predicate == "farm_tree" {
			f.SplitTreesOnly()
		} else {
			f.SplitOrchards()
		}
		if _, err := tx.Exec(ctx, "UPDATE farms SET objects=$1 WHERE user_id=$2", f.Objects, last); err != nil {
			return err
		}
	}
}

// A conversão mantém o nível e a fração conquistada sem sortear novos prêmios.
func UpgradeProgression(ctx context.Context, tx pgx.Tx) error {
	var previous, current []int64
	var xp int
	for level := 1; level <= 100; level++ {
		previous = append(previous, int64(xp))
		current = append(current, int64(progression.ConvertXP(xp)))
		xp += progression.PreviousCost(level)
	}
	_, err := tx.Exec(ctx, `WITH levels AS (
		SELECT lo, dest, lead(lo) OVER (ORDER BY lo) AS hi, lead(dest) OVER (ORDER BY lo) AS next
		FROM unnest($1::bigint[], $2::bigint[]) AS a(lo, dest)
	)
	UPDATE farms SET xp = dest + CASE
		WHEN hi IS NULL THEN xp - lo
		ELSE (xp - lo) * (next - dest) / (hi - lo)
	END
	FROM levels
	WHERE xp >= lo AND (xp < hi OR hi IS NULL) AND (lo <> dest OR hi <> next)`, previous, current)
	return err
}
