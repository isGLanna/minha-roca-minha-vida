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

func TestAvatarColors(t *testing.T) {
	for _, color := range []string{"#000000", "#ffffff", "#B7cE00", "azul"} {
		if !ValidAvatar(contracts.Avatar{Skin: color, Shirt: color, Hat: "palha"}) {
			t.Errorf("cor recusada: %q", color)
		}
	}
	for _, color := range []string{"", "#abc", "#123456ff", "112233", "#00000g", "#123456\n", "rgb(1,2,3)", "url(x)"} {
		if ValidAvatar(contracts.Avatar{Skin: color, Shirt: "verde", Hat: "pano"}) ||
			ValidAvatar(contracts.Avatar{Skin: "media", Shirt: color, Hat: "pano"}) {
			t.Errorf("cor inválida aceita: %q", color)
		}
	}
}

func TestAvatarShapes(t *testing.T) {
	for _, sex := range []string{"masculino", "feminino"} {
		for _, shape := range []string{"", "oval", "redondo", "marcado", "invalido"} {
			a := contracts.Avatar{Sex: sex, Skin: "media", Shirt: "verde", Hat: "palha", Face: "oculos", Shape: shape}
			if ValidAvatar(a) != (shape != "invalido") {
				t.Fatal(a)
			}
		}
	}
}
