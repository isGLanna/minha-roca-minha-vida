package platform

import (
	"testing"
	"time"
)

func TestTrabalhoPorFazendeiro(t *testing.T) {
	a := new(app)
	first := &peer{user: "lia", done: make(chan struct{})}
	visit := &peer{user: "lia", owner: &Friend{ID: "bia"}, done: make(chan struct{})}
	finish := a.beginWork(first)
	other := &peer{user: "bia", done: make(chan struct{})}
	a.beginWork(other)()

	started := time.Now()
	finish()
	second := a.beginWork(visit)
	if time.Since(started) < workDuration {
		t.Fatal("segunda ação iniciada antes de concluir a primeira")
	}
	close(first.done)
	if a.beginWork(first) != nil {
		t.Fatal("conexão encerrada não deve executar trabalho pendente")
	}
	second()
}
