# 🚗 Location Voiture — Système de gestion de location

> Application full-stack de gestion d'une flotte de véhicules : contrats, clients, paiements, maintenance, assurances.

---

## 📋 Table des matières

1. [Description](#description)
2. [Stack technique](#stack-technique)
3. [Structure du projet](#structure-du-projet)
4. [Installation](#installation)
5. [Configuration .env](#configuration-env)
6. [Importer la base de données](#importer-la-base-de-données)
7. [Lancer le projet](#lancer-le-projet)
8. [Endpoints API](#endpoints-api)
9. [Erreurs fréquentes](#erreurs-fréquentes)

---

## Description

**Location Voiture** est une application web de gestion de parc automobile :

- 📋 Création et suivi des **contrats de location**
- 👤 Gestion des **clients** et **seconds conducteurs**
- 🚗 Suivi du **parc véhicules** par catégorie
- 💳 Gestion des **paiements** et **factures**
- 🔧 Suivi de la **maintenance** et des **dommages**
- 🛡️ Gestion des **assurances** avec alertes d'expiration
- 📊 **Tableau de bord** avec KPIs en temps réel

---

## Stack technique

| Couche | Technologie |
|---|---|
| Base de données | MySQL 8+ avec InnoDB |
| Backend | Node.js 18+, Express 4, MySQL2, JWT, bcryptjs |
| Frontend | React 18, Vite 5, Tailwind CSS 3, React Router v6, Axios |
| Dev tools | nodemon, concurrently |

---

## Structure du projet

```
project/
├── location_voiture.sql      ← Script SQL complet (schema + données)
├── package.json              ← Root scripts (concurrently)
├── README.md
│
├── backend/
│   ├── .env                  ← Credentials DB + JWT (à configurer)
│   ├── package.json
│   ├── server.js             ← Point d'entrée Express
│   ├── config/db.js          ← Pool MySQL2
│   ├── middleware/
│   │   ├── auth.js           ← JWT protect + authorize
│   │   └── errorHandler.js
│   ├── controllers/          ← 13 contrôleurs CRUD
│   └── routes/               ← 14 fichiers de routes
│
└── frontend/
    ├── .env                  ← VITE_API_URL
    ├── package.json
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── api/axios.js      ← Instance Axios + intercepteurs
        ├── context/AuthContext.jsx
        ├── components/       ← Sidebar, Navbar, Table, Modal…
        └── pages/            ← Login, Dashboard, Clients, Véhicules…
```

---

## Installation

### Prérequis

- [Node.js](https://nodejs.org/) >= 18
- [MySQL](https://dev.mysql.com/downloads/) >= 8
- npm >= 9

### Étapes

```bash
# 1. Cloner le dépôt
git clone <url-du-repo>
cd project

# 2. Installer les dépendances root
npm install

# 3. Installer les dépendances du backend
cd backend && npm install && cd ..

# 4. Installer les dépendances du frontend
cd frontend && npm install && cd ..

# Ou tout en une commande :
npm run install:all
```

---

## Configuration .env

### `backend/.env`

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=          # Votre mot de passe MySQL
DB_NAME=location_voiture

JWT_SECRET=           # Générer : node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
JWT_EXPIRES_IN=8h
```

### `frontend/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

> ⚠️ Ne jamais committer les fichiers `.env` en production. Ajoutez-les à `.gitignore`.

---

## Importer la base de données

```bash
# Via terminal
mysql -u root -p < location_voiture.sql

# Via phpMyAdmin
# 1. Créer une base "location_voiture"
# 2. Onglet Import → sélectionner location_voiture.sql → Exécuter
```

**Compte utilisateur de démonstration :**

| Champ | Valeur |
|---|---|
| Username | `kbenali` |
| Password | `admin123` |
| Rôle | Admin |

---

## Lancer le projet

### Option A — Tout lancer d'un coup (recommandé)

```bash
# Depuis la racine
npm run dev
```

Cela démarre simultanément :
- 🟦 **API** → `http://localhost:5000`
- 🟩 **UI**  → `http://localhost:5173`

### Option B — Séparément

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

### Build de production (frontend)

```bash
cd frontend && npm run build
# Fichiers générés dans frontend/dist/
```

---

## Endpoints API

**Authentification :** Tous les endpoints (sauf `/api/auth/login`) nécessitent :
```
Authorization: Bearer <token>
```

### Auth

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Connexion → retourne JWT |
| POST | `/api/auth/logout` | Déconnexion |

### Dashboard

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/stats` | KPIs : clients, contrats, CA, maintenances… |

### Ressources CRUD

Pour chaque ressource ci-dessous, les 5 verbes standard sont disponibles :

| Ressource | Base URL | ID field |
|---|---|---|
| Clients | `/api/clients` | `Id_client` |
| Catégories | `/api/categories` | `Ref_cat` |
| Véhicules | `/api/vehicules` | `Id_veh` |
| Seconds conducteurs | `/api/second-conducteurs` | `Id_second` |
| Contrats | `/api/contrats` | `Num_cont` |
| Paiements | `/api/paiements` | `Num_paie` |
| Factures | `/api/factures` | `Num_fact` |
| États véhicule | `/api/etat-vehicules` | `Id_etat` |
| Maintenances | `/api/maintenances` | `Id_maint` |
| Dommages | `/api/dommages` | `Id_dmg` |
| Assurances | `/api/assurances` | `Num_police` |
| Utilisateurs | `/api/utilisateurs` | `Id_user` |

**Verbes pour chaque ressource :**

```
GET    /api/{resource}       → liste paginée (?page=1&limit=10)
GET    /api/{resource}/:id   → un enregistrement
POST   /api/{resource}       → créer
PUT    /api/{resource}/:id   → modifier
DELETE /api/{resource}/:id   → supprimer
```

### Routes spéciales

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/vehicules/disponible` | Véhicules non loués aujourd'hui |
| GET | `/api/contrats/client/:id` | Contrats d'un client |
| GET | `/api/contrats/vehicule/:id` | Contrats d'un véhicule |

### Format de réponse

```json
{
  "success": true,
  "message": "OK",
  "data": { ... }
}
```

---

## Erreurs fréquentes

### 🔴 Erreur CORS

**Symptôme :** `Access-Control-Allow-Origin` bloqué dans le navigateur.

**Cause :** Le backend n'autorise pas l'origine `localhost:5173`.

**Solution :**

```js
// backend/server.js — remplacer app.use(cors()) par :
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
```

Ajouter dans `backend/.env` :
```env
FRONTEND_URL=http://localhost:5173
```

---

### 🟡 Token JWT expiré (`401 Token invalide ou expiré`)

**Symptôme :** Toutes les requêtes retournent 401 après un moment.

**Cause :** `JWT_EXPIRES_IN=8h` — le token a expir.

**Solutions :**
- Augmenter la durée : `JWT_EXPIRES_IN=24h` dans `.env`
- Le frontend redirige automatiquement vers `/login` via l'intercepteur Axios 401

---

### 🔴 MySQL connection refused (`ECONNREFUSED 127.0.0.1:3306`)

**Symptôme :** Le backend crashed au démarrage avec `ECONNREFUSED`.

**Causes et solutions :**

| Cause | Solution |
|---|---|
| MySQL n'est pas démarré | `sudo systemctl start mysql` (Linux) |
| Mauvais mot de passe | Vérifier `DB_PASSWORD` dans `.env` |
| Base inexistante | Importer `location_voiture.sql` d'abord |
| Port non-standard | Vérifier `DB_PORT` dans `.env` |

**Vérifier que MySQL tourne :**
```bash
sudo systemctl status mysql
# ou
mysqladmin ping -u root -p
```

---

### ⚪ React — Page blanche au démarrage

**Symptôme :** L'UI affiche une page complètement blanche.

**Causes et solutions :**

| Cause | Solution |
|---|---|
| `VITE_API_URL` incorrect | Vérifier `frontend/.env` |
| Pas de token → redirect login | Normal : aller sur `/login` |
| Erreur JS silencieuse | Ouvrir DevTools → Console, corriger l'erreur reportée |
| Build CSS Tailwind absent | `cd frontend && npm run build` ou vérifier `content` dans `tailwind.config.js` |
| `node_modules` manquant | `cd frontend && npm install` |

**Activer les source maps en dev :**
```bash
cd frontend && npm run dev
# DevTools → Sources → voir les fichiers JSX originaux
```

---

### 🟠 `ER_ACCESS_DENIED_ERROR` MySQL

**Symptôme :** `Access denied for user 'root'@'localhost'`

**Solution :**
```sql
ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'votre_mdp';
FLUSH PRIVILEGES;
```

---

### 🟠 Port déjà utilisé (`EADDRINUSE :5000`)

**Solution :**
```bash
# Trouver le PID du processus sur le port
lsof -ti:5000

# Le tuer
kill -9 $(lsof -ti:5000)
```

Ou changer le port dans `backend/.env` : `PORT=5001`

---

## 📄 Licence

MIT — usage libre pour projets personnels et commerciaux.
