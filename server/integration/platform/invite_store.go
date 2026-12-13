package platform

import "context"

func (s *store) InviteContact(ctx context.Context, senderID, recipientID string) (email, recipient, sender string, err error) {
	err = s.SQL.WithContext(ctx).Raw("SELECT r.email,r.name,s.name FROM users r CROSS JOIN users s WHERE r.id=? AND s.id=?", recipientID, senderID).Row().Scan(&email, &recipient, &sender)
	return
}
