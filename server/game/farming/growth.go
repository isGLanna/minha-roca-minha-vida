package farming

import "time"

func RotAt(ready time.Time, duration time.Duration) time.Time {
	return ready.Add(max(3*time.Hour, duration/2))
}

func StageAt(plantedAt, readyAt, rotAt, now time.Time) string {
	if !now.Before(rotAt) {
		return "rotten"
	}
	if !now.Before(readyAt) {
		return "ready"
	}
	duration := readyAt.Sub(plantedAt)
	if !now.Before(plantedAt.Add(4 * duration / 5)) {
		return "early"
	}
	if !now.Before(plantedAt.Add(2 * duration / 3)) {
		return "growing2"
	}
	if !now.Before(plantedAt.Add(duration / 3)) {
		return "growing1"
	}
	return "seed"
}
