package platform

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"terreno/apps/backend/src/controllers"
	"testing"
	"time"

	"terreno/apps/backend/src/services"
)

func TestCheckoutEConfirmacao(t *testing.T) {
	s := testStore(t)
	a := newApp(s, false)
	u, cookie, err := s.Register("Ana", "pagamento@example.test", "teste-local-123", a.now())
	if err != nil {
		t.Fatal(err)
	}
	gateway := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if err := r.ParseForm(); err != nil {
			t.Error(err)
		}
		if r.Form.Get("client_reference_id") != u.ID || r.Form.Get("line_items[0][price_data][unit_amount]") != "490" || r.Form.Get("metadata[terreiro_pack]") != "folha-25" {
			t.Error("checkout enviou parâmetros de compra incorretos")
		}
		controllers.WriteJSON(w, 200, map[string]string{"url": "https://checkout.stripe.com/c/test"})
	}))
	defer gateway.Close()
	shop := stripeShop{"sk_test_local", "segredo-teste", "http://localhost:8187", gateway.URL, gateway.Client()}
	m := http.NewServeMux()
	a.paymentRoutes(m, shop)
	server := httptest.NewServer(m)
	defer server.Close()
	var checkout struct{ URL string }
	request(t, "POST", server.URL+"/api/checkout", map[string]string{"pack": "folha-25"}, &http.Cookie{Name: cookieName, Value: cookie}, 200, &checkout)
	if checkout.URL != "https://checkout.stripe.com/c/test" {
		t.Fatal(checkout)
	}
	payload := func(total int, status string) string {
		event := map[string]any{"type": "checkout.session.completed", "livemode": false, "data": map[string]any{"object": map[string]any{"id": "cs_test_once", "mode": "payment", "client_reference_id": u.ID, "amount_total": total, "currency": "brl", "payment_status": status, "metadata": map[string]string{"terreiro_pack": "folha-25"}}}}
		raw, err := json.Marshal(event)
		if err != nil {
			t.Fatal(err)
		}
		return string(raw)
	}
	deliver := func(raw, secret string, want int) {
		t.Helper()
		stamp := strconv.FormatInt(time.Now().Unix(), 10)
		mac := hmac.New(sha256.New, []byte(secret))
		mac.Write([]byte(stamp + "." + raw))
		req := httptest.NewRequest("POST", "/api/payments/stripe", strings.NewReader(raw))
		req.Header.Set("Stripe-Signature", "t="+stamp+",v1="+hex.EncodeToString(mac.Sum(nil)))
		rec := httptest.NewRecorder()
		m.ServeHTTP(rec, req)
		if rec.Code != want {
			t.Fatalf("webhook: status %d, esperado %d", rec.Code, want)
		}
	}
	deliver(payload(490, "paid"), "segredo-incorreto", 400)
	deliver(payload(490, "unpaid"), shop.signingSecret, 204)
	deliver(payload(491, "paid"), shop.signingSecret, 400)
	check := func(want int) {
		t.Helper()
		f, _, err := s.Farm(services.Digest([]byte(cookie)), nil, a.now())
		if err != nil || f.GreenCoins != want {
			t.Fatalf("saldo=%d, erro=%v", f.GreenCoins, err)
		}
	}
	check(5)
	deliver(payload(490, "paid"), shop.signingSecret, 204)
	deliver(payload(490, "paid"), shop.signingSecret, 204)
	check(30)
	if err := a.creditPayment(context.Background(), "stripe", "cs_test_once", u.ID, 90); err == nil {
		t.Fatal("mesmo pagamento com valor divergente deveria falhar")
	}
}
