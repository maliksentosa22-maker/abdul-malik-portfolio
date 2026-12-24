<?php
declare(strict_types=1);

final class ApiException extends RuntimeException
{
    public int $status;

    public function __construct(string $message, int $status)
    {
        parent::__construct($message);
        $this->status = $status;
    }
}

function json_response(array $payload, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: same-origin');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function application_config(): array
{
    static $config = null;
    if (is_array($config)) {
        return $config;
    }

    $configPath = dirname(__DIR__) . '/config.local.php';
    if (!is_file($configPath)) {
        throw new ApiException(
            'Backend belum dikonfigurasi. Salin config.example.php menjadi config.local.php.',
            503
        );
    }

    $loadedConfig = require $configPath;
    if (!is_array($loadedConfig)) {
        throw new ApiException('Format config.local.php tidak valid.', 503);
    }
    $config = $loadedConfig;
    return $config;
}

function database(): PDO
{
    static $connection = null;
    if ($connection instanceof PDO) {
        return $connection;
    }

    $config = application_config();
    $settings = is_array($config) ? ($config['database'] ?? null) : null;
    if (!is_array($settings) || empty($settings['host']) || empty($settings['name']) ||
        empty($settings['username'])) {
        throw new ApiException('Konfigurasi MySQL di config.local.php belum lengkap.', 503);
    }

    $charset = $settings['charset'] ?? 'utf8mb4';
    $dsn = sprintf(
        'mysql:host=%s;port=%d;dbname=%s;charset=%s',
        $settings['host'],
        (int)($settings['port'] ?? 3306),
        $settings['name'],
        $charset
    );

    try {
        $connection = new PDO($dsn, $settings['username'], $settings['password'] ?? '', [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        $connection->exec("SET time_zone = '+00:00'");
    } catch (PDOException $error) {
        error_log($error->getMessage());
        throw new ApiException('Database MySQL tidak dapat diakses. Periksa konfigurasi dan layanan MySQL.', 503);
    }

    return $connection;
}

function start_admin_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    ini_set('session.use_strict_mode', '1');
    $https = !empty($_SERVER['HTTPS']) && strtolower((string)$_SERVER['HTTPS']) !== 'off';
    session_name('abdul_malik_admin');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => $https,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function start_public_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    ini_set('session.use_strict_mode', '1');
    $https = !empty($_SERVER['HTTPS']) && strtolower((string)$_SERVER['HTTPS']) !== 'off';
    session_name('abdul_malik_public');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => $https,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function require_admin(): void
{
    start_admin_session();
    if (empty($_SESSION['admin_id'])) {
        throw new ApiException('Silakan masuk ke panel admin terlebih dahulu.', 401);
    }
    $lastActivity = (int)($_SESSION['admin_last_activity'] ?? 0);
    if ($lastActivity < 1 || time() - $lastActivity > 1800) {
        $_SESSION = [];
        session_destroy();
        throw new ApiException('Sesi admin berakhir karena tidak aktif. Silakan masuk kembali.', 401);
    }
    $_SESSION['admin_last_activity'] = time();
}

function require_public_csrf(): void
{
    start_public_session();
    $expected = $_SESSION['public_csrf_token'] ?? '';
    $provided = $_SERVER['HTTP_X_PUBLIC_CSRF_TOKEN'] ?? '';
    if (!is_string($expected) || $expected === '' || !is_string($provided) ||
        !hash_equals($expected, $provided)) {
        throw new ApiException('Sesi pengiriman tidak valid. Muat ulang halaman lalu coba lagi.', 403);
    }
}

function require_csrf(): void
{
    $expected = $_SESSION['csrf_token'] ?? '';
    $provided = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (!is_string($expected) || $expected === '' || !is_string($provided) ||
        !hash_equals($expected, $provided)) {
        throw new ApiException('Sesi keamanan tidak valid. Muat ulang halaman admin dan coba lagi.', 403);
    }
}

function require_method(string $expected): void
{
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    if ($method !== $expected) {
        header('Allow: ' . $expected);
        throw new ApiException('Metode permintaan tidak diizinkan.', 405);
    }
}

function request_body(): array
{
    $raw = file_get_contents('php://input');
    $body = json_decode($raw === false ? '' : $raw, true);
    if (!is_array($body)) {
        throw new ApiException('Isi permintaan harus berupa JSON yang valid.', 400);
    }
    return $body;
}

function validate_portfolio_content($content): array
{
    if (!is_array($content) || !isset($content['profile']) ||
        !is_array($content['profile']) || !is_string($content['profile']['name'] ?? null)) {
        throw new ApiException('Data portofolio tidak memiliki profil yang valid.', 422);
    }

    $requiredArrays = [
        $content['navigation'] ?? null,
        $content['education']['items'] ?? null,
        $content['skills']['items'] ?? null,
        $content['projects']['items'] ?? null,
        $content['businesses']['items'] ?? null,
        $content['organization']['photos'] ?? null,
        $content['interests'] ?? null,
        $content['gallery'] ?? null,
        $content['contacts'] ?? null,
        $content['footer']['links'] ?? null,
    ];
    foreach ($requiredArrays as $value) {
        if (!is_array($value)) {
            throw new ApiException('Struktur data portofolio tidak lengkap.', 422);
        }
    }
    return $content;
}

function comment_id($value): int
{
    $id = filter_var($value, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($id === false) {
        throw new ApiException('ID komentar tidak valid.', 422);
    }
    return $id;
}

function format_comment_dates(array $comments): array
{
    foreach ($comments as &$comment) {
        $timestamp = strtotime($comment['created_at'] . ' UTC');
        if ($timestamp !== false) {
            $comment['created_at'] = gmdate(DATE_ATOM, $timestamp);
        }
        if (!empty($comment['reply_created_at'])) {
            $replyTimestamp = strtotime($comment['reply_created_at'] . ' UTC');
            if ($replyTimestamp !== false) {
                $comment['reply_created_at'] = gmdate(DATE_ATOM, $replyTimestamp);
            }
        }
    }
    unset($comment);
    return $comments;
}
