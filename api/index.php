<?php
declare(strict_types=1);

require __DIR__ . '/bootstrap.php';
require_once __DIR__ . '/email-notifier.php';

try {
    $action = $_GET['action'] ?? '';
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    $protectedActions = [
        'admin-session', 'admin-logout', 'admin-portfolio', 'admin-comments',
        'admin-comment', 'admin-reply', 'admin-notification', 'admin-image-upload',
        'admin-account',
    ];
    if (in_array($action, $protectedActions, true)) {
        require_admin();
    }
    $pdo = database();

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
        start_public_session();
        if (empty($_SESSION['public_csrf_token'])) {
            $_SESSION['public_csrf_token'] = bin2hex(random_bytes(32));
        }
        $statement = $pdo->query(
            "SELECT c.id, c.name, c.message, c.created_at,
                    r.reply_message, r.created_at AS reply_created_at
             FROM portfolio_comments c
             LEFT JOIN portfolio_comment_replies r ON r.comment_id = c.id
             WHERE c.status = 'approved'
             ORDER BY c.created_at DESC
             LIMIT 50"
        );
        $count = (int)$pdo->query(
            "SELECT COUNT(*) FROM portfolio_comments WHERE status = 'approved'"
        )->fetchColumn();
        json_response([
            'comments' => format_comment_dates($statement->fetchAll()),
            'count' => $count,
            'csrfToken' => $_SESSION['public_csrf_token'],
        ]);
    }

    if ($action === 'comments' && $method === 'POST') {
        require_public_csrf();
        $body = request_body();
        if (trim(is_string($body['website'] ?? null) ? $body['website'] : '') !== '') {
            json_response(['message' => 'Komentar terkirim dan menunggu persetujuan admin.'], 202);
        }

        $name = trim(strip_tags(is_string($body['name'] ?? null) ? $body['name'] : ''));
        $name = preg_replace('/[\x00-\x1F\x7F]/u', ' ', $name) ?? $name;
        $message = trim(strip_tags(is_string($body['message'] ?? null) ? $body['message'] : ''));
        $message = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $message) ?? $message;
        $email = strtolower(trim(is_string($body['email'] ?? null) ? $body['email'] : ''));
        $nameLength = preg_match_all('/./us', $name);
        $messageLength = preg_match_all('/./us', $message);
        if ($nameLength === false || $nameLength < 1 || $nameLength > 60) {
            throw new ApiException('Nama panggilan harus berisi 1–60 karakter.', 422);
        }
        if ($messageLength === false || $messageLength < 1 || $messageLength > 2000) {
            throw new ApiException('Komentar harus berisi 1–2000 karakter.', 422);
        }
        if ($email !== '' && (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 254)) {
            throw new ApiException('Alamat email tidak valid.', 422);
        }

        $ipAddress = (string)($_SERVER['REMOTE_ADDR'] ?? '');
        if ($ipAddress === '') {
            throw new ApiException('Alamat jaringan tidak tersedia untuk pemeriksaan keamanan.', 503);
        }
        $rateLimit = $pdo->prepare(
            "INSERT INTO portfolio_comment_rate_limits (ip_hash, window_started_at, request_count)
             VALUES (:ip_hash, UTC_TIMESTAMP(), 1)
             ON DUPLICATE KEY UPDATE
               request_count = IF(
                 window_started_at <= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 10 MINUTE),
                 1,
                 request_count + 1
               ),
               window_started_at = IF(
                 window_started_at <= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 10 MINUTE),
                 UTC_TIMESTAMP(),
                 window_started_at
               )"
        );
        $rateLimit->execute(['ip_hash' => hash('sha256', $ipAddress)]);
        $attempts = $pdo->prepare('SELECT request_count FROM portfolio_comment_rate_limits WHERE ip_hash = :ip_hash');
        $attempts->execute(['ip_hash' => hash('sha256', $ipAddress)]);
        if ((int)$attempts->fetchColumn() > 5) {
            throw new ApiException('Terlalu banyak komentar. Silakan coba lagi beberapa menit lagi.', 429);
        }

        $pdo->beginTransaction();
        try {
            $statement = $pdo->prepare(
                "INSERT INTO portfolio_comments (name, email, message, status)
                 VALUES (:name, :email, :message, 'pending')"
            );
            $statement->execute([
                'name' => $name,
                'email' => $email === '' ? null : $email,
                'message' => $message,
            ]);
            $commentId = (int)$pdo->lastInsertId();
            $notification = $pdo->prepare(
                "INSERT INTO portfolio_comment_notifications (type, comment_id)
                 VALUES ('new_comment', :comment_id)"
            );
            $notification->execute(['comment_id' => $commentId]);
            $pdo->commit();
        } catch (Throwable $error) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $error;
        }
        $config = application_config();
        $emailNotification = send_comment_notification_email(
            is_array($config['mail'] ?? null) ? $config['mail'] : [],
            ['id' => $commentId, 'name' => $name, 'email' => $email, 'message' => $message]
        );
        json_response([
            'message' => 'Komentar terkirim dan menunggu persetujuan admin.',
            'emailNotification' => $emailNotification,
        ], 201);
    }

    if ($action === 'login' && $method === 'POST') {
        $body = request_body();
        $email = strtolower(trim(is_string($body['email'] ?? null) ? $body['email'] : ''));
        $password = is_string($body['password'] ?? null) ? $body['password'] : '';
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
            throw new ApiException('Email atau password salah.', 401);
        }

        $ipAddress = (string)($_SERVER['REMOTE_ADDR'] ?? '');
        if ($ipAddress === '') {
            throw new ApiException('Alamat jaringan tidak tersedia untuk pemeriksaan keamanan.', 503);
        }
        $identityHash = hash('sha256', $email);
        $ipHash = hash('sha256', $ipAddress);
        $attemptCheck = $pdo->prepare(
            'SELECT lock_until FROM portfolio_admin_login_attempts
             WHERE identity_hash = :identity_hash AND ip_hash = :ip_hash LIMIT 1'
        );
        $attemptCheck->execute(['identity_hash' => $identityHash, 'ip_hash' => $ipHash]);
        $lockUntil = $attemptCheck->fetchColumn();
        if ($lockUntil && strtotime($lockUntil . ' UTC') > time()) {
            throw new ApiException('Terlalu banyak percobaan masuk. Coba lagi setelah 15 menit.', 429);
        }

        $statement = $pdo->prepare('SELECT id, email, password_hash FROM admin_users WHERE email = :email LIMIT 1');
        $statement->execute(['email' => $email]);
        $admin = $statement->fetch();
        if (!$admin || !password_verify($password, $admin['password_hash'])) {
            $recordAttempt = $pdo->prepare(
                'INSERT INTO portfolio_admin_login_attempts
                   (identity_hash, ip_hash, window_started_at, attempts, lock_until)
                 VALUES (:identity_hash, :ip_hash, UTC_TIMESTAMP(), 1, NULL)
                 ON DUPLICATE KEY UPDATE
                   attempts = IF(
                     window_started_at <= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 15 MINUTE),
                     1,
                     attempts + 1
                   ),
                   lock_until = IF(
                     window_started_at <= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 15 MINUTE),
                     NULL,
                     IF(attempts >= 5, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 15 MINUTE), lock_until)
                   )'
            );
            $recordAttempt->execute(['identity_hash' => $identityHash, 'ip_hash' => $ipHash]);
            $attemptCheck->execute(['identity_hash' => $identityHash, 'ip_hash' => $ipHash]);
            $lockUntil = $attemptCheck->fetchColumn();
            if ($lockUntil && strtotime($lockUntil . ' UTC') > time()) {
                throw new ApiException('Terlalu banyak percobaan masuk. Coba lagi setelah 15 menit.', 429);
            }
            throw new ApiException('Email atau password salah.', 401);
        }

        $clearAttempts = $pdo->prepare(
            'DELETE FROM portfolio_admin_login_attempts
             WHERE identity_hash = :identity_hash AND ip_hash = :ip_hash'
        );
        $clearAttempts->execute(['identity_hash' => $identityHash, 'ip_hash' => $ipHash]);
        start_admin_session();
        session_regenerate_id(true);
        $_SESSION['admin_id'] = (int)$admin['id'];
        $_SESSION['admin_email'] = $admin['email'];
        $_SESSION['admin_last_activity'] = time();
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

    if ($action === 'admin-account' && $method === 'PUT') {
        require_admin();
        require_csrf();
        $body = request_body();
        $email = strtolower(trim(is_string($body['email'] ?? null) ? $body['email'] : ''));
        $currentPassword = is_string($body['currentPassword'] ?? null) ? $body['currentPassword'] : '';
        $newPassword = is_string($body['newPassword'] ?? null) ? $body['newPassword'] : '';
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 254) {
            throw new ApiException('Alamat email tidak valid.', 422);
        }
        if ($currentPassword === '') {
            throw new ApiException('Masukkan password saat ini untuk mengubah akun.', 422);
        }
        if ($newPassword !== '' && (strlen($newPassword) < 12 || strlen($newPassword) > 72)) {
            throw new ApiException('Password baru harus berisi 12–72 karakter.', 422);
        }

        $statement = $pdo->prepare(
            'SELECT id, email, password_hash FROM admin_users WHERE id = :id LIMIT 1'
        );
        $statement->execute(['id' => (int)$_SESSION['admin_id']]);
        $admin = $statement->fetch();
        if (!$admin || !password_verify($currentPassword, $admin['password_hash'])) {
            throw new ApiException('Password saat ini tidak sesuai.', 403);
        }
        if ($email === $admin['email'] && $newPassword === '') {
            throw new ApiException('Tidak ada perubahan akun yang perlu disimpan.', 422);
        }

        $emailCheck = $pdo->prepare(
            'SELECT id FROM admin_users WHERE email = :email AND id <> :id LIMIT 1'
        );
        $emailCheck->execute(['email' => $email, 'id' => (int)$admin['id']]);
        if ($emailCheck->fetchColumn() !== false) {
            throw new ApiException('Email tersebut sudah digunakan akun admin lain.', 409);
        }

        $passwordHash = $admin['password_hash'];
        if ($newPassword !== '') {
            $passwordHash = password_hash($newPassword, PASSWORD_DEFAULT);
            if ($passwordHash === false) {
                throw new ApiException('Password baru gagal diproses.', 500);
            }
        }
        $update = $pdo->prepare(
            'UPDATE admin_users SET email = :email, password_hash = :password_hash WHERE id = :id'
        );
        $update->execute([
            'email' => $email,
            'password_hash' => $passwordHash,
            'id' => (int)$admin['id'],
        ]);

        if (!session_regenerate_id(true)) {
            throw new ApiException('Perubahan akun tersimpan, tetapi sesi gagal diperbarui. Silakan masuk kembali.', 500);
        }
        $_SESSION['admin_email'] = $email;
        $_SESSION['admin_last_activity'] = time();
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        json_response(['email' => $email, 'csrfToken' => $_SESSION['csrf_token']]);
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
            'SELECT c.id, c.name, c.message, c.status, c.created_at,
                    r.reply_message, r.created_at AS reply_created_at
             FROM portfolio_comments c
             LEFT JOIN portfolio_comment_replies r ON r.comment_id = c.id
             ORDER BY c.created_at DESC
             LIMIT 200'
        );
        $notifications = $pdo->query(
            "SELECT n.id, n.comment_id, n.is_read, n.created_at, c.name, c.message
             FROM portfolio_comment_notifications n
             INNER JOIN portfolio_comments c ON c.id = n.comment_id
             ORDER BY n.created_at DESC
             LIMIT 12"
        )->fetchAll();
        $unreadCount = (int)$pdo->query(
            'SELECT COUNT(*) FROM portfolio_comment_notifications WHERE is_read = 0'
        )->fetchColumn();
        json_response([
            'comments' => format_comment_dates($statement->fetchAll()),
            'notifications' => format_comment_dates($notifications),
            'unreadCount' => $unreadCount,
        ]);
    }

    if ($action === 'admin-comment' && $method === 'PATCH') {
        require_admin();
        require_csrf();
        $body = request_body();
        $id = comment_id($body['id'] ?? null);
        $status = $body['status'] ?? '';
        if (!in_array($status, ['pending', 'approved', 'rejected', 'spam'], true)) {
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
        $markRead = $pdo->prepare(
            'UPDATE portfolio_comment_notifications SET is_read = 1 WHERE comment_id = :comment_id'
        );
        $markRead->execute(['comment_id' => $id]);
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

    if ($action === 'admin-reply' && $method === 'POST') {
        require_admin();
        require_csrf();
        $body = request_body();
        $id = comment_id($body['id'] ?? null);
        $message = trim(strip_tags(is_string($body['message'] ?? null) ? $body['message'] : ''));
        $length = preg_match_all('/./us', $message);
        if ($length === false || $length < 1 || $length > 2000) {
            throw new ApiException('Balasan harus berisi 1–2000 karakter.', 422);
        }
        $approved = $pdo->prepare(
            "SELECT id FROM portfolio_comments WHERE id = :id AND status = 'approved' LIMIT 1"
        );
        $approved->execute(['id' => $id]);
        if (!$approved->fetch()) {
            throw new ApiException('Balasan hanya dapat diberikan pada komentar yang disetujui.', 409);
        }
        $reply = $pdo->prepare(
            'INSERT INTO portfolio_comment_replies (comment_id, admin_id, reply_message)
             VALUES (:comment_id, :admin_id, :reply_message)
             ON DUPLICATE KEY UPDATE
               admin_id = VALUES(admin_id),
               reply_message = VALUES(reply_message),
               updated_at = UTC_TIMESTAMP()'
        );
        $reply->execute([
            'comment_id' => $id,
            'admin_id' => (int)$_SESSION['admin_id'],
            'reply_message' => $message,
        ]);
        json_response(['message' => 'Balasan berhasil disimpan.']);
    }

    if ($action === 'admin-reply' && $method === 'DELETE') {
        require_admin();
        require_csrf();
        $body = request_body();
        $id = comment_id($body['id'] ?? null);
        $reply = $pdo->prepare('DELETE FROM portfolio_comment_replies WHERE comment_id = :comment_id');
        $reply->execute(['comment_id' => $id]);
        if ($reply->rowCount() === 0) {
            throw new ApiException('Balasan tidak ditemukan.', 404);
        }
        json_response(['message' => 'Balasan berhasil dihapus.']);
    }

    if ($action === 'admin-notification' && $method === 'PATCH') {
        require_admin();
        require_csrf();
        $body = request_body();
        if (($body['all'] ?? false) === true) {
            $pdo->exec('UPDATE portfolio_comment_notifications SET is_read = 1 WHERE is_read = 0');
        } else {
            $id = comment_id($body['id'] ?? null);
            $notification = $pdo->prepare(
                'UPDATE portfolio_comment_notifications SET is_read = 1 WHERE id = :id'
            );
            $notification->execute(['id' => $id]);
        }
        json_response(['message' => 'Notifikasi diperbarui.']);
    }

    if ($action === 'admin-image-upload' && $method === 'POST') {
        require_admin();
        require_csrf();
        $file = $_FILES['image'] ?? null;
        if (!is_array($file) || !isset($file['error'], $file['tmp_name'], $file['size']) ||
            (int)$file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file((string)$file['tmp_name'])) {
            throw new ApiException('Pilih file gambar yang valid untuk diunggah.', 422);
        }
        if ((int)$file['size'] < 1 || (int)$file['size'] > 5 * 1024 * 1024) {
            throw new ApiException('Ukuran gambar maksimal 5 MB.', 422);
        }

        $imageTypes = [
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp',
            'image/gif' => 'gif',
        ];
        $fileInfo = new finfo(FILEINFO_MIME_TYPE);
        $mimeType = $fileInfo->file((string)$file['tmp_name']);
        $imageSize = getimagesize((string)$file['tmp_name']);
        if (!is_string($mimeType) || !isset($imageTypes[$mimeType]) ||
            !is_array($imageSize) || ($imageSize['mime'] ?? '') !== $mimeType ||
            (int)$imageSize[0] < 1 || (int)$imageSize[1] < 1 ||
            (int)$imageSize[0] > 6000 || (int)$imageSize[1] > 6000 ||
            (int)$imageSize[0] * (int)$imageSize[1] > 30000000) {
            throw new ApiException('Format gambar harus JPG, PNG, WebP, atau GIF dengan dimensi maksimal 6000 × 6000.', 422);
        }

        $uploadDirectory = dirname(__DIR__) . '/assets/uploads';
        if (!is_dir($uploadDirectory)) {
            throw new ApiException('Folder upload belum tersedia di server.', 503);
        }
        $filename = bin2hex(random_bytes(16)) . '.' . $imageTypes[$mimeType];
        $destination = $uploadDirectory . DIRECTORY_SEPARATOR . $filename;
        if (!move_uploaded_file((string)$file['tmp_name'], $destination)) {
            throw new ApiException('Gambar gagal disimpan. Periksa izin folder upload.', 500);
        }
        json_response(['path' => 'assets/uploads/' . $filename], 201);
    }

    if (in_array($action, [
        'portfolio', 'comments', 'login', 'admin-session', 'admin-logout',
        'admin-portfolio', 'admin-comments', 'admin-comment', 'admin-reply',
        'admin-notification', 'admin-image-upload', 'admin-account',
    ], true)) {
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
