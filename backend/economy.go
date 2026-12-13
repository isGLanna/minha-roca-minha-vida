package farm

const baseDailyProfit = 200
const rareSeedTier = 4

// A colheita não acompanha reajustes de preço na loja. Estes valores
// já incluem o ajuste original de cada espécie, antes do bônus de nível.
var plantingEconomy = map[string]int{
	"milho": 191, "cenoura": 98, "feijao": 36, "espinafre": 20, "mirtilo": 7,
	"amendoim": 70, "arroz": 91, "morango": 176, "melancia": 248, "abacaxi": 380,
	"maracuja": 313, "melao": 244, "abobora": 216, "framboesa": 466, "uva": 131, "amora": 480,
	"mutante": 2400, "abobora-gigante": 1265, "lichia": 741, "pitaya": 1280,
	"carambola": 1469, "tulipa": 516, "kiwi": 835, "acerola": 1521,
	"girassol": 236, "copo-de-leite": 748,
}

func harvestWithLevelBonus(base, unlock int) int {
	return base + (base*2*(unlock/10)+50)/100
}

func fertilizerBonus(value int) int { return (value + 3) / 4 }
