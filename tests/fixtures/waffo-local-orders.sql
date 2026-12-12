INSERT INTO payment_events (id, order_id, checkout_ref, event_type, email, product_id, status, event_time)
VALUES
  ('PAY_LocalPaid', 'ORD_LocalPaid', 'UID_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', 'order.completed',
   'buyer@example.test', 'PROD_pppppppppppppppppppppp', 'paid', 1795996800000),
  ('REF_LocalRevoked', 'ORD_LocalRevoked', NULL, 'refund.succeeded',
   'buyer@example.test', 'PROD_pppppppppppppppppppppp', 'refunded', 1795996800000)
ON CONFLICT(id) DO NOTHING;
