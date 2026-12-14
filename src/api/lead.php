<?php
/**
 * Обробник заявок УкрАвтоІмпорт.
 * Надсилає заявку на e-mail та (опційно) у Telegram-бот менеджерів.
 * Налаштування — у файлі api/config.php (див. config.example.php).
 */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'method']);
    exit;
}

$config = [
    'email_to'   => 'ukravtoimport@gmail.com',
    'email_from' => 'no-reply@ukravtoimport.ua',
    'tg_token'   => '',   // токен Telegram-бота
    'tg_chat'    => '',   // chat_id групи менеджерів
    'log_file'   => '',   // резервний лог заявок; вкажіть шлях ПОЗА публічною текою, напр. /home/user/uai-leads.log
];
if (is_file(__DIR__ . '/config.php')) {
    $config = array_merge($config, (array) require __DIR__ . '/config.php');
}

// honeypot
if (!empty($_POST['website'])) {
    echo json_encode(['ok' => true]);
    exit;
}

$clean = static function ($v, int $max = 500): string {
    $v = is_string($v) ? $v : '';
    $v = trim(strip_tags($v));
    $v = preg_replace('/[\r\n\t]+/', ' ', $v);
    return mb_substr($v, 0, $max);
};

$phone = preg_replace('/\D+/', '', (string) ($_POST['phone'] ?? ''));
if (strlen($phone) !== 12 || strpos($phone, '380') !== 0) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => 'phone']);
    exit;
}

// простий rate-limit: не частіше 1 заявки / 20 с з однієї IP
$ip = $_SERVER['REMOTE_ADDR'] ?? '0';
$lock = sys_get_temp_dir() . '/uai_lead_' . md5($ip);
if (is_file($lock) && time() - filemtime($lock) < 20) {
    http_response_code(429);
    echo json_encode(['ok' => false, 'error' => 'rate']);
    exit;
}
@touch($lock);

$labels = [
    'topic' => 'Тема', 'name' => 'Ім’я', 'phone' => 'Телефон', 'car' => 'Авто', 'engine' => 'Тип авто',
    'budget' => 'Бюджет', 'timing' => 'Коли потрібне', 'own_car' => 'Авто клієнта', 'own_car_year' => 'Рік / пробіг',
    'wanted' => 'Бажане авто', 'company' => 'Компанія', 'city' => 'Місто', 'volume' => 'Обсяг', 'downpayment' => 'Перший внесок',
    'message' => 'Коментар', 'page' => 'Сторінка',
    'utm_source' => 'utm_source', 'utm_medium' => 'utm_medium', 'utm_campaign' => 'utm_campaign', 'utm_term' => 'utm_term', 'utm_content' => 'utm_content', 'gclid' => 'gclid', 'fbclid' => 'fbclid',
];
$rows = [];
foreach ($labels as $key => $label) {
    $val = $key === 'phone' ? '+' . $phone : $clean($_POST[$key] ?? '', $key === 'message' ? 2000 : 500);
    if ($val !== '') {
        $rows[$label] = $val;
    }
}
$topic = $rows['Тема'] ?? 'Заявка з сайту';
$text = "Нова заявка з сайту УкрАвтоІмпорт\n\n";
foreach ($rows as $k => $v) {
    $text .= "$k: $v\n";
}
$text .= "\nЧас: " . date('d.m.Y H:i');

$sent = false;

// e-mail
if (!empty($config['email_to'])) {
    $subject = '=?UTF-8?B?' . base64_encode('Заявка: ' . $topic . ' — +' . $phone) . '?=';
    $headers = "MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nFrom: УкрАвтоІмпорт <{$config['email_from']}>\r\n";
    $sent = @mail($config['email_to'], $subject, $text, $headers) || $sent;
}

// Telegram
if (!empty($config['tg_token']) && !empty($config['tg_chat'])) {
    $ch = curl_init('https://api.telegram.org/bot' . $config['tg_token'] . '/sendMessage');
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 8,
        CURLOPT_POSTFIELDS => ['chat_id' => $config['tg_chat'], 'text' => $text, 'disable_web_page_preview' => 'true'],
    ]);
    $res = curl_exec($ch);
    $sent = ($res !== false && strpos((string) $res, '"ok":true') !== false) || $sent;
    curl_close($ch);
}

// резервний лог (лише якщо шлях задано в config.php)
if (!empty($config['log_file'])) {
    $logged = @file_put_contents($config['log_file'], json_encode($rows + ['Час' => date('d.m.Y H:i')], JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND | LOCK_EX);
    $sent = ($logged !== false) || $sent;
}
if (!$sent) {
    // заявку не вдалося доставити жодним каналом — дозволяємо повторити й показуємо контакти
    @unlink($lock);
}

// без JS — повертаємо користувача назад
if (stripos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') === false) {
    header('Content-Type: text/html; charset=utf-8');
    // повертаємо лише на сторінку цього ж сайту (без open redirect)
    $back = '/';
    $ref = (string) ($_POST['page'] ?? '');
    $host = $_SERVER['HTTP_HOST'] ?? '';
    if ($ref !== '' && $host !== '' && parse_url($ref, PHP_URL_HOST) === $host) {
        $back = (string) parse_url($ref, PHP_URL_PATH);
    }
    header('Location: ' . $back . ($sent ? '#sent' : '#error'), true, 303);
    exit;
}

if (!$sent) {
    http_response_code(502);
    echo json_encode(['ok' => false, 'error' => 'delivery']);
    exit;
}
echo json_encode(['ok' => true]);
