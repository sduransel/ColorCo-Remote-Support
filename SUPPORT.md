# ColorCo Support V3

The active web app is index.html and public/ekip.html. Build with npm run build. The original React prototype is retained in src for reference. Firebase Hosting serves dist and sends /api requests to ccSupportV3 in europe-west1. Firestore database cc-support-v3 denies direct client access. Requests expire after 90 days. A Firestore TTL policy cleans up expired records asynchronously.

Use the packaged macOS installer for production deployment. It generates a private random operator key on the operator Mac in ~/.config/colorco-support/yonetici.txt. Only its SHA-256 digest is deployed as functions/operator.json. Keep the key outside version control and do not send it to customers. Deploying from a different Mac with a different key replaces staff access. The staff UI is /ekip.html. Monitor the panel for new tickets. No mail or WhatsApp notification service is configured.

Requests and status checks use POST. The tracking code is generated on the client. Only a digest is stored. The downloadable tracking receipt is private. Users who lose it cannot recover it from the site. The public lookup returns the latest customer-facing note and status history only. Attachments are resized and re-encoded. No attachments or tracking codes are passed to external messaging links. The contact-only buttons create drafts outside the ticket system.

Run installs with npm ci in functions. Use Firebase CLI and Java for emulator testing. Do not commit generated keys, screenshots, logs or actual customer data.
