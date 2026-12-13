package platform

import (
	"bytes"
	"fmt"
	"mime/quotedprintable"
	"time"

	"terreno/apps/backend/src/validators"
)

type sendInvite func(to, player, sender string) error

// O convite já foi confirmado. Uma falha de entrega não desfaz a amizade pendente.
func (a *app) notifyInvite(me, other string) string {
	if a.invite == nil {
		return "disabled"
	}
	ctx, cancel := dbContext()
	defer cancel()
	recipient, player, sender, err := a.store.InviteContact(ctx, me, other)
	if err != nil || !validators.ValidEmail(recipient) || a.invite(recipient, player, sender) != nil {
		return "failed"
	}
	return "sent"
}

func invitation(from, to, player, sender, origin string) []byte {
	var message bytes.Buffer
	fmt.Fprintf(&message, "From: Terreno Game <%s>\r\nTo: %s\r\nDate: %s\r\n", from, to, time.Now().UTC().Format(time.RFC1123Z))
	message.WriteString("Subject: Convite para a fazenda no Terreno Game\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: quoted-printable\r\n\r\n")
	body := quotedprintable.NewWriter(&message)
	fmt.Fprintf(body, "Olá, %s!\n\n%s convidou você para jogar Minha Roça, Minha Vida no Terreno Game.\n\nVocês podem visitar as fazendas e ajudar na colheita. Quem ajuda recebe o mesmo XP!\n\nEntre no jogo e abra Amigos para aceitar ou recusar o convite.\n%s/#fazenda\n\nEquipe Terreno Game\n", player, sender, origin)
	body.Close()
	return message.Bytes()
}
