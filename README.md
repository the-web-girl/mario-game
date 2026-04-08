# 🍄 Super Mario Clone

Clone de Super Mario Bros jouable dans le navigateur — HTML5 Canvas, CSS3, JavaScript vanilla, PHP 8+ et MySQL.

## ✨ Fonctionnalités

- **3 niveaux** complets avec ennemis, plateformes, tuyaux
- **Ennemis** : Goomba, Koopa (carapace glissante)
- **Power-ups** : Champignon (grandir), Étoile (invincibilité), Fleur de feu (projectiles)
- **HUD** : Score, Vies, Pièces, Temps, Niveau
- **Classement en ligne** (PHP + MySQL Ionos)
- **Audio** synthétisé via Web Audio API (sans fichiers externes)
- **Responsive** : contrôles tactiles sur mobile/tablette
- **Accessible RGAA** : navigation clavier, skip link, ARIA, contrastes

---

## 📁 Structure du projet

```
mario/
├── index.html              # Page principale
├── .htaccess               # Configuration Apache
├── css/
│   └── style.css           # Styles (RGAA, responsive)
├── js/
│   ├── utils.js            # Utilitaires
│   ├── audio.js            # Son (Web Audio API)
│   ├── entities.js         # Mario, ennemis, objets
│   ├── level.js            # Définition des niveaux
│   ├── game.js             # Moteur de jeu
│   ├── ui.js               # Interface utilisateur
│   ├── api.js              # Client HTTP PHP
│   └── main.js             # Point d'entrée
├── php/
│   ├── config.php          # ⚠️ Configuration (modifier !)
│   ├── db.php              # Connexion PDO MySQL
│   └── scores.php          # API REST scores
├── sql/
│   └── schema.sql          # Schéma MySQL + données démo
└── assets/
    └── sprites/            # (optionnel) sprites PNG
```

---

## 🚀 Installation sur Ionos

### 1. Base de données

1. Dans votre panneau Ionos → **Bases de données MySQL** → Créer une BDD
2. Notez : **hôte**, **nom de la BDD**, **utilisateur**, **mot de passe**
3. Importez le fichier `sql/schema.sql` via phpMyAdmin ou SSH :
   ```bash
   mysql -h db.ionos.com -u user -p mario_clone < sql/schema.sql
   ```

### 2. Configuration PHP

Éditez `php/config.php` avec vos informations Ionos :

```php
define('DB_HOST', 'db1234567.hosting-data.io');
define('DB_NAME', 'dbs1234567');
define('DB_USER', 'dbu1234567');
define('DB_PASS', 'votre_mot_de_passe');
```

Ou via variables d'environnement dans `.htaccess` :
```apache
SetEnv DB_HOST db1234567.hosting-data.io
SetEnv DB_NAME dbs1234567
SetEnv DB_USER dbu1234567
SetEnv DB_PASS votre_mot_de_passe
```

### 3. Déploiement FTP

Uploadez l'intégralité du dossier `mario/` dans `public_html/` de votre hébergement Ionos.

Vérifiez que le fichier `.htaccess` est bien uploadé (les fichiers cachés peuvent être ignorés par certains clients FTP).

---

## 🎮 Contrôles

| Action | Clavier | Mobile |
|--------|---------|--------|
| Déplacer gauche | ← ou Q | Bouton ◀ |
| Déplacer droite | → ou D | Bouton ▶ |
| Sauter | ↑, Z ou Espace | Bouton 🅰 |
| Courir | Shift | Bouton 🅱 |
| Tirer (fleur) | X | Bouton 🅰 long |
| Pause | P ou Échap | Bouton ⏸ |

---

## ♿ Conformité RGAA

- **Critère 1.1** : Alternatives textuelles sur tous les éléments non-textuels
- **Critère 3.2** : Contraste couleurs suffisant (texte blanc sur fond sombre)
- **Critère 4.x** : Contenu audio synthétisé (pas de fichiers requis)
- **Critère 7.1** : Navigation clavier complète (tabindex, focus visible)
- **Critère 7.3** : Skip link vers contenu principal
- **Critère 8.x** : Structure HTML sémantique (landmarks, headings)
- **Critère 10.x** : Pas de contenu clignotant excessif
- **Critère 11.x** : Formulaire labellisé, erreurs indiquées
- **Critère 13.x** : `prefers-reduced-motion` respecté
- **ARIA live regions** pour les annonces dynamiques (score, vies)

---

## 🛠 API REST

### GET /php/scores.php?action=list&limit=10
Retourne le top N des scores :
```json
[
  { "id": 1, "pseudo": "Luigi", "score": 98400, "level_id": "1-3", "created_at": "2024-01-15 14:32:00" }
]
```

### POST /php/scores.php
Body JSON :
```json
{ "action": "save", "pseudo": "Mario", "score": 54200, "level_id": "1-2" }
```
Réponse :
```json
{ "success": true, "id": 42, "rank": 3, "message": "Score sauvegardé ! Vous êtes #3" }
```

---

## 📝 Licence

Projet éducatif et non commercial.  
Mario, Nintendo et tous les personnages associés sont des marques déposées de Nintendo Co., Ltd.

---

## 🔧 Développement local

```bash
# Avec PHP built-in server
cd mario/
php -S localhost:8080

# Ouvrir http://localhost:8080
```

Pour la base de données en local, configurez `php/db.php` avec vos paramètres MySQL locaux.
