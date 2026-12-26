# NeXT Academy – single intake in CAMSRTI

- Public RTI promo: `/next-academy` and homepage. All registration CTAs go to https://cams.rtiinstitute.id/next-academy/register.
- Early registration is open now for a limited-capacity Basic 1 class planned to start in February 2027 in Yogyakarta, hybrid, 40 hours/8 sessions. Exact dates, fees and confirmed admission remain subject to organizer approval.
- CAMSRTI is the only new intake and CRM system of record. Its dedicated form records interest (not admission or payment) under `NEXT-BASIC-1-2027` through CAMSRTI's own server. No contact data or sessions cross domains.
- Former RTI POST route responds 410 with a link after cutover; never forwards submitted bodies. Existing historical CRM records (campaign filter `/admin/prospek?campaign=next-academy`) and consent/retention controls are preserved. No retroactive migration or shared database credential.
- Rollout order: deploy CAMSRTI PR #123, verify its dedicated registration page and the CRM acceptance test in CI, then deploy this PR. Do not merge this PR before the CAMSRTI URL is live; otherwise customers cannot register. If CAMSRTI is unavailable, restore the preceding RTI release under change control.
- No new production schema migration, credentials or automatic partner data transfer. Confirm academic program/cohort/price and privacy operations before offering confirmed seats.

