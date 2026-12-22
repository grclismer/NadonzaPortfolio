# NadonzaPortfolio

[![Portfolio Home Page](./public/Portfolio.gif)](https://lismernadonza.vercel.app/)

[Live Demo](https://lismernadonza.vercel.app/)

## Development

### 1. Install dependencies

Install the JavaScript dependencies from the project root:

```sh
npm install
```

### 2. Configure Gmail SMTP

The contact API sends text-only messages through Gmail SMTP using a Google Account **App Password**. SMTP credentials are read on the server and must never be added to a `VITE_` variable.

1. Sign in to the Gmail account that will send and receive the contact messages: `lismerjohnnadonza@gmail.com`.
2. Turn on 2-Step Verification for that Google Account.
3. Open [Google Account App Passwords](https://myaccount.google.com/apppasswords) and create an app password. If Google does not offer that page for your account, follow Google's [App Password troubleshooting information](https://support.google.com/accounts/answer/185833?hl=en).
4. Copy `.env.example` to `.env`, then put the generated app password in `SMTP_PASSWORD`. Google may display the password in groups separated by spaces; remove those spaces before pasting. Keep the existing SMTP host, port, encryption, and username values unless your email provider specifies otherwise.

For PowerShell:

```powershell
Copy-Item .env.example .env
notepad .env
```

Never use your regular Google password, paste the app password into the frontend, or commit/share `.env`.

### 3. Run locally

```sh
npm run dev
```

Run `npm run dev` to start the Vite frontend and the same `/api/contact` handler used in production. SMTP settings are loaded from the root `.env` file for local development.

Mouse-wheel scrolling uses Lenis easing, and the Featured Projects cards move horizontally while the Projects section stays pinned. Touch scrolling stays native, and reduced-motion preferences use a normal non-pinned project layout.

For Vercel production, add `SMTP_HOST`, `SMTP_PORT`, `SMTP_ENCRYPTION`, `SMTP_USERNAME`, and `SMTP_PASSWORD` under the project's Environment Variables for the desired deployment environments, then redeploy. The serverless function reads these values server-side; never expose them in frontend code or `VITE_` variables.

The contact form submits JSON to `/api/contact` and sends only the name, email, subject, and message. The endpoint returns JSON for validation, method, configuration, and delivery errors. Email delivery failures are logged in the Vercel Function logs without logging SMTP credentials.

To create the production frontend build, run `npm run build`. Vercel deploys the root `api/contact.js` as a Node.js Function; no PHP runtime, Composer install, or attachment upload configuration is required.
