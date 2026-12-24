package platform

import (
	_ "embed"
	"terreno/apps/backend/src/infra"
	"terreno/farm/server/storage"
)

//go:embed migrations/001_farm.sql
var farmSQL string

//go:embed migrations/004_friends.sql
var FriendsSQL string

//go:embed migrations/014_gifts.sql
var GiftsSQL string

const seedGameSQL = "INSERT INTO portal_games(id,name,category,status) VALUES('minha-roca','Minha Roça, Minha Vida','Simulação','public');"

func InitialSQL() string { return infra.AccountSQL + "\n" + farmSQL }

func migrations() []infra.Migration {
	return []infra.Migration{
		{SQL: InitialSQL()},
		{SQL: storage.WorldSQL, Upgrade: storage.UpgradeLayoutAndValidate},
		{SQL: storage.ProductionSQL, Upgrade: storage.UpgradeProducers},
		{SQL: FriendsSQL},
		{SQL: storage.SoilSQL},
		{Upgrade: storage.UpgradeXP},
		{SQL: storage.PrizesSQL},
		{SQL: storage.CompactWorldSQL, Upgrade: storage.UpgradeBounds},
		{SQL: storage.ProgressionSQL},
		{SQL: storage.RemovalSQL},
		{SQL: storage.OrchardSQL},
		{SQL: storage.TreeSlotsSQL, Upgrade: storage.UpgradeTreeSlots},
		{SQL: storage.HarderLevelsSQL},
		{SQL: GiftsSQL},
		{SQL: infra.PortalSQL + "\n" + seedGameSQL},
		{SQL: storage.AnimalSlotsSQL, Upgrade: storage.UpgradeAnimalSlots},
		{SQL: storage.FootprintsSQL},
		{SQL: storage.YoungAnimalsSQL},
		{SQL: storage.AnimalCyclesSQL},
		{SQL: storage.ProducerRewardsSQL},
		{SQL: storage.RotatedAnimalsSQL},
		{Upgrade: storage.UpgradeProgression},
		{SQL: storage.HarvestWindowSQL},
	}
}
