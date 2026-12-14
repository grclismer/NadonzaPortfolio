<?php

declare(strict_types=1);

use PHPMailer\PHPMailer\PHPMailer;

error_reporting(E_ALL);
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, string $message): never
{
    http_response_code($status);
    echo json_encode(['message' => $message], JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

set_exception_handler(static function (Throwable $exception): void {
    error_log('Unhandled contact endpoint exception of type ' . get_class($exception) . '.');
    respond(500, 'The contact server encountered an error. Please try again later.');
});

register_shutdown_function(static function (): void {
    $error = error_get_last();
    if ($error === null || !in_array($error['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR, E_USER_ERROR], true)) {
        return;
    }

    error_log('Fatal contact endpoint error in ' . basename($error['file']) . ' on line ' . $error['line'] . '.');
    if (!headers_sent()) {
        while (ob_get_level() > 0) {
            ob_end_clean();
        }
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo json_encode(['message' => 'The contact server encountered an error. Please try again later.'], JSON_INVALID_UTF8_SUBSTITUTE);
    }
});

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, 'Use the contact form to send a message.');
}

$projectRoot = dirname(__DIR__, 2);
$autoloadPath = $projectRoot . DIRECTORY_SEPARATOR . 'vendor' . DIRECTORY_SEPARATOR . 'autoload.php';
if (!is_file($autoloadPath)) {
    error_log('Contact form dependencies are missing. Run composer install.');
    respond(503, 'The contact form is not configured yet. Please try again later.');
}

require $autoloadPath;

$mail = null;
try {
    Dotenv\Dotenv::createImmutable($projectRoot)->safeLoad();
} catch (Throwable $exception) {
    error_log('Contact form environment file could not be parsed.');
    respond(503, 'SMTP settings could not be read. Remove spaces from the App Password or wrap its value in double quotes in .env.');
}

$readSetting = static function (string $name, string $default = ''): string {
    $value = $_ENV[$name] ?? $_SERVER[$name] ?? getenv($name);
    return $value === false || $value === null ? $default : (string) $value;
};

$smtpHost = trim($readSetting('SMTP_HOST'));
$smtpUsername = trim($readSetting('SMTP_USERNAME'));
$smtpPassword = $readSetting('SMTP_PASSWORD');
$smtpPort = filter_var($readSetting('SMTP_PORT', '587'), FILTER_VALIDATE_INT);
$smtpEncryption = strtolower(trim($readSetting('SMTP_ENCRYPTION', 'tls')));

if (
    $smtpHost === ''
    || $smtpUsername === ''
    || $smtpPassword === ''
    || $smtpPort === false
    || $smtpPort < 1
    || $smtpPort > 65535
    || !in_array($smtpEncryption, ['tls', 'ssl'], true)
) {
    error_log('Contact form SMTP settings are missing or invalid.');
    respond(503, 'The contact form is not configured yet. Please try again later.');
}

if (!empty($_POST['website'])) {
    respond(400, 'The message could not be accepted.');
}

$contentLength = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
if ($contentLength > 20 * 1024 * 1024) {
    respond(413, 'The request is too large. Reduce the attachment size and try again.');
}

$name = trim((string) ($_POST['name'] ?? ''));
$email = trim((string) ($_POST['email'] ?? ''));
$subject = trim((string) ($_POST['subject'] ?? ''));
$message = trim((string) ($_POST['message'] ?? ''));

if (
    $name === ''
    || mb_strlen($name, 'UTF-8') > 120
    || preg_match('/[\r\n]/', $name)
    || strlen($email) > 254
    || filter_var($email, FILTER_VALIDATE_EMAIL) === false
    || mb_strlen($subject, 'UTF-8') < 1
    || mb_strlen($subject, 'UTF-8') > 180
    || preg_match('/[\r\n]/', $subject)
    || mb_strlen($message, 'UTF-8') < 1
    || mb_strlen($message, 'UTF-8') > 10000
) {
    respond(422, 'Check your name, email, subject, and message, then try again.');
}

$clientAddress = (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown');
if (!(PHP_SAPI === 'cli-server' && in_array($clientAddress, ['127.0.0.1', '::1'], true))) {
    $rateLimitDirectory = rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR)
        . DIRECTORY_SEPARATOR . 'nadonza-portfolio-contact-limits';
    if (!is_dir($rateLimitDirectory) && !mkdir($rateLimitDirectory, 0700, true) && !is_dir($rateLimitDirectory)) {
        error_log('Could not create the contact form rate-limit directory.');
        respond(500, 'The message could not be sent right now. Please try again later.');
    }

    $rateLimitPath = $rateLimitDirectory . DIRECTORY_SEPARATOR . hash('sha256', $clientAddress) . '.txt';
    $rateLimitHandle = fopen($rateLimitPath, 'c+');
    if ($rateLimitHandle === false || !flock($rateLimitHandle, LOCK_EX)) {
        if (is_resource($rateLimitHandle)) {
            fclose($rateLimitHandle);
        }
        error_log('Could not access the contact form rate limit.');
        respond(500, 'The message could not be sent right now. Please try again later.');
    }

    $recentRequests = [];
    while (($timestamp = fgets($rateLimitHandle)) !== false) {
        $timestamp = (int) trim($timestamp);
        if ($timestamp > time() - 3600) {
            $recentRequests[] = $timestamp;
        }
    }

    if (count($recentRequests) >= 5) {
        $retryAfter = max(1, $recentRequests[0] + 3600 - time());
        flock($rateLimitHandle, LOCK_UN);
        fclose($rateLimitHandle);
        header('Retry-After: ' . $retryAfter);
        respond(429, 'The contact form allows up to 5 attempts per hour from this connection. This message was not sent.');
    }

    $recentRequests[] = time();
    rewind($rateLimitHandle);
    if (!ftruncate($rateLimitHandle, 0) || fwrite($rateLimitHandle, implode(PHP_EOL, $recentRequests) . PHP_EOL) === false) {
        flock($rateLimitHandle, LOCK_UN);
        fclose($rateLimitHandle);
        error_log('Could not update the contact form rate limit.');
        respond(500, 'The message could not be sent right now. Please try again later.');
    }
    flock($rateLimitHandle, LOCK_UN);
    fclose($rateLimitHandle);
}

$attachments = [];
$totalAttachmentSize = 0;
$maxFileCount = 5;
$maxFileSize = 8 * 1024 * 1024;
$maxTotalFileSize = 15 * 1024 * 1024;
$allowedFiles = [
    'jpg' => ['image/jpeg'],
    'jpeg' => ['image/jpeg'],
    'png' => ['image/png'],
    'gif' => ['image/gif'],
    'webp' => ['image/webp'],
    'pdf' => ['application/pdf'],
    'docx' => ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
];

if (isset($_FILES['attachments'])) {
    $uploadedFiles = $_FILES['attachments'];
    if (!is_array($uploadedFiles['name'] ?? null)) {
        respond(400, 'The attached files could not be read. Please choose them again.');
    }

    $fileCount = count($uploadedFiles['name']);
    if ($fileCount > $maxFileCount) {
        respond(422, 'Attach no more than 5 files.');
    }

    $fileInfo = null;
    for ($index = 0; $index < $fileCount; $index++) {
        $uploadError = $uploadedFiles['error'][$index] ?? UPLOAD_ERR_NO_FILE;
        if ($uploadError === UPLOAD_ERR_NO_FILE) {
            continue;
        }
        if ($uploadError !== UPLOAD_ERR_OK) {
            $status = in_array($uploadError, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) ? 413 : 422;
            respond($status, 'An attachment could not be uploaded. Check the file size and try again.');
        }

        $temporaryPath = (string) ($uploadedFiles['tmp_name'][$index] ?? '');
        $originalName = (string) ($uploadedFiles['name'][$index] ?? '');
        $fileSize = (int) ($uploadedFiles['size'][$index] ?? 0);
        $extension = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));

        if (
            !isset($allowedFiles[$extension])
            || $fileSize < 1
            || $fileSize > $maxFileSize
            || !is_uploaded_file($temporaryPath)
        ) {
            respond(422, 'Only image, PDF, and DOCX files up to 8 MB each are accepted.');
        }

        if (!class_exists(finfo::class)) {
            error_log('The PHP fileinfo extension is unavailable for contact form attachments.');
            respond(503, 'File attachments are unavailable because PHP fileinfo is not enabled. Remove attachments and try again.');
        }
        if ($fileInfo === null) {
            $fileInfo = new finfo(FILEINFO_MIME_TYPE);
        }

        $mimeType = $fileInfo->file($temporaryPath);
        if (!in_array($mimeType, $allowedFiles[$extension], true)) {
            respond(422, 'An attachment does not match its file type. Please choose another file.');
        }

        $totalAttachmentSize += $fileSize;
        if ($totalAttachmentSize > $maxTotalFileSize) {
            respond(422, 'Attachments must total 15 MB or less.');
        }

        $safeName = basename(str_replace('\\', '/', $originalName));
        $safeName = preg_replace('/[\x00-\x1F\x7F]/', '', $safeName) ?? '';
        $safeName = mb_substr($safeName, 0, 180, 'UTF-8');
        if ($safeName === '') {
            respond(422, 'An attachment has an invalid filename.');
        }

        $attachments[] = ['path' => $temporaryPath, 'name' => $safeName];
    }
}

$safeName = htmlspecialchars($name, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$safeEmail = htmlspecialchars($email, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$safeSubject = htmlspecialchars($subject, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$safeMessage = nl2br(htmlspecialchars($message, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'));
$attachmentList = '';
if ($attachments !== []) {
    $attachmentItems = array_map(
        static fn (array $attachment): string => '<li>' . htmlspecialchars($attachment['name'], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '</li>',
        $attachments
    );
    $attachmentList = '<h3 style="margin:24px 0 8px;font-size:16px;">Attachments</h3><ul>' . implode('', $attachmentItems) . '</ul>';
}

try {
    $mail = new PHPMailer(true);
    $mail->CharSet = PHPMailer::CHARSET_UTF8;
    $mail->isSMTP();
    $mail->Host = $smtpHost;
    $mail->SMTPAuth = true;
    $mail->Username = $smtpUsername;
    $mail->Password = $smtpPassword;
    $mail->Port = $smtpPort;
    $mail->SMTPSecure = $smtpEncryption === 'ssl'
        ? PHPMailer::ENCRYPTION_SMTPS
        : PHPMailer::ENCRYPTION_STARTTLS;
    $mail->setFrom($smtpUsername, 'Portfolio Contact Form');
    $mail->addAddress('lismerjohnnadonza@gmail.com');
    $mail->addReplyTo($email, $name);
    $mail->Subject = '[Portfolio Contact] ' . $subject;
    $mail->isHTML(true);
    $mail->Body = '<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;color:#212529;line-height:1.6">'
        . '<h2 style="padding-bottom:12px;border-bottom:1px solid #e5e7eb">New portfolio message</h2>'
        . '<table style="border-collapse:collapse;width:100%">'
        . '<tr><th align="left" style="padding:8px 12px 8px 0">Name</th><td style="padding:8px 0">' . $safeName . '</td></tr>'
        . '<tr><th align="left" style="padding:8px 12px 8px 0">Email</th><td style="padding:8px 0"><a href="mailto:' . $safeEmail . '">' . $safeEmail . '</a></td></tr>'
        . '<tr><th align="left" style="padding:8px 12px 8px 0">Subject</th><td style="padding:8px 0">' . $safeSubject . '</td></tr>'
        . '</table><h3 style="margin:24px 0 8px;font-size:16px">Message</h3>'
        . '<div style="padding:16px;background:#f4f6fb;border-radius:8px">' . $safeMessage . '</div>'
        . $attachmentList . '</div>';
    $mail->AltBody = "New portfolio message\n\n"
        . "Name: {$name}\nEmail: {$email}\nSubject: {$subject}\n\n"
        . "Message:\n{$message}\n";

    foreach ($attachments as $attachment) {
        $mail->addAttachment($attachment['path'], $attachment['name']);
        $mail->AltBody .= "\nAttachment: {$attachment['name']}";
    }
    $mail->send();
} catch (Throwable $exception) {
    $diagnostic = $mail instanceof PHPMailer && $mail->ErrorInfo !== ''
        ? $mail->ErrorInfo
        : get_class($exception);
    $diagnostic = str_replace($smtpPassword, '[redacted]', $diagnostic);
    $diagnostic = preg_replace('/[\r\n]+/', ' ', $diagnostic) ?? get_class($exception);
    error_log('Portfolio contact email failed: ' . $diagnostic);
    respond(502, 'Your message could not be delivered. Please try again later or email me directly.');
}

respond(200, 'Thanks for reaching out. Your message has been sent.');
