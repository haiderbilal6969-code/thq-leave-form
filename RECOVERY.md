# HB Leave recovery — 17 December 2026

This branch restores the December 13 single-file design from the saved HB Leave artifact. The existing main and gh-pages branches were not changed.

## Current state
- The restored form is offline by default. Print / Save PDF is an applicant copy, not an approval.
- The earlier gh-pages form has local-only admin controls, browser storage, and optional Google Apps Script posting. These are not suitable for authenticated HR decisions.
- A Make scenario was previously described as Custom Webhook → Google Sheets Add a Row, kept off. Its live configuration is still unverified.
- The intended sheet and tab are HB Leave Management – THQ Sillanwali / Leave Applications. Verify the actual destination in Make; do not pick an older leave sheet just by title.
- No verified HB Leave Zap was found. Do not add a parallel workflow before confirming Make.
- Notifications and BAS forwarding are not enabled by this branch.

## Safe test
Run `node test-form.cjs` from the branch. The test executes the form script against a minimal DOM stub and simulated fetch, validates offline mode and the response contract, and transmits nothing. It is not a full browser or live integration test.

## Integration contract
The submission service must authenticate/validate the applicant, protect sensitive fields, generate a durable ID, deduplicate by request_id, record initial status Pending, and return JSON {"accepted":true,"application_id":"..."} only after persistence. Use a server-side endpoint; do not expose private webhook credentials or staff contacts in the public frontend. Browser requests need proper CORS support and HTTPS. Do not send CNIC, reason, signatures, or contact details through WhatsApp notifications; send only a minimal reference and restricted approval link. MS approval requires authenticated role-based access and a server-side audit record; DMS recommendations are separate. BAS forwarding occurs only after an actual approved decision and explicit authorization for production notifications.

Before running Make or Zapier against real apps, verify all destination connections, isolate dummy payloads from live records, disable notification modules during testing, and get approval before enabling the real notification path.
