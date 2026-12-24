package storage

import _ "embed"

//go:embed migrations/002_terreno.sql
var WorldSQL string

//go:embed migrations/003_producao.sql
var ProductionSQL string

//go:embed migrations/005_solo.sql
var SoilSQL string

//go:embed migrations/007_premios.sql
var PrizesSQL string

//go:embed migrations/008_terreno.sql
var CompactWorldSQL string

//go:embed migrations/009_progressao.sql
var ProgressionSQL string

//go:embed migrations/010_remocao.sql
var RemovalSQL string

//go:embed migrations/011_pomar.sql
var OrchardSQL string

//go:embed migrations/012_quadrantes.sql
var TreeSlotsSQL string

//go:embed migrations/013_progressao.sql
var HarderLevelsSQL string

//go:embed migrations/016_animals.sql
var AnimalSlotsSQL string

//go:embed migrations/017_footprints.sql
var FootprintsSQL string

//go:embed migrations/018_young_animals.sql
var YoungAnimalsSQL string

//go:embed migrations/019_animal_cycles.sql
var AnimalCyclesSQL string

//go:embed migrations/020_producer_rewards.sql
var ProducerRewardsSQL string

//go:embed migrations/021_rotated_animals.sql
var RotatedAnimalsSQL string

//go:embed migrations/023_harvest_window.sql
var HarvestWindowSQL string
