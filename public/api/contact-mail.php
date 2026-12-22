<?php
// サイトの問い合わせを info@sai-mon.co.jp へ直接メールする（送り先は固定）。
// 外部のメール中継（formsubmit）で受付メールが届かなかったため 2026-12-23 に置き換えた。
// Notion と LINE への通知は、別に recruit-hp-form-api が行う。PHP 7.4 で動く書き方にする。
namespace SaimonContact;

const MAIL_TO = 'info@sai-mon.co.jp';
const ALLOWED_ORIGINS = ['https://sai-mon.co.jp', 'https://www.sai-mon.co.jp'];
const LIMIT_COUNT = 5;      // 同じ接続元から
const LIMIT_SECONDS = 600;  // 10分あたり

function respond(int $status, bool $ok, string $message, bool $isJson): void
{
    http_response_code($status);
    header('Cache-Control: no-store');
    header('X-Robots-Tag: noindex');
    if ($isJson) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'message' => $message], JSON_UNESCAPED_UNICODE);
        return;
    }
    // JavaScript が動かない環境で、フォームから直接送られたとき
    header('Content-Type: text/html; charset=utf-8');
    echo '<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>お問い合わせ</title><p>'
        . htmlspecialchars($message, ENT_QUOTES, 'UTF-8') . '</p><p><a href="/">トップへ戻る</a></p></html>';
}

function field(array $in, string $key, int $max): string
{
    $v = $in[$key] ?? '';
    if (is_array($v)) {
        $v = implode('、', array_filter($v, 'is_string'));
    }
    return is_string($v) ? mb_substr(trim(mb_scrub($v, 'UTF-8')), 0, $max, 'UTF-8') : '';
}

// 件名や宛名に改行を入れて、別の宛先を足されるのを防ぐ
function oneLine(string $v): string
{
    return trim(preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $v) ?? '');
}

function tooMany(string $ip): bool
{
    $file = sys_get_temp_dir() . '/saimon-contact-' . hash('sha256', $ip);
    $fp = @fopen($file, 'c+');
    if (!$fp) {
        return false; // 数えられないときは、問い合わせを落とさない
    }
    flock($fp, LOCK_EX);
    $now = time();
    $times = array_filter(explode(',', (string) stream_get_contents($fp)), function ($t) use ($now) {
        return (int) $t > $now - LIMIT_SECONDS;
    });
    $over = count($times) >= LIMIT_COUNT;
    if (!$over) {
        $times[] = $now;
        ftruncate($fp, 0);
        rewind($fp);
        fwrite($fp, implode(',', $times));
    }
    fclose($fp);
    return $over;
}

function main(): void
{
    $isJson = stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') === 0;
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        header('Allow: POST');
        respond(405, false, 'このページは直接開けません。', $isJson);
        return;
    }
    if (!in_array($_SERVER['HTTP_ORIGIN'] ?? '', ALLOWED_ORIGINS, true)) {
        respond(403, false, '受け付けできませんでした。', $isJson);
        return;
    }
    $in = $isJson ? json_decode((string) file_get_contents('php://input', false, null, 0, 65536), true) : $_POST;
    if (!is_array($in)) {
        respond(400, false, '内容を読み取れませんでした。', $isJson);
        return;
    }
    // 人には見えない欄。埋まっていれば自動送信とみなす
    if (field($in, '_honey', 100) !== '') {
        respond(400, false, '受け付けできませんでした。', $isJson);
        return;
    }

    $name = oneLine(field($in, 'name', 100));
    $email = field($in, 'email', 200);
    if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respond(400, false, 'お名前とメールアドレスを確かめてください。', $isJson);
        return;
    }
    if (tooMany($_SERVER['REMOTE_ADDR'] ?? '')) {
        respond(429, false, '送信が続いたため、少し時間をおいてからお試しください。', $isJson);
        return;
    }

    $topics = oneLine(field($in, 'topics', 300)) ?: '（選択なし）';
    $body = implode("\n", [
        'サイトから問い合わせが届きました。',
        'このメールに返信すると、相手に届きます。',
        '',
        '用件: ' . $topics,
        'お名前: ' . $name,
        'メール: ' . $email,
        '会社名: ' . (oneLine(field($in, 'company_name', 200)) ?: '（未記入）'),
        '送信ページ: ' . oneLine(field($in, 'page', 500)),
        '',
        '--- ひとこと ---',
        field($in, 'message', 5000) ?: '（未記入）',
    ]);

    mb_language('uni');
    mb_internal_encoding('UTF-8');
    $headers = [
        'From' => mb_encode_mimeheader('SAIMONサイト受付', 'UTF-8', 'B') . ' <' . MAIL_TO . '>',
        'Reply-To' => $email,
    ];
    $sent = mb_send_mail(MAIL_TO, '【サイト問い合わせ】' . $name . ' 様（' . $topics . '）', $body, $headers, '-f' . MAIL_TO);
    if (!$sent) {
        error_log('contact-mail: メールの送信に失敗しました');
    }
    respond($sent ? 200 : 500, $sent, $sent ? 'お問い合わせを受け付けました。' : '送信できませんでした。' . MAIL_TO . ' まで直接ご連絡ください。', $isJson);
}

main();
