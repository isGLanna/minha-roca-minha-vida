package platform

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/url"
	"os"
	"strconv"
	"strings"
	"terreno/apps/backend/src/controllers"
	"time"

	"github.com/stripe/stripe-go/v87/webhook"

	"terreno/apps/backend/src/problem"
	farm "terreno/farm/server/game"
)

type stripeShop struct {
	key, signingSecret, origin, endpoint string
	client                               *http.Client
}

func (s stripeShop) enabled() bool {
	u, err := url.Parse(s.origin)
	return err == nil && u.Host != "" && (u.Scheme == "https" || (u.Scheme == "http" && (u.Hostname() == "localhost" || u.Hostname() == "127.0.0.1"))) && s.key != "" && s.signingSecret != ""
}
func (a *app) registerPaymentRoutes(m *http.ServeMux) {
	shop := stripeShop{os.Getenv("STRIPE_SECRET_KEY"), os.Getenv("STRIPE_WEBHOOK_SECRET"), strings.TrimRight(os.Getenv("PUBLIC_ORIGIN"), "/"), "https://api.stripe.com/v1/checkout/sessions", &http.Client{Timeout: 15 * time.Second}}
	a.paymentRoutes(m, shop)
}
func (a *app) paymentRoutes(m *http.ServeMux, shop stripeShop) {
	m.HandleFunc("GET /api/green-coins", func(w http.ResponseWriter, r *http.Request) {
		controllers.WriteJSON(w, 200, map[string]any{"enabled": shop.enabled(), "packs": farm.GreenPacks()})
	})
	m.HandleFunc("POST /api/checkout", func(w http.ResponseWriter, r *http.Request) {
		u, _, err := a.store.Identify(controllers.SessionKey(r), a.now())
		if err != nil {
			controllers.Fail(w, err)
			return
		}
		if !shop.enabled() {
			controllers.Fail(w, problem.New(503, "unavailable", "As compras em dinheiro estão fechadas nesta instalação."))
			return
		}
		var input struct {
			Pack string `json:"pack"`
		}
		if !controllers.ReadObject(w, r, &input, 1024) {
			return
		}
		p, ok := farm.FindPack(input.Pack)
		if !ok {
			controllers.Fail(w, problem.New(400, "invalid_pack", "Pacote inválido."))
			return
		}
		values := url.Values{
			"mode": {"payment"}, "payment_method_types[0]": {"card"}, "client_reference_id": {u.ID}, "metadata[terreiro_pack]": {p.ID},
			"line_items[0][quantity]": {"1"}, "line_items[0][price_data][currency]": {"brl"},
			"line_items[0][price_data][unit_amount]":        {strconv.Itoa(p.Amount)},
			"line_items[0][price_data][product_data][name]": {strconv.Itoa(p.Coins) + " notas verdes · Terreno Game"},
			"success_url": {shop.origin + "/?pagamento=retorno#fazenda"}, "cancel_url": {shop.origin + "/?pagamento=cancelado#fazenda"},
		}
		req, err := http.NewRequestWithContext(r.Context(), http.MethodPost, shop.endpoint, strings.NewReader(values.Encode()))
		if err != nil {
			controllers.Fail(w, err)
			return
		}
		req.SetBasicAuth(shop.key, "")
		req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
		res, err := shop.client.Do(req)
		if err != nil {
			controllers.Fail(w, problem.New(502, "gateway", "O pagamento está indisponível. Tente novamente."))
			return
		}
		defer res.Body.Close()
		var result struct {
			URL string `json:"url"`
		}
		if res.StatusCode/100 != 2 || json.NewDecoder(io.LimitReader(res.Body, 1<<20)).Decode(&result) != nil || !strings.HasPrefix(result.URL, "https://checkout.stripe.com/") {
			controllers.Fail(w, problem.New(502, "gateway", "O pagamento não pôde ser iniciado."))
			return
		}
		controllers.WriteJSON(w, 200, map[string]string{"url": result.URL})
	})
	m.HandleFunc("POST /api/payments/stripe", func(w http.ResponseWriter, r *http.Request) {
		if !shop.enabled() {
			controllers.Fail(w, problem.New(503, "unavailable", "Integração indisponível."))
			return
		}
		raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 1<<20))
		if err != nil || webhook.ValidatePayload(raw, r.Header.Get("Stripe-Signature"), shop.signingSecret) != nil {
			controllers.Fail(w, problem.New(400, "invalid_event", "Assinatura ou mensagem inválida."))
			return
		}
		var event struct {
			Type     string `json:"type"`
			Livemode bool   `json:"livemode"`
			Data     struct {
				Object struct {
					ID       string `json:"id"`
					UserID   string `json:"client_reference_id"`
					Mode     string `json:"mode"`
					Status   string `json:"payment_status"`
					Currency string `json:"currency"`
					Amount   int    `json:"amount_total"`
					Metadata struct {
						Pack string `json:"terreiro_pack"`
					} `json:"metadata"`
				} `json:"object"`
			} `json:"data"`
		}
		if json.Unmarshal(raw, &event) != nil {
			controllers.Fail(w, problem.New(400, "invalid_event", "Evento inválido."))
			return
		}
		if event.Type != "checkout.session.completed" && event.Type != "checkout.session.async_payment_succeeded" {
			w.WriteHeader(204)
			return
		}
		session := event.Data.Object
		if session.Metadata.Pack == "" || session.Status != "paid" {
			w.WriteHeader(204)
			return
		}
		p, ok := farm.SettledPack(session.Metadata.Pack)
		live := strings.HasPrefix(shop.key, "sk_live_") || strings.HasPrefix(shop.key, "rk_live_")
		if !ok || event.Livemode != live || session.Mode != "payment" || session.Currency != "brl" || session.Amount != p.Amount || session.ID == "" || session.UserID == "" {
			controllers.Fail(w, problem.New(400, "invalid_payment", "Dados de pagamento divergentes."))
			return
		}
		if err := a.creditPayment(r.Context(), "stripe", session.ID, session.UserID, p.Coins); err != nil {
			controllers.Fail(w, err)
			return
		}
		w.WriteHeader(204)
	})
}

func (a *app) creditPayment(ctx context.Context, provider, paymentID, userID string, amount int) error {
	if provider == "" || paymentID == "" || userID == "" || amount <= 0 {
		return errors.New("crédito de pagamento inválido")
	}
	unlock := a.lockFarms(userID, userID)
	defer unlock()
	f, err := a.store.CreditPayment(ctx, provider, paymentID, userID, amount)
	if err == nil {
		now := a.now()
		f.RefreshStages(now)
		a.mu.Lock()
		a.broadcast(userID, f, nil, "", 0, now)
		a.mu.Unlock()
	}
	return err
}
