<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed.']);
    exit;
}

$raw = file_get_contents('php://input');
$body = json_decode($raw ?: '', true);

if (!is_array($body)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Invalid JSON request payload.']);
    exit;
}

function clean_str($value, int $maxLen = 500): string {
    if (!is_string($value)) {
        return '';
    }
    return mb_substr(trim($value), 0, $maxLen);
}

function sanitize_header(string $value): string {
    return trim(preg_replace('/[\r\n]+/', ' ', $value) ?? '');
}

function smtp_read_response($socket): array {
    $lines = [];
    $code = 0;
    while (($line = fgets($socket, 1024)) !== false) {
        $lines[] = rtrim($line, "\r\n");
        if (preg_match('/^(\d{3})([ -])/', $line, $m)) {
            $code = (int) $m[1];
            if ($m[2] === ' ') {
                break;
            }
        } else {
            break;
        }
    }
    return [$code, implode(' | ', $lines)];
}

function smtp_command($socket, string $command, array $expectedCodes): array {
    fwrite($socket, $command . "\r\n");
    [$code, $resp] = smtp_read_response($socket);
    if (!in_array($code, $expectedCodes, true)) {
        return [false, "SMTP error ({$code}): {$resp}"];
    }
    return [true, $resp];
}

function encode_mime_header(string $value): string {
    $clean = sanitize_header($value);
    if ($clean === '') {
        return '';
    }
    return '=?UTF-8?B?' . base64_encode($clean) . '?=';
}

function send_via_smtp(array $cfg, string $to, string $replyTo, string $senderName, string $subject, string $textBody): array {
    $host = (string) ($cfg['host'] ?? 'smtp.hostinger.com');
    $port = (int) ($cfg['port'] ?? 465);
    $encryption = strtolower((string) ($cfg['encryption'] ?? ($port === 587 ? 'tls' : 'ssl')));
    $username = (string) ($cfg['username'] ?? '');
    $password = (string) ($cfg['password'] ?? '');
    $fromEmail = (string) ($cfg['from_email'] ?? $username);
    $displayName = sanitize_header($senderName) ?: sanitize_header((string) ($cfg['from_name'] ?? 'Think360 Media Website'));

    if ($host === '' || $username === '' || $password === '' || $fromEmail === '') {
        return [false, 'Incomplete SMTP configuration in smtp-config.php.'];
    }

    $remote = ($encryption === 'ssl' ? 'ssl://' : 'tcp://') . $host . ':' . $port;
    $context = stream_context_create([
        'ssl' => [
            'verify_peer' => true,
            'verify_peer_name' => true,
            'allow_self_signed' => false,
        ],
    ]);

    $errno = 0;
    $errstr = '';
    $socket = @stream_socket_client($remote, $errno, $errstr, 15, STREAM_CLIENT_CONNECT, $context);
    if (!$socket) {
        return [false, "SMTP connect failed ({$errno}): {$errstr}"];
    }
    stream_set_timeout($socket, 15);

    try {
        [$code, $greeting] = smtp_read_response($socket);
        if ($code !== 220) {
            return [false, "SMTP greeting failed ({$code}): {$greeting}"];
        }

        $ehloHost = sanitize_header($_SERVER['SERVER_NAME'] ?? 'think360media.in') ?: 'think360media.in';

        [$ok, $msg] = smtp_command($socket, "EHLO {$ehloHost}", [250]);
        if (!$ok) {
            return [false, $msg];
        }

        if ($encryption === 'tls') {
            [$ok, $msg] = smtp_command($socket, 'STARTTLS', [220]);
            if (!$ok) {
                return [false, $msg];
            }
            $cryptoOk = @stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT);
            if (!$cryptoOk) {
                return [false, 'SMTP STARTTLS handshake failed.'];
            }
            [$ok, $msg] = smtp_command($socket, "EHLO {$ehloHost}", [250]);
            if (!$ok) {
                return [false, $msg];
            }
        }

        [$ok, $msg] = smtp_command($socket, 'AUTH LOGIN', [334]);
        if (!$ok) {
            return [false, $msg];
        }
        [$ok, $msg] = smtp_command($socket, base64_encode($username), [334]);
        if (!$ok) {
            return [false, $msg];
        }
        [$ok, $msg] = smtp_command($socket, base64_encode($password), [235]);
        if (!$ok) {
            return [false, 'SMTP authentication failed (check email/password in smtp-config.php).'];
        }

        [$ok, $msg] = smtp_command($socket, "MAIL FROM:<{$fromEmail}>", [250]);
        if (!$ok) {
            return [false, $msg];
        }
        [$ok, $msg] = smtp_command($socket, "RCPT TO:<{$to}>", [250, 251]);
        if (!$ok) {
            return [false, $msg];
        }
        [$ok, $msg] = smtp_command($socket, 'DATA', [354]);
        if (!$ok) {
            return [false, $msg];
        }

        $encodedFromName = encode_mime_header($displayName);
        $encodedSubject = encode_mime_header($subject);
        $messageId = '<' . bin2hex(random_bytes(10)) . '@' . $ehloHost . '>';
        $dateHeader = gmdate('D, d M Y H:i:s') . ' +0000';

        $headers = [
            "Date: {$dateHeader}",
            "Message-ID: {$messageId}",
            "From: {$encodedFromName} <{$fromEmail}>",
            "To: <{$to}>",
            "Reply-To: {$encodedFromName} <" . sanitize_header($replyTo) . '>',
            "Subject: {$encodedSubject}",
            'MIME-Version: 1.0',
            'Content-Type: text/plain; charset=UTF-8',
            'Content-Transfer-Encoding: 8bit',
        ];

        $normalizedBody = str_replace(["\r\n", "\r"], "\n", $textBody);
        $crlfBody = str_replace("\n", "\r\n", $normalizedBody);
        // RFC 5321 dot-stuffing
        $stuffedBody = preg_replace('/^\./m', '..', $crlfBody) ?? $crlfBody;

        $payload = implode("\r\n", $headers) . "\r\n\r\n" . $stuffedBody . "\r\n.";
        [$ok, $msg] = smtp_command($socket, $payload, [250]);
        if (!$ok) {
            return [false, $msg];
        }

        smtp_command($socket, 'QUIT', [221]);
        return [true, 'sent'];
    } finally {
        fclose($socket);
    }
}

// Validate incoming lead fields
$fallbackName = trim(clean_str($body['firstName'] ?? '', 80) . ' ' . clean_str($body['lastName'] ?? '', 80));
$name = clean_str($body['name'] ?? '', 120);
if ($name === '') {
    $name = $fallbackName;
}
$phone = clean_str($body['phone'] ?? '', 40);
$email = clean_str($body['email'] ?? '', 160);
$description = clean_str($body['description'] ?? '', 2500);
if ($description === '') {
    $description = clean_str($body['message'] ?? '', 2500);
}

$phoneDigits = preg_replace('/\D+/', '', $phone) ?? '';
$fieldErrors = [];

if (mb_strlen($name) < 2) {
    $fieldErrors['name'] = 'Please enter your name.';
}
if (strlen($phoneDigits) < 7) {
    $fieldErrors['phone'] = 'Please enter a valid phone number.';
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $fieldErrors['email'] = 'Please enter a valid email address.';
}
if (mb_strlen($description) < 10) {
    $fieldErrors['description'] = 'Please add a short description (at least 10 characters).';
}

if (!empty($fieldErrors)) {
    http_response_code(400);
    echo json_encode([
        'ok' => false,
        'error' => 'Please check the highlighted fields below.',
        'fieldErrors' => $fieldErrors,
    ]);
    exit;
}

$stamp = strtoupper(substr(base_convert((string) time(), 10, 36), -4));
$rand = strtoupper(substr(bin2hex(random_bytes(3)), 0, 4));
$referenceId = "T360-{$stamp}-{$rand}";

// Load private SMTP credentials stored OUTSIDE public_html (never committed to GitHub)
$configPaths = [
    dirname(__DIR__, 2) . '/smtp-config.php', // /domains/think360media.in/smtp-config.php
    dirname(__DIR__, 3) . '/smtp-config.php', // /home/<user>/smtp-config.php
];

$smtpConfig = null;
foreach ($configPaths as $candidate) {
    if (is_file($candidate) && is_readable($candidate)) {
        $loaded = require $candidate;
        if (is_array($loaded)) {
            $smtpConfig = $loaded;
            break;
        }
    }
}

$subject = "[{$referenceId}] New inquiry from " . sanitize_header($name);
$messageBody = implode("\r\n", [
    "Reference: {$referenceId}",
    "Name: {$name}",
    "Phone: {$phone}",
    "Email: {$email}",
    '',
    'Description:',
    $description,
]);

if ($smtpConfig !== null) {
    $recipientEmail = sanitize_header((string) ($smtpConfig['to_email'] ?? $smtpConfig['username'] ?? ''));
    [$sent, $detail] = send_via_smtp($smtpConfig, $recipientEmail, $email, $name, $subject, $messageBody);
    if (!$sent) {
        error_log("[Think360 Contact SMTP Error] {$referenceId}: {$detail}");
        http_response_code(500);
        echo json_encode([
            'ok' => false,
            'error' => 'Unable to send your message right now. Please call +91 7045405070 or try again shortly.',
        ]);
        exit;
    }

    http_response_code(200);
    echo json_encode([
        'ok' => true,
        'referenceId' => $referenceId,
        'deliveredVia' => 'hostinger-smtp',
    ]);
    exit;
}

// Fallback if smtp-config.php has not been created on Hostinger yet
$fallbackRecipient = 'admin@think360media.in';
$fallbackFrom = 'admin@think360media.in';
$encodedSender = encode_mime_header($name) ?: 'Think360 Media Website';
$headers = implode("\r\n", [
    "From: {$encodedSender} <{$fallbackFrom}>",
    "Reply-To: {$encodedSender} <" . sanitize_header($email) . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
]);
$mailSent = @mail($fallbackRecipient, $subject, $messageBody, $headers);

http_response_code(200);
echo json_encode([
    'ok' => true,
    'referenceId' => $referenceId,
    'deliveredVia' => $mailSent ? 'php-mail-fallback' : 'server-accepted',
]);
