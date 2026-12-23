# Deploy your own Quill studio

Use your own domain in place of `https://your-site.example`. Update the sharing URLs in dist/index.html and dist/studio.html and the origin and launch URL in dist/Quill-Ollama.cmd before deploying.

## Publish a separate copy on Windows

1. Install Node.js 24 LTS from https://nodejs.org and extract the ZIP to a new folder.
2. Double-click Deploy-Quill.cmd. It installs the locked dependencies, tests and builds the app, asks you to sign in to Vercel if needed, and starts a production deployment.
3. Choose the intended Vercel team and create a fresh project. Use the current directory and the settings in vercel.json. The public address printed by the CLI is your site. Do not link an unrelated existing project.

On macOS or Linux, run `npm ci --ignore-scripts`, `npm test`, `npm run build`, `npx vercel login` and `npx vercel deploy --prod` from the extracted folder. For development use `npx vercel dev`. Keep the .vercel project link local.

## Connect services

Configure these values in the Vercel project's environment settings. Never put secrets in dist, Git, screenshots or chat. Redeploy after changing values. Use separate test and production projects.

1. Generate a random 32-byte QUILL_SERVER_SECRET as hex and compute SHA-256 over the hex string using UTF-8. Replace REPLACE_SERVER_SHA256 in schema.sql with only the resulting digest in hex. Apply the SQL to a fresh project and set QUILL_SERVER_SECRET, SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in Vercel. Never commit the secret. Requests use the signed-in user’s token, with database policies limiting books to their owner.
2. In Supabase Auth set Site URL to https://your-site.example/studio.html and allow both https://your-site.example/studio.html?account=1 and https://your-site.example/studio.html?recovery=1. Replace https://your-site.example throughout this guide with your own site origin. Use custom SMTP for signups beyond the Supabase team. Keep email confirmation enabled. Users can return to the editor and sign in manually after confirmation.
3. Hosted writing uses Vercel OIDC or AI_GATEWAY_API_KEY. AI_MODEL defaults to openai/gpt-4.1-mini. Set a gateway spending limit before inviting writers. The database limits attempts to three per user per UTC day or 100 for Pro, with a global cap of 150. Failed provider requests trigger an allowance refund. The app asks for prompt review before transmission.
4. In Razorpay Test Mode, create a recurring subscription plan. Configure a webhook at https://your-site.example/api?action=webhook for subscription activation, charging, pause, resume, pending, halted, cancellation and completion events. In Vercel set RAZORPAY_KEY_ID to the test key ID, RAZORPAY_KEY_SECRET, RAZORPAY_PLAN_ID and RAZORPAY_WEBHOOK_SECRET. Redeploy after setting all four. Checkout requests 12 plan cycles. It verifies webhook signatures and retrieves the current subscription before granting access. Only test credentials are supported. No customer charges are enabled. Verify checkout, entitlement changes and cancellation in the sandbox. Production billing needs business approval, pricing, refund policy, legal review, payment reconciliation and a live-mode implementation.
5. An owned domain can be added under Vercel Domains. Then follow the DNS instructions, update the Supabase URLs and change the webhook endpoint. No domain purchase is necessary for the Vercel address.
6. Before public launch test signups, password recovery and verification resends, cloud save conflicts, generated text, billing and account deletion/support procedures.

## Moving a manuscript

On the old site choose Export → Book backup · JSON for each book. On the new site open the book selector → Import text or backup. Cloud saves are explicit, not continuous. Open Account and select Save to cloud, then Update cloud copy after later edits. Opening a cloud version creates another local copy. Local copies, including imported books, remain in browser storage after logout. Back up before clearing browser data. Snapshots and cover artwork are not included in cloud saves. Download covers separately. This version uses English EPUB metadata.

## Source map

- dist/index.html contains the landing page. dist/studio.html and dist/style.css define the editor shell and styles.
- studio.js contains the editor, research tools, exports and account controls. The build regenerates dist/app.js and dist/model.js using WebLLM. The optional model weights download separately.
- api/index.mjs implements the server routes. schema.sql creates the private tables and quota function.
- tests/api.test.mjs exercises the API without external service credentials.

## Verification before opening signups

- Use schema.sql once for a fresh installation.
- The account screen contains a beta notice in studio.js. Remove the team-only email notice after successful delivery to an address outside the Supabase team.
- Test signup and reset from the same browser that opens the email link. Verify the inbox, sender authentication, redirect URL and new password sign-in.
- In Vercel AI Gateway, complete team billing verification before testing with a short synthetic prompt. Local modes remain available without gateway access.
- In Razorpay test mode, use the plan ID from the same test account as the API key. Use a separate strong secret for the webhook. The tool does not collect card details. Check the checkout amount and frequency in Razorpay before authorizing a test subscription. Confirm the membership changes only for that user and verify the cancellation event. Live keys are disabled.

