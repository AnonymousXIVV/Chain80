<?php
declare(strict_types=1);

use CIQ\Db;
use CIQ\Middleware\AuthGuard;

AuthGuard::requireAdmin();

$userId = trim((string)($_GET['user_id'] ?? ''));
if ($userId === '') {
    ciq_error('bad_request', 'user_id is required', 400);
}

$body        = ciq_json_body();
$newPassword = trim((string)($body['new_password'] ?? ''));

if ($newPassword === '') {
    ciq_error('bad_request', 'new_password is required', 400);
}

$pdo  = Db::pdo();
$stmt = $pdo->prepare('SELECT id FROM users WHERE id = :id AND deleted_at IS NULL LIMIT 1');
$stmt->execute([':id' => $userId]);
if (!$stmt->fetch()) {
    ciq_error('not_found', 'user not found', 404);
}

$pdo->prepare(
    'UPDATE users SET client_password = :pwd, updated_at = :now WHERE id = :id'
)->execute([
    ':pwd' => $newPassword,
    ':now' => gmdate('Y-m-d\TH:i:s\Z'),
    ':id'  => $userId,
]);

ciq_json(['ok' => true]);
