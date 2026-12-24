<?php
declare(strict_types=1);

use PHPMailer\PHPMailer\PHPMailer;

function send_comment_notification_email(array $mailConfig, array $comment): string
{
    $smtp = $mailConfig['smtp'] ?? [];
    $host = trim((string)($smtp['host'] ?? ''));
    $username = trim((string)($smtp['username'] ?? ''));
    $password = (string)($smtp['password'] ?? '');
    $recipient = trim((string)($mailConfig['notification_email'] ?? ''));
    $sender = trim((string)($mailConfig['from_email'] ?? ''));
    $port = filter_var($smtp['port'] ?? null, FILTER_VALIDATE_INT, [
        'options' => ['min_range' => 1, 'max_range' => 65535],
    ]);
    $encryption = strtolower(trim((string)($smtp['encryption'] ?? '')));

    if ($host === '' || $username === '' || $password === '' ||
        filter_var($recipient, FILTER_VALIDATE_EMAIL) === false ||
        filter_var($sender, FILTER_VALIDATE_EMAIL) === false ||
        $port === false || !in_array($encryption, ['tls', 'ssl'], true)) {
        error_log('Comment notification email not sent: SMTP configuration is incomplete or invalid.');
        return 'not_configured';
    }

    $autoload = dirname(__DIR__) . '/vendor/autoload.php';
    if (!is_file($autoload)) {
        error_log('Comment notification email not sent: Composer dependencies are not installed.');
        return 'not_configured';
    }

    require_once $autoload;
    if (!class_exists(PHPMailer::class)) {
        error_log('Comment notification email not sent: PHPMailer is unavailable.');
        return 'not_configured';
    }

    $commentId = (int)($comment['id'] ?? 0);
    $name = (string)($comment['name'] ?? '');
    $email = (string)($comment['email'] ?? '');
    $message = (string)($comment['message'] ?? '');
    $escape = static fn(string $value): string => htmlspecialchars(
        $value,
        ENT_QUOTES | ENT_SUBSTITUTE,
        'UTF-8'
    );

    try {
        $mailer = new PHPMailer(true);
        $mailer->isSMTP();
        $mailer->Host = $host;
        $mailer->SMTPAuth = true;
        $mailer->Username = $username;
        $mailer->Password = $password;
        $mailer->SMTPSecure = $encryption === 'ssl'
            ? PHPMailer::ENCRYPTION_SMTPS
            : PHPMailer::ENCRYPTION_STARTTLS;
        $mailer->Port = $port;
        $mailer->Timeout = max(3, min(30, (int)($smtp['timeout'] ?? 8)));
        $mailer->CharSet = PHPMailer::CHARSET_UTF8;
        $mailer->setFrom($sender, (string)($mailConfig['from_name'] ?? 'Portfolio'));
        $mailer->addAddress($recipient);
        if ($email !== '') {
            $mailer->addReplyTo($email, $name);
        }

        $mailer->Subject = 'Komentar baru di website portofolio';
        $mailer->isHTML(true);
        $mailer->Body = sprintf(
            '<h2>Komentar baru menunggu moderasi</h2><p><strong>Nama:</strong> %s</p><p><strong>Email:</strong> %s</p><p><strong>Komentar:</strong></p><p>%s</p><p><small>ID komentar: %d</small></p>',
            $escape($name),
            $email === '' ? 'Tidak diisi' : $escape($email),
            nl2br($escape($message), false),
            $commentId
        );
        $mailer->AltBody = sprintf(
            "Komentar baru menunggu moderasi\n\nNama: %s\nEmail: %s\nKomentar:\n%s\n\nID komentar: %d",
            $name,
            $email === '' ? 'Tidak diisi' : $email,
            $message,
            $commentId
        );
        $mailer->send();
        return 'sent';
    } catch (Throwable $error) {
        error_log(sprintf(
            'Comment notification email failed for comment %d (%s).',
            $commentId,
            get_class($error)
        ));
        return 'failed';
    }
}
