<?php
/**
 * health.php – Vérification de l'état du serveur
 * Utile pour diagnostiquer les problèmes de déploiement Ionos
 */
header('Content-Type: application/json; charset=utf-8');

$status = [
    'app'       => 'Super Mario Clone',
    'php'       => PHP_VERSION,
    'timestamp' => date('c'),
    'checks'    => [],
];

// PHP version
$status['checks']['php_version'] = version_compare(PHP_VERSION, '7.4', '>=')
    ? ['ok' => true,  'msg' => 'PHP ' . PHP_VERSION]
    : ['ok' => false, 'msg' => 'PHP >= 7.4 requis (actuel: ' . PHP_VERSION . ')'];

// Extensions nécessaires
foreach (['pdo', 'pdo_mysql', 'json', 'mbstring'] as $ext) {
    $status['checks']['ext_' . $ext] = extension_loaded($ext)
        ? ['ok' => true,  'msg' => $ext . ' disponible']
        : ['ok' => false, 'msg' => $ext . ' MANQUANT'];
}

// Test connexion BDD
require_once 'db.php';
try {
    $pdo = getDB();
    $pdo->query('SELECT 1');
    $count = $pdo->query('SELECT COUNT(*) FROM scores')->fetchColumn();
    $status['checks']['database'] = ['ok' => true, 'msg' => "Connexion OK – {$count} score(s) en base"];
} catch (Exception $e) {
    $status['checks']['database'] = ['ok' => false, 'msg' => 'Connexion échouée: ' . $e->getMessage()];
}

// Résultat global
$allOk = array_reduce($status['checks'], fn($carry, $c) => $carry && $c['ok'], true);
$status['status'] = $allOk ? 'OK' : 'ERROR';
http_response_code($allOk ? 200 : 503);

echo json_encode($status, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
