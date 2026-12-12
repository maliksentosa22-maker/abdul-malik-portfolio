<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require dirname(__DIR__) . '/api/bootstrap.php';

$email = strtolower(trim($argv[1] ?? ''));
$password = getenv('PORTFOLIO_ADMIN_PASSWORD');
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fwrite(STDERR, "Gunakan format: create-admin.php email-admin\n");
    exit(1);
}
if (!is_string($password) || strlen($password) < 12) {
    fwrite(STDERR, "Set PORTFOLIO_ADMIN_PASSWORD ke password minimal 12 karakter sebelum menjalankan skrip.\n");
    exit(1);
}

try {
    $pdo = database();
    $exists = $pdo->prepare('SELECT id FROM admin_users WHERE email = :email LIMIT 1');
    $exists->execute(['email' => $email]);
    if ($exists->fetch()) {
        throw new RuntimeException('Akun admin dengan email tersebut sudah ada.');
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    if ($hash === false) {
        throw new RuntimeException('Password gagal di-hash.');
    }
    $statement = $pdo->prepare('INSERT INTO admin_users (email, password_hash) VALUES (:email, :password_hash)');
    $statement->execute(['email' => $email, 'password_hash' => $hash]);
    fwrite(STDOUT, "Akun admin berhasil dibuat.\n");
} catch (Throwable $error) {
    fwrite(STDERR, $error->getMessage() . PHP_EOL);
    exit(1);
} finally {
    putenv('PORTFOLIO_ADMIN_PASSWORD');
}
