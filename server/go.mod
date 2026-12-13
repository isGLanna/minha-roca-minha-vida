module terreno/farm/server

go 1.26.0

toolchain go1.27.5

require (
	github.com/jackc/pgx/v5 v5.13.0
	terreno/apps/backend v0.0.0
	terreno/farm/shared v0.0.0
)

require (
	github.com/jackc/pgpassfile v1.0.0 // indirect
	github.com/jackc/pgservicefile v0.0.0-20240606120523-5a60cdf6a761 // indirect
	golang.org/x/text v0.41.0 // indirect
)

replace terreno/apps/backend => "../../Terreno Games/apps/backend"

replace terreno/farm/shared => ../shared
