package farm

import (
	"crypto/rand"
	"math/big"
	"sort"

	"terreno/farm/server/game/progression"
)

const maxLevel = 100
const legacyXPMultiplier = 3

type levelReward struct {
	Level       int        `json:"level"`
	XPRequired  int        `json:"xpRequired"`
	GreenCoins  int        `json:"greenCoins"`
	TierChances [3]float64 `json:"tierChances"`
}

type tierItem struct {
	Item     string `json:"item"`
	Quantity int    `json:"quantity"`
}

type rewardTier struct {
	Tier  int        `json:"tier"`
	Items []tierItem `json:"items"`
}

type levelPrize struct {
	Level      int `json:"level"`
	Tier       int `json:"tier"`
	GreenCoins int `json:"greenCoins,omitempty"`
	tierItem
}

var rewardTiers = []rewardTier{
	{1, []tierItem{{"espinafre", 1}, {"amendoim", 1}, {"arroz", 1}, {"morango", 1}}},
	{2, []tierItem{{"abacaxi", 2}, {"framboesa", 2}, {"bananeira", 1}, {"porco", 1}}},
	{3, []tierItem{{"kiwi", 4}, {"acerola", 4}, {"cavalo", 1}, {"cerejeira", 1}}},
}

var levelRewards = buildLevelRewards()

func buildLevelRewards() []levelReward {
	rewards := make([]levelReward, maxLevel)
	for i := range rewards {
		n := i + 1
		r := levelReward{Level: n, GreenCoins: 5}
		if n > 1 {
			r.XPRequired = rewards[i-1].XPRequired + progression.XPToAdvance(n-1)
			r.GreenCoins = n + 1
		}
		for k, w := range progression.TierWeights(n) {
			r.TierChances[k] = float64(w) / 10
		}
		rewards[i] = r
	}
	return rewards
}

func (f *Farm) level() int {
	return LevelForXP(f.XP)
}

// LevelForXP calcula o nível a partir do total de XP.
func LevelForXP(xp int) int {
	return sort.Search(len(levelRewards), func(i int) bool { return levelRewards[i].XPRequired > xp })
}

func randomIndex(limit int) int {
	n, err := rand.Int(rand.Reader, big.NewInt(int64(limit)))
	if err != nil {
		panic(err)
	}
	return int(n.Int64())
}

func (r levelReward) draw(roll func(int) int) levelPrize {
	slot := roll(1000)
	weights := progression.TierWeights(r.Level)
	i := 0
	for slot >= weights[i] {
		slot -= weights[i]
		i++
	}
	tier := rewardTiers[i]
	return levelPrize{Level: r.Level, GreenCoins: r.GreenCoins, Tier: tier.Tier, tierItem: tier.Items[roll(len(tier.Items))]}
}

func (f *Farm) grant(r levelReward) {
	prize := r.draw(randomIndex)
	f.GreenCoins += r.GreenCoins
	f.Inventory[prize.Item] += prize.Quantity
	f.LevelPrizes = append(f.LevelPrizes, prize)
}

// O XP define os desbloqueios atuais. O histórico evita pagar de novo
// um nível já premiado antes de um ajuste da curva.
// AwardXP credita experiência e concede os prêmios dos níveis alcançados.
func (f *Farm) AwardXP(delta int) {
	before := f.level()
	f.XP += delta
	after := f.level()
	if before == after {
		return
	}
	var paid [maxLevel + 1]bool
	for _, prize := range f.LevelPrizes {
		if prize.Level > 0 && prize.Level <= maxLevel {
			paid[prize.Level] = true
		}
	}
	for _, reward := range levelRewards[before:after] {
		if !paid[reward.Level] {
			f.grant(reward)
		}
	}
}

const legacyXPPerLevel = 25

// A migração 006 precisa da curva original mesmo quando novas curvas entram em vigor.
var xpV6 = func() [100]int {
	var thresholds [100]int
	for i := 0; i < len(thresholds)-1; i++ {
		thresholds[i+1] = thresholds[i] + 25 + 5*i + i*i/4
	}
	return thresholds
}()

func migratedXPV6(xp int) int {
	index := xp / legacyXPPerLevel
	if index >= len(xpV6)-1 {
		return max(xp, xpV6[len(xpV6)-1])
	}
	start := xpV6[index]
	width := xpV6[index+1] - start
	return start + xp%legacyXPPerLevel*width/legacyXPPerLevel
}

// A importação bbolt passa pelas mesmas conversões que as migrações 006, 009 e 013.
func migratedXP(xp int) int {
	return legacyXPMultiplier * migratedXPV6(xp)
}

// CommonGift sorteia uma semente da faixa comum para o presente entre amigos.
func CommonGift() (id, name string) {
	pool := rewardTiers[0].Items
	id = pool[randomIndex(len(pool))].Item
	return id, shopByID[id].Name
}
