package schemas

import (
	"testing"

	"terreno/farm/shared/contracts"
)

func TestPortalCabelos(t *testing.T) {
	for _, sex := range []string{"masculino", "feminino"} {
		a := contracts.Avatar{Skin: "media", Shirt: "verde", Hat: "nenhum", Sex: sex}
		for _, style := range []string{"", "1", "2", "3", "4", "5"} {
			a.Hair = style
			if ValidAvatar(a) != (style != "5") {
				t.Fatal(a)
			}
		}
	}
}
