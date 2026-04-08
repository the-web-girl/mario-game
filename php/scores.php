<?php
/**
 * scores.php – API REST pour les scores
 * RGAA / Sécurité : validation, échappement, PDO, CORS
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once 'db.php';

$action = null;
$input  = [];

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $action = $_GET['action'] ?? 'list';
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw   = file_get_contents('php://input');
    $input = json_decode($raw, true) ?? [];
    $action = $input['action'] ?? null;
}

try {
    $pdo = getDB();

    switch ($action) {

        // ---- Lister les scores ----
        case 'list':
            $limit = min((int)($_GET['limit'] ?? 10), 100);
            $stmt  = $pdo->prepare(
                'SELECT id, pseudo, score, level_id, created_at
                 FROM scores
                 ORDER BY score DESC, created_at ASC
                 LIMIT :limit'
            );
            $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
            $stmt->execute();
            $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($rows, JSON_UNESCAPED_UNICODE);
            break;

        // ---- Sauvegarder un score ----
        case 'save':
            $pseudo   = trim($input['pseudo']   ?? '');
            $score    = (int)($input['score']    ?? 0);
            $level_id = trim($input['level_id'] ?? '?');

            // Validation
            if (mb_strlen($pseudo) < 2 || mb_strlen($pseudo) > 20) {
                http_response_code(422);
                echo json_encode(['success' => false, 'message' => 'Pseudo invalide (2-20 caractères)']);
                exit;
            }
            if ($score < 0 || $score > 9999999) {
                http_response_code(422);
                echo json_encode(['success' => false, 'message' => 'Score invalide']);
                exit;
            }

            // Anti-spam : max 5 scores par pseudo par heure
            $check = $pdo->prepare(
                'SELECT COUNT(*) FROM scores
                 WHERE pseudo = :pseudo
                   AND created_at > DATE_SUB(NOW(), INTERVAL 1 HOUR)'
            );
            $check->execute([':pseudo' => $pseudo]);
            if ((int)$check->fetchColumn() >= 5) {
                http_response_code(429);
                echo json_encode(['success' => false, 'message' => 'Trop de sauvegardes. Réessayez plus tard.']);
                exit;
            }

            $stmt = $pdo->prepare(
                'INSERT INTO scores (pseudo, score, level_id, created_at)
                 VALUES (:pseudo, :score, :level_id, NOW())'
            );
            $stmt->execute([
                ':pseudo'   => $pseudo,
                ':score'    => $score,
                ':level_id' => $level_id,
            ]);
            $id = $pdo->lastInsertId();

            // Rang
            $rankStmt = $pdo->prepare('SELECT COUNT(*) FROM scores WHERE score > :score');
            $rankStmt->execute([':score' => $score]);
            $rank = (int)$rankStmt->fetchColumn() + 1;

            echo json_encode([
                'success'  => true,
                'id'       => (int)$id,
                'rank'     => $rank,
                'message'  => "Score sauvegardé ! Vous êtes #{$rank}",
            ]);
            break;

        // ---- Score par pseudo ----
        case 'best':
            $pseudo = trim($input['pseudo'] ?? $_GET['pseudo'] ?? '');
            if (!$pseudo) { http_response_code(400); echo json_encode(['error' => 'pseudo requis']); exit; }
            $stmt = $pdo->prepare(
                'SELECT pseudo, MAX(score) as best_score, COUNT(*) as games
                 FROM scores WHERE pseudo = :pseudo GROUP BY pseudo'
            );
            $stmt->execute([':pseudo' => $pseudo]);
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            echo json_encode($row ?: ['pseudo' => $pseudo, 'best_score' => 0, 'games' => 0]);
            break;

        default:
            http_response_code(400);
            echo json_encode(['error' => 'Action inconnue']);
    }

} catch (PDOException $e) {
    http_response_code(500);
    // Ne pas exposer les détails en production
    echo json_encode(['success' => false, 'message' => 'Erreur base de données']);
    error_log('Mario DB Error: ' . $e->getMessage());
}
