# NadonzaPortfolio

## Development

### 1. Install dependencies

Run these commands from the project root. Composer installs PHPMailer, which sends the email; Composer itself is a PHP dependency manager and does not send email.

```sh
npm install
composer install
```

Verify Composer installed PHPMailer:

```sh
composer validate
composer show phpmailer/phpmailer
```

### 2. Configure Gmail SMTP

You do **not** need Google AI Studio or a Gemini/API key. This contact form sends mail through Gmail SMTP using a Google Account **App Password**.

1. Sign in to the Gmail account that will send and receive the contact messages: `lismerjohnnadonza@gmail.com`.
2. Turn on 2-Step Verification for that Google Account.
3. Open [Google Account App Passwords](https://myaccount.google.com/apppasswords) and create an app password. If Google does not offer that page for your account, follow Google's [App Password troubleshooting information](https://support.google.com/accounts/answer/185833?hl=en).
4. Copy `.env.example` to `.env`, then open `.env` and put the generated app password in `SMTP_PASSWORD`. Google may display the password in groups separated by spaces: remove those spaces before pasting. Alternatively, wrap the value in double quotes, for example `SMTP_PASSWORD="your app password"`. Keep the existing SMTP host, port, encryption, and username values unless your email provider specifies otherwise.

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

This starts both the PHP API and Vite frontend in one terminal. Keep it open and use the Vite URL it prints (typically `http://localhost:5173`). The Vite development server proxies `/api` requests to PHP. Submit a test message using an email address you can access, and check the inbox and spam folder for `lismerjohnnadonza@gmail.com`. A success message means Gmail accepted the email; if sending fails, the form displays an error and PHP logs the SMTP detail locally. Composer checks only confirm the mailer dependency is installed; submitting the form is the end-to-end email test.

Mouse-wheel scrolling uses Lenis easing, and the Featured Projects cards move horizontally while the Projects section stays pinned. Touch scrolling stays native, and reduced-motion preferences use a normal non-pinned project layout.

The contact form allows up to 5 submission attempts per connection in a rolling hour. Attempts that fail during delivery also count, so avoid repeated test submissions; a rate-limit response includes an approximate wait time, and the form keeps its contents. Requests to the loopback PHP built-in server used by `npm run dev` are exempt so local testing is not blocked; hosted requests remain rate-limited.

If the terminal reports `http proxy error: ECONNREFUSED 127.0.0.1:8000`, PHP did not start or stopped. Check the `PHP` output in that terminal for the cause, then restart `npm run dev`. This is a local server connection issue; Gmail has not been contacted. To run only the frontend, use `npm run dev:vite`; the contact form will not work unless PHP is started separately.

To create the production frontend build, run `npm run build`. Deploy the `dist/` contents as the web root, keep the generated `dist/api/contact.php`, and install Composer dependencies in the project root (`vendor/` must be beside `dist/`). Configure the same SMTP environment variables, enable PHP's `fileinfo` extension, and set PHP upload limits (`upload_max_filesize=8M`, `post_max_size=20M`, and at least 5 allowed files) in production. The production host must execute PHP; static-only hosting cannot send contact email.