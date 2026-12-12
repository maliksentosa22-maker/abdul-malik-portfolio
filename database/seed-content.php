<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require dirname(__DIR__) . '/api/bootstrap.php';

try {
    $seedPath = __DIR__ . '/initial-content.json';
    $seed = json_decode((string)file_get_contents($seedPath), true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        throw new RuntimeException('File database/initial-content.json tidak berisi JSON valid.');
    }
    $content = validate_portfolio_content($seed);
    $pdo = database();
    $exists = $pdo->query("SELECT id FROM portfolio_content WHERE id = 'main' LIMIT 1")->fetch();
    if ($exists) {
        throw new RuntimeException('Data portofolio sudah ada. Seed dibatalkan agar data yang sudah diedit tidak tertimpa.');
    }

    $encoded = json_encode($content, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    $statement = $pdo->prepare("INSERT INTO portfolio_content (id, content) VALUES ('main', :content)");
    $statement->execute(['content' => $encoded]);
    fwrite(STDOUT, "Konten awal berhasil dimasukkan ke database.\n");
} catch (Throwable $error) {
    fwrite(STDERR, $error->getMessage() . PHP_EOL);
    exit(1);
}
