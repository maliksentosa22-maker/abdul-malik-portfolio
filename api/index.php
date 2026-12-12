<?php
declare(strict_types=1);

require __DIR__ . '/bootstrap.php';

try {
    $pdo = database();
    $action = $_GET['action'] ?? '';
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

    if ($action === 'portfolio' && $method === 'GET') {
        $statement = $pdo->query("SELECT content FROM portfolio_content WHERE id = 'main' LIMIT 1");
        $row = $statement->fetch();
        if (!$row) {
            throw new ApiException('Konten belum ada di database. Jalankan database/seed-content.php.', 404);
        }
        $content = json_decode($row['content'], true);
        if (json_last_error() !== JSON_ERROR_NONE || !is_array($content)) {
            throw new ApiException('Konten portofolio di database tidak valid.', 500);
        }
        json_response(['content' => validate_portfolio_content($content)]);
    }

    if ($action === 'comments' && $method === 'GET') {
        $statement = $pdo->query(
            "SELECT id, name, message, created_at
             FROM portfolio_comments
             WHERE status = 'approved'
             ORDER BY created_at DESC
             LIMIT 50"
        );
        json_response(['comments' => format_comment_dates($statement->fetchAll())]);
    }

    if ($action === 'comments' && $method === 'POST') {
        $body = request_body();
        $name = trim(is_string($body['name'] ?? null) ? $body['name'] : '');
        $message = trim(is_string($body['message'] ?? null) ? $body['message'] : '');
        $nameLength = preg_match_all('/./us', $name);
        $messageLength = preg_match_all('/./us', $message);
        if ($nameLength === false || $nameLength < 1 || $nameLength > 60) {
            throw new ApiException('Nama panggilan harus berisi 1–60 karakter.', 422);
        }
        if ($messageLength === false || $messageLength < 1 || $messageLength > 2000) {
            throw new ApiException('Komentar harus berisi 1–2000 karakter.', 422);
        }

        $statement = $pdo->prepare(
            "INSERT INTO portfolio_comments (name, message, status) VALUES (:name, :message, 'pending')"
        );
        $statement->execute(['name' => $name, 'message' => $message]);
        json_response(['message' => 'Komentar terkirim dan menunggu persetujuan admin.'], 201);
    }

    if ($action === 'login' && $method === 'POST') {
        $body = request_body();
        $email = strtolower(trim(is_string($body['email'] ?? null) ? $body['email'] : ''));
        $password = is_string($body['password'] ?? null) ? $body['password'] : '';
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
            throw new ApiException('Email atau password salah.', 401);
        }

        $statement = $pdo->prepare('SELECT id, email, password_hash FROM admin_users WHERE email = :email LIMIT 1');
        $statement->execute(['email' => $email]);
        $admin = $statement->fetch();
        if (!$admin || !password_verify($password, $admin['password_hash'])) {
            throw new ApiException('Email atau password salah.', 401);
        }

        start_admin_session();
        session_regenerate_id(true);
        $_SESSION['admin_id'] = (int)$admin['id'];
        $_SESSION['admin_email'] = $admin['email'];
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        json_response(['email' => $admin['email'], 'csrfToken' => $_SESSION['csrf_token']]);
    }

    if ($action === 'admin-session' && $method === 'GET') {
        require_admin();
        if (empty($_SESSION['csrf_token'])) {
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        }
        json_response([
            'email' => $_SESSION['admin_email'],
            'csrfToken' => $_SESSION['csrf_token'],
        ]);
    }

    if ($action === 'admin-logout' && $method === 'POST') {
        require_admin();
        require_csrf();
        $_SESSION = [];
        $cookie = session_get_cookie_params();
        setcookie(session_name(), '', [
            'expires' => time() - 42000,
            'path' => $cookie['path'],
            'secure' => $cookie['secure'],
            'httponly' => $cookie['httponly'],
            'samesite' => $cookie['samesite'] ?? 'Lax',
        ]);
        session_destroy();
        json_response(['message' => 'Anda sudah keluar.']);
    }

    if ($action === 'admin-portfolio' && $method === 'GET') {
        require_admin();
        $statement = $pdo->query("SELECT content FROM portfolio_content WHERE id = 'main' LIMIT 1");
        $row = $statement->fetch();
        if (!$row) {
            throw new ApiException('Konten belum ada di database. Jalankan database/seed-content.php.', 404);
        }
        $content = json_decode($row['content'], true);
        if (json_last_error() !== JSON_ERROR_NONE || !is_array($content)) {
            throw new ApiException('Konten portofolio di database tidak valid.', 500);
        }
        json_response(['content' => validate_portfolio_content($content)]);
    }

    if ($action === 'admin-portfolio' && $method === 'PUT') {
        require_admin();
        require_csrf();
        $body = request_body();
        $content = validate_portfolio_content($body['content'] ?? null);
        $encoded = json_encode($content, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
        $statement = $pdo->prepare(
            "INSERT INTO portfolio_content (id, content) VALUES ('main', :content)
             ON DUPLICATE KEY UPDATE content = :updated_content, updated_at = UTC_TIMESTAMP()"
        );
        $statement->execute(['content' => $encoded, 'updated_content' => $encoded]);
        json_response(['message' => 'Konten berhasil disimpan.']);
    }

    if ($action === 'admin-comments' && $method === 'GET') {
        require_admin();
        $statement = $pdo->query(
            'SELECT id, name, message, status, created_at
             FROM portfolio_comments
             ORDER BY created_at DESC
             LIMIT 200'
        );
        json_response(['comments' => format_comment_dates($statement->fetchAll())]);
    }

    if ($action === 'admin-comment' && $method === 'PATCH') {
        require_admin();
        require_csrf();
        $body = request_body();
        $id = comment_id($body['id'] ?? null);
        $status = $body['status'] ?? '';
        if (!in_array($status, ['pending', 'approved', 'rejected'], true)) {
            throw new ApiException('Status moderasi tidak valid.', 422);
        }
        $statement = $pdo->prepare('UPDATE portfolio_comments SET status = :status WHERE id = :id');
        $statement->execute(['status' => $status, 'id' => $id]);
        if ($statement->rowCount() === 0) {
            $exists = $pdo->prepare('SELECT id FROM portfolio_comments WHERE id = :id');
            $exists->execute(['id' => $id]);
            if (!$exists->fetch()) {
                throw new ApiException('Komentar tidak ditemukan.', 404);
            }
        }
        json_response(['message' => 'Status komentar berhasil diperbarui.']);
    }

    if ($action === 'admin-comment' && $method === 'DELETE') {
        require_admin();
        require_csrf();
        $body = request_body();
        $id = comment_id($body['id'] ?? null);
        $statement = $pdo->prepare('DELETE FROM portfolio_comments WHERE id = :id');
        $statement->execute(['id' => $id]);
        if ($statement->rowCount() === 0) {
            throw new ApiException('Komentar tidak ditemukan.', 404);
        }
        json_response(['message' => 'Komentar berhasil dihapus.']);
    }

    if (in_array($action, ['portfolio', 'comments', 'login', 'admin-session', 'admin-logout', 'admin-portfolio', 'admin-comments', 'admin-comment'], true)) {
        header('Allow: GET, POST, PUT, PATCH, DELETE');
        throw new ApiException('Metode permintaan tidak diizinkan.', 405);
    }
    throw new ApiException('Endpoint tidak ditemukan.', 404);
} catch (ApiException $error) {
    json_response(['error' => $error->getMessage()], $error->status);
} catch (Throwable $error) {
    error_log($error->getMessage());
    json_response(['error' => 'Terjadi kesalahan server. Periksa log PHP untuk detailnya.'], 500);
}
