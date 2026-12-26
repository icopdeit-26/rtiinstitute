# NeXT Academy – pra-pendaftaran Basic 1 (2027)

- Public landing page: `/next-academy`; homepage promo links to the page and `#pendaftaran`.
- The source schedule distinguishes formal registration planned for February 2027 from the planned April 3–25, 2027 Basic 1 class (Yogyakarta; hybrid; 40 hours/8 sessions).
- The current form records interest, not an accepted place or a payment. No unapproved price, room, final syllabus, or certification is promised. Confirm the JSC decision, official dates, fees, partner brand assets and payment conditions before converting interest into official enrolment.
- Data goes through the existing consented public submission service (TOPIC type, campaign segment `next-academy`), with reference code, consent policy/version/time, audit log, existing retention/revocation mechanism and notification outbox; no schema migration or additional secrets.
- Authorized staff: `/admin/prospek?campaign=next-academy`. Existing CRM stages apply. Contact data is only accessible through the authorized workflow; partner data sharing needs a separate approved mechanism. Do not use the form to collect documents, IDs, payment proof or sensitive data.
- Test on CI's disposable database, not live participant data. Production smoke: homepage promo, landing page, mobile layout, navigation to form, consent-required behavior and existing admin filter (authorized staff only). A synthetic end-to-end submission requires controlled test handling and cleanup.

## CAMSRTI navigation

- The NeXT landing page links to `https://cams.rtiinstitute.id/` as the official academic portal. The CAMSRTI homepage links back to `https://rtiinstitute.id/next-academy`.
- This is a navigation-only bridge: the NeXT form and existing CRM records remain unchanged. No participant data, session, or identifier is passed between the domains. A separate approved registration/data-integration decision is required before changing the system of record. Do not map NeXT Basic 1 to an existing CAMS program code without academic approval.
