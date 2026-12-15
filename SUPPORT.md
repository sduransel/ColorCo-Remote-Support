# ColorCo Support V4

The active web app is index.html and public/ekip.html. Build with npm run build. The original React prototype is retained in src for reference. Firebase Hosting serves dist and sends /api requests to ccSupportV3 in europe-west1. Firestore database cc-support-v3 denies direct client access. Requests expire after 90 days. A Firestore TTL policy cleans up expired records asynchronously.

Use the packaged macOS installer for production deployment. V4 requires the existing operator key in ~/.config/colorco-support/yonetici.txt. Only its SHA-256 digest is deployed as functions/operator.json. Keep the key outside version control and do not send it to customers. Deploy only from the original operator Mac. The staff UI is /ekip.html. Monitor the panel for new tickets. The separate ccnotify codebase is optional. It uses CC_SUPPORT_SMTP in Secret Manager for support@colorcoglobal.com. Use ColorCo-Bildirim.sh or set the secret securely, run npm ci in mailer and deploy only functions:ccnotify. Never put passwords in source. WhatsApp remains manual.

After the first scheduled run (every two minutes), staff get a confirmation and new ticket notifications. Customers with a usable email receive the number and subsequent status changes. Notes, private codes and attachments remain outside email. Monday 09:00 Europe/Istanbul sends a current count of unexpired tickets. Check scheduler logs for cc-mail stopped and limits documents with dead=true for failed submissions. SMTP acceptance does not guarantee delivery. Retries are bounded and a crash after SMTP acceptance can cause duplicate delivery. To test use a fresh Firestore emulator on 127.0.0.1:8976 and FIRESTORE_EMULATOR_HOST=127.0.0.1:8976 node mailer/test.cjs.

Requests and status checks use POST. The tracking code is generated on the client. Only a digest is stored. The downloadable tracking receipt is private. Users who lose it cannot recover it from the site. The customer view includes the original issue, message thread and status history. Attachments are resized and re-encoded. No attachments or tracking codes are passed to external messaging links. The contact-only buttons create drafts outside the ticket system.

Run installs with npm ci in functions. Use Firebase CLI and Java for emulator testing. Do not commit generated keys, screenshots, logs or actual customer data.


## Customer thread
The operator panel appends replies. Blank status updates preserve past messages. Earlier overwritten notes cannot be recovered. Replies to waiting, resolved or closed tickets put them back in review. Replies notify the team and staff messages notify the customer. Original attachments stay staff-only.
Single-use email links last 24 hours. Manual lookup requires the ticket number and registered email. OTPs are delivered by the existing two-minute scheduled job, valid ten minutes from issuance and limited to five attempts. Session grants expire in thirty minutes. Email-less tickets retain the private code workflow. Hashed grants, delivery jobs and conversation entries use the existing limits TTL policy. Access also checks the ticket lifetime.
Deploy cchelp, ccnotify and hosting together via ColorCo-Destek-V4.sh. Do not redeploy old installers over V4.
