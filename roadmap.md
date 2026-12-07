# Current tasks

- [x] Audit catalog, authentication, checkout, payments, fulfillment, account management, and renewal logic.
- [x] Confirm unresolved business rules (cancel/refund before production; contact store for address changes).
- [x] Harden database roles (`user_roles` + `has_role`), RLS policies, and payment/fulfillment isolation.
- [x] Add customer cancellation and refund before production; block cancellation once production starts.
- [x] Wire up customer profile, addresses, recent orders, and password reset error handling.
- [x] Add focused unit tests for order lifecycle rules.
- [x] Run tests, check build-errors.log, commit changes, and share the preview test-card plan.
