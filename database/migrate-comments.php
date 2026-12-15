<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require dirname(__DIR__) . '/api/bootstrap.php';

try {
    $pdo = database();
    $emailColumn = $pdo->query("SHOW COLUMNS FROM portfolio_comments LIKE 'email'")->fetch();
    if (!$emailColumn) {
        $pdo->exec('ALTER TABLE portfolio_comments ADD COLUMN email VARCHAR(254) NULL AFTER name');
    }

    $pdo->exec(
        "ALTER TABLE portfolio_comments
         MODIFY status ENUM('pending', 'approved', 'rejected', 'spam') NOT NULL DEFAULT 'pending'"
    );
    $pdo->exec(
        "CREATE TABLE IF NOT EXISTS portfolio_comment_replies (
          id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
          comment_id BIGINT UNSIGNED NOT NULL UNIQUE,
          admin_id BIGINT UNSIGNED NOT NULL,
          reply_message VARCHAR(2000) NOT NULL,
          created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          CONSTRAINT fk_comment_replies_comment
            FOREIGN KEY (comment_id) REFERENCES portfolio_comments (id) ON DELETE CASCADE,
          CONSTRAINT fk_comment_replies_admin
            FOREIGN KEY (admin_id) REFERENCES admin_users (id) ON DELETE RESTRICT
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
    );
    $pdo->exec(
        "CREATE TABLE IF NOT EXISTS portfolio_comment_notifications (
          id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
          type VARCHAR(32) NOT NULL DEFAULT 'new_comment',
          comment_id BIGINT UNSIGNED NOT NULL,
          is_read TINYINT(1) NOT NULL DEFAULT 0,
          created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_comment_notifications_unread (is_read, created_at),
          CONSTRAINT fk_comment_notifications_comment
            FOREIGN KEY (comment_id) REFERENCES portfolio_comments (id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
    );
    $pdo->exec(
        "CREATE TABLE IF NOT EXISTS portfolio_comment_rate_limits (
          ip_hash CHAR(64) NOT NULL PRIMARY KEY,
          window_started_at DATETIME NOT NULL,
          request_count SMALLINT UNSIGNED NOT NULL DEFAULT 0
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
    );
    $pdo->exec(
        "CREATE TABLE IF NOT EXISTS portfolio_admin_login_attempts (
          identity_hash CHAR(64) NOT NULL,
          ip_hash CHAR(64) NOT NULL,
          window_started_at DATETIME NOT NULL,
          attempts SMALLINT UNSIGNED NOT NULL DEFAULT 0,
          lock_until DATETIME NULL,
          PRIMARY KEY (identity_hash, ip_hash),
          INDEX idx_admin_login_lock (lock_until)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
    );

    fwrite(STDOUT, "Migrasi sistem komentar berhasil.\n");
} catch (Throwable $error) {
    fwrite(STDERR, "Migrasi gagal: " . $error->getMessage() . "\n");
    exit(1);
}
