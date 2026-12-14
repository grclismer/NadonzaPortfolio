const nodemailer = require('nodemailer');

const MAX_BODY_BYTES = 32 * 1024;
const EMAIL_PATTERN = /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i;

function respond(res, status, success, message) {
    res.statusCode = status;
    res.end(JSON.stringify({ success, message }));
}

async function readJsonBody(req) {
    const chunks = [];
    let size = 0;

    for await (const chunk of req) {
        const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        size += buffer.length;
        if (size > MAX_BODY_BYTES) {
            const error = new Error('Request body is too large.');
            error.statusCode = 413;
            throw error;
        }
        chunks.push(buffer);
    }

    try {
        return JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
        const error = new Error('Request body must be valid JSON.');
        error.statusCode = 400;
        throw error;
    }
}

function cleanSingleLine(value, maxLength) {
    if (typeof value !== 'string' || /[\u0000-\u001F\u007F]/.test(value)) {
        return null;
    }

    const cleaned = value.trim();
    return cleaned.length > 0 && cleaned.length <= maxLength ? cleaned : null;
}

function cleanMessage(value) {
    if (typeof value !== 'string') {
        return null;
    }

    const cleaned = value
        .replace(/\r\n?/g, '\n')
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
        .trim();

    return cleaned.length > 0 && cleaned.length <= 10000 ? cleaned : null;
}

module.exports = async function contactHandler(req, res) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return respond(res, 405, false, 'Only POST requests are accepted.');
    }

    if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) {
        return respond(res, 415, false, 'Send the contact form as JSON.');
    }

    let body;
    try {
        body = await readJsonBody(req);
    } catch (error) {
        return respond(
            res,
            error.statusCode || 400,
            false,
            error.statusCode === 413
                ? 'The request is too large.'
                : 'The request body must be valid JSON.'
        );
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return respond(res, 400, false, 'The request body must be a JSON object.');
    }

    if (typeof body.website === 'string' && body.website.trim() !== '') {
        return respond(res, 400, false, 'The message could not be accepted.');
    }

    const name = cleanSingleLine(body.name, 120);
    const email = cleanSingleLine(body.email, 254);
    const subject = cleanSingleLine(body.subject, 180);
    const message = cleanMessage(body.message);

    if (!name || !email || !EMAIL_PATTERN.test(email) || !subject || !message) {
        return respond(res, 422, false, 'Check your name, email, subject, and message, then try again.');
    }

    const smtpHost = (process.env.SMTP_HOST || '').trim();
    const smtpPort = Number(process.env.SMTP_PORT);
    const smtpEncryption = (process.env.SMTP_ENCRYPTION || '').trim().toLowerCase();
    const smtpUsername = (process.env.SMTP_USERNAME || '').trim();
    const smtpPassword = process.env.SMTP_PASSWORD || '';

    if (
        !smtpHost
        || !Number.isInteger(smtpPort)
        || smtpPort < 1
        || smtpPort > 65535
        || !['tls', 'ssl'].includes(smtpEncryption)
        || !EMAIL_PATTERN.test(smtpUsername)
        || !smtpPassword.trim()
    ) {
        console.error('Contact API SMTP configuration is missing or invalid.');
        return respond(res, 503, false, 'The contact service is not configured. Please try again later.');
    }

    try {
        const transporter = nodemailer.createTransport({
            host: smtpHost,
            port: smtpPort,
            secure: smtpEncryption === 'ssl',
            requireTLS: smtpEncryption === 'tls',
            auth: {
                user: smtpUsername,
                pass: smtpPassword
            },
            connectionTimeout: 10000,
            greetingTimeout: 10000,
            socketTimeout: 20000
        });

        await transporter.sendMail({
            from: {
                name: 'Portfolio Contact Form',
                address: smtpUsername
            },
            to: smtpUsername,
            replyTo: {
                name,
                address: email
            },
            subject: `[Portfolio Contact] ${subject}`,
            text: `New portfolio message\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`
        });
    } catch (error) {
        console.error('Contact email delivery failed.', {
            name: error.name,
            code: error.code || 'UNKNOWN'
        });
        return respond(res, 502, false, 'Your message could not be delivered. Please try again later or email me directly.');
    }

    return respond(res, 200, true, 'Thanks for reaching out. Your message has been sent.');
};

module.exports.config = {
    api: {
        bodyParser: false
    }
};
