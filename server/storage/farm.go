package storage

import (
	"context"

	"github.com/jackc/pgx/v5"

	farm "terreno/farm/server/game"
)

func Insert(ctx context.Context, tx pgx.Tx, userID string, f farm.Farm) error {
	_, err := tx.Exec(ctx, `INSERT INTO farms (user_id,coins,green_coins,xp,version,plots,avatar,inventory,min_col,max_col,min_row,max_row,objects,products,level_prizes)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`, userID, f.Coins, f.GreenCoins, f.XP, f.Version, f.Plots, f.Avatar, f.Inventory, f.Bounds.MinCol, f.Bounds.MaxCol, f.Bounds.MinRow, f.Bounds.MaxRow, f.Objects, f.Products, f.LevelPrizes)
	return err
}
func Save(ctx context.Context, tx pgx.Tx, userID string, f farm.Farm) error {
	_, err := tx.Exec(ctx, `UPDATE farms SET coins=$2,green_coins=$3,xp=$4,version=$5,plots=$6,avatar=$7,inventory=$8,
        min_col=$9,max_col=$10,min_row=$11,max_row=$12,objects=$13,products=$14,level_prizes=$15 WHERE user_id=$1`, userID, f.Coins, f.GreenCoins, f.XP, f.Version, f.Plots, f.Avatar, f.Inventory, f.Bounds.MinCol, f.Bounds.MaxCol, f.Bounds.MinRow, f.Bounds.MaxRow, f.Objects, f.Products, f.LevelPrizes)
	return err
}

const Columns = "f.coins,f.green_coins,f.xp,f.version,f.plots,f.avatar,f.inventory,f.min_col,f.max_col,f.min_row,f.max_row,f.objects,f.products,f.level_prizes"

func Destinations(f *farm.Farm) []any {
	return []any{&f.Coins, &f.GreenCoins, &f.XP, &f.Version, &f.Plots, &f.Avatar, &f.Inventory, &f.Bounds.MinCol, &f.Bounds.MaxCol, &f.Bounds.MinRow, &f.Bounds.MaxRow, &f.Objects, &f.Products, &f.LevelPrizes}
}
