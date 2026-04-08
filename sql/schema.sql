-- ============================================
-- SCHEMA SQL – Super Mario Clone
-- Compatible MySQL 5.7+ / MariaDB 10.3+
-- Hébergement Ionos (1&1)
--
-- ⚠️  PROCÉDURE D'IMPORT SUR IONOS :
--   1. Connectez-vous à phpMyAdmin (panneau Ionos)
--   2. Dans le menu GAUCHE, cliquez sur votre base
--      (ex: db123456789  — NE PAS cliquer sur "Nouvelle base")
--   3. Onglet "SQL" en haut
--   4. Collez ce fichier et cliquez "Exécuter"
--
--   ❌ Ne pas utiliser USE ni CREATE DATABASE
--      (Ionos interdit ces commandes aux utilisateurs standard)
-- ============================================

-- ============================================
-- TABLE : scores
-- ============================================
CREATE TABLE IF NOT EXISTS `scores` (
    `id`         INT UNSIGNED    NOT NULL AUTO_INCREMENT,
    `pseudo`     VARCHAR(20)     NOT NULL COMMENT 'Nom du joueur (2-20 chars)',
    `score`      INT UNSIGNED    NOT NULL DEFAULT 0 COMMENT 'Score final',
    `level_id`   VARCHAR(10)     NOT NULL DEFAULT '1-1' COMMENT 'Dernier niveau atteint',
    `created_at` DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Date de la partie',
    `ip_hash`    VARCHAR(64)     NULL DEFAULT NULL COMMENT 'Hash IP anonymisé (RGPD)',

    PRIMARY KEY (`id`),
    INDEX `idx_score`      (`score` DESC),
    INDEX `idx_pseudo`     (`pseudo`),
    INDEX `idx_created_at` (`created_at`),
    INDEX `idx_leaderboard`(`score` DESC, `created_at` ASC)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Classement du jeu Super Mario Clone';


-- ============================================
-- TABLE : sessions (optionnel – pour futures extensions)
-- ============================================
CREATE TABLE IF NOT EXISTS `game_sessions` (
    `id`          INT UNSIGNED   NOT NULL AUTO_INCREMENT,
    `session_key` VARCHAR(64)    NOT NULL UNIQUE COMMENT 'Clé de session unique',
    `pseudo`      VARCHAR(20)    NOT NULL,
    `level_index` TINYINT        NOT NULL DEFAULT 0,
    `score`       INT UNSIGNED   NOT NULL DEFAULT 0,
    `lives`       TINYINT        NOT NULL DEFAULT 3,
    `coins`       SMALLINT       NOT NULL DEFAULT 0,
    `updated_at`  DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),
    INDEX `idx_session_key` (`session_key`),
    INDEX `idx_updated_at`  (`updated_at`)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Sessions de jeu en cours';


-- ============================================
-- Données de démonstration
-- ============================================
INSERT INTO `scores` (`pseudo`, `score`, `level_id`, `created_at`) VALUES
    ('Luigi',      98400, '1-3', '2024-01-15 14:32:00'),
    ('Peach',      87650, '1-3', '2024-01-16 10:15:00'),
    ('Toad',       76300, '1-2', '2024-01-17 09:45:00'),
    ('Wario',      65100, '1-2', '2024-01-18 16:20:00'),
    ('Bowser',     54800, '1-1', '2024-01-19 11:30:00'),
    ('Yoshi',      43500, '1-1', '2024-01-20 14:10:00'),
    ('Daisy',      38900, '1-1', '2024-01-21 08:55:00'),
    ('Waluigi',    27600, '1-1', '2024-01-22 19:05:00'),
    ('Koopa',      18400, '1-1', '2024-01-23 12:40:00'),
    ('Goomba',      9200, '1-1', '2024-01-24 07:25:00');


-- ============================================
-- Nettoyage manuel si besoin (à lancer manuellement)
-- DELETE FROM `scores`
-- WHERE `created_at` < DATE_SUB(NOW(), INTERVAL 1 YEAR)
--   AND `score` < 10000;
