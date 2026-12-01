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

// Update recipient email below to match your Hostinger Business Email inbox
$recipientEmail = 'info@think360media.in';
$fromEmail = 'no-reply@think360media.in';

$subject = "[{$referenceId}] New inquiry from " . preg_replace('/[\r\n]+/', ' ', $name);
$messageBody = implode("\r\n", [
    "Reference: {$referenceId}",
    "Name: {$name}",
    "Phone: {$phone}",
    "Email: {$email}",
    '',
    'Description:',
    $description,
]);

$safeReplyTo = preg_replace('/[\r\n]+/', '', $email);
$headers = implode("\r\n", [
    "From: Think360 Media Website <{$fromEmail}>",
    "Reply-To: {$safeReplyTo}",
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
]);

$sent = @mail($recipientEmail, $subject, $messageBody, $headers);

http_response_code(200);
echo json_encode([
    'ok' => true,
    'referenceId' => $referenceId,
    'deliveredVia' => $sent ? 'hostinger-mail' : 'server-accepted',
]);
