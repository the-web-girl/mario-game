<?php
/**
 * db.php – Connexion PDO MySQL (Ionos)
 * Modifiez les constantes selon votre hébergeur
 */

define('DB_HOST',    getenv('DB_HOST')    ?: 'localhost');   // ex: db1234.ionos.com
define('DB_PORT',    getenv('DB_PORT')    ?: '3306');
define('DB_NAME',    getenv('DB_NAME')    ?: 'mario_clone');
define('DB_USER',    getenv('DB_USER')    ?: 'mario_user');
define('DB_PASS',    getenv('DB_PASS')    ?: 'CHANGE_ME_IN_CONFIG');
define('DB_CHARSET', 'utf8mb4');

/**
 * Retourne une instance PDO (singleton par requête)
 */
function getDB(): PDO {
    static $pdo = null;

    if ($pdo === null) {
        $dsn = sprintf(
            'mysql:host=%s;port=%s;dbname=%s;charset=%s',
            DB_HOST, DB_PORT, DB_NAME, DB_CHARSET
        );

        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
            PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci",
        ];

        try {
            $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        } catch (PDOException $e) {
            // Log sans exposer les credentials
            error_log('DB Connection failed: ' . $e->getMessage());
            throw new PDOException('Impossible de se connecter à la base de données.');
        }
    }

    return $pdo;
}
