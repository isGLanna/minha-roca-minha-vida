package catalogs

import _ "embed"

//go:embed items.json
var items string

func ItemsJSON() string { return items }
