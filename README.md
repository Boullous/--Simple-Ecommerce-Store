# ShopNow — Boutique E-Commerce Full-Stack (React + Express + MySQL)

**ShopNow** est une application e-commerce complète, moderne et responsive, conçue pour le marché marocain (**MAD / DH**, interface en **français**, **Paiement à la livraison**).

Ce projet est structuré de manière claire et maintenable (adaptée à un niveau 2ème année OFPPT Développement Digital / Web Full-Stack), avec séparation stricte entre le Front-end, le Back-end REST API et la base de données MySQL.

---

## 1. Fonctionnalités implémentées

### Espace Client (Boutique)
- **Page d'accueil (`/`)** : bannière héro, catégories populaires, produits en vedette et nouveautés chargés depuis l'API MySQL.
- **Catalogue (`/products`)** : recherche par nom, filtrage par catégorie, tri par prix/date/nom, pagination, états de chargement, vide et erreur.
- **Détails du produit (`/products/:id`)** : image, description, prix en MAD, stock en temps réel, sélecteur de quantité validé contre le stock, produits similaires.
- **Panier (`/cart`)** : ajout, modification des quantités, suppression, calcul immédiat du sous-total, frais de livraison configurables et total, synchronisation serveur des prix et des stocks (`POST /api/orders/validate-cart`).
- **Authentification (`/login`, `/register`)** : inscription avec hachage `bcrypt`, connexion sécurisée via **cookies HTTP-only + JWT** (aucun jeton sensible stocké dans `localStorage`), déconnexion, persistance de session et protection des routes.
- **Commande (`/checkout` & `/order-confirmation/:id`)** : formulaire complet de livraison, récapitulatif, mode **Paiement à la livraison**, transaction MySQL atomique (vérification des prix/stocks côté serveur, création de commande, snapshot `order_items`, décrémentation du stock, vidage du panier).
- **Profil & Historique (`/profile`, `/my-orders`, `/my-orders/:id`)** : consultation des informations du compte et suivi détaillé des commandes personnelles.

### Tableau de bord Administrateur (`/admin`)
- **Statistiques en temps réel (`/admin`)** : total produits, total commandes, commandes en attente/confirmées/livrées, total clients, chiffre d'affaires, commandes récentes et alertes de stock faible (`<= 5`).
- **Gestion des produits (`/admin/products`)** : recherche, filtre par catégorie, ajout, modification, mise à jour prix/stock, upload d'image via `multer` (JPG, PNG, WEBP max 3 Mo), suppression sécurisée préservant l'historique des commandes (`ON DELETE SET NULL`).
- **Gestion des catégories (`/admin/categories`)** : création, modification et suppression sécurisée (empêche la suppression si des produits sont encore liés).
- **Gestion des commandes (`/admin/orders`)** : liste filtrable, vue détaillée complète, changement de statut avec labels français et validation des transitions côté serveur (avec réintégration automatique du stock en cas d'annulation).
- **Gestion des clients (`/admin/customers`)** : recherche et consultation des fiches clients et de leur historique d'achats (sans exposer les mots de passe).
- **Paramètres de la boutique (`/admin/settings`)** : configuration dynamique des frais de livraison, du nom de la boutique et des coordonnées de contact.

---

## 2. Structure du projet

```text
Simple E-commerce Store/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuration env et pool MySQL (mysql2)
│   │   ├── controllers/     # Logique des endpoints REST
│   │   ├── middleware/      # Authentification JWT cookie, admin, multer, erreurs, validation
│   │   ├── routes/          # Définition des routes /api/*
│   │   ├── scripts/         # Scripts CLI : initDb.js, seedDb.js, createAdmin.js
│   │   ├── services/        # Logique métier transactionnelle (orderService.js)
│   │   ├── utils/           # Réponses API uniformes et asyncHandler
│   │   ├── validators/      # Règles express-validator
│   │   ├── app.js           # Configuration Express
│   │   └── server.js        # Point d'entrée serveur
│   ├── uploads/products/    # Images produits (illustrations de démo + uploads)
│   ├── .env.example
│   └── package.json
├── database/
│   ├── schema.sql           # Création de la base shopnow_db et des tables
│   └── seed.sql             # Catégories, produits de démonstration et paramètres
├── frontend/
│   ├── src/
│   │   ├── components/      # UI Design System (Button, Input, Modal...), Navbar, Footer, ProductCard
│   │   ├── context/         # AuthContext, CartContext, ToastContext, SettingsContext
│   │   ├── hooks/           # Hooks d'accès aux contextes
│   │   ├── layouts/         # MainLayout et AdminLayout
│   │   ├── pages/           # Pages client et pages admin/
│   │   ├── services/        # Client Axios centralisé et services API
│   │   ├── utils/           # Formatage MAD, dates, badges statuts, URLs images
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
├── .gitignore
└── README.md
```

---

## 3. Prérequis

- **Node.js** v18+ (testé avec v22)
- **MySQL Server** 8.0+ (ou MariaDB compatible via XAMPP / Laragon / MySQL Installer)
- **npm**

---

## 4. Installation et configuration

### Étape 1 : Installer les dépendances

Dans un terminal, depuis la racine du projet :

```bash
cd backend
npm install

cd ../frontend
npm install
```

### Étape 2 : Configurer les variables d'environnement

1. Créez le fichier `backend/.env` à partir de `backend/.env.example` :

```bash
cd backend
copy .env.example .env
```

Modifiez `backend/.env` avec vos propres paramètres MySQL, une clé secrète JWT et les identifiants de l'administrateur initial :

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=VOTRE_MOT_DE_PASSE_MYSQL
DB_NAME=shopnow_db

JWT_SECRET=une_cle_secrete_longue_et_aleatoire_de_32_caracteres_minimum
JWT_EXPIRES_IN=7d

ADMIN_NAME=ShopNow Administrator
ADMIN_EMAIL=admin@shopnow.com
ADMIN_PHONE=0612345678
ADMIN_PASSWORD=CHANGE_TO_A_STRONG_UNIQUE_PASSWORD
```

2. (Optionnel) Si vous souhaitez personnaliser l'URL de l'API côté front-end (par défaut Vite proxifie `/api` et `/uploads` vers `http://localhost:5000`) :

```bash
cd frontend
copy .env.example .env
```

### Étape 3 : Initialiser la base de données et créer l'administrateur initial

Assurez-vous que le service MySQL est démarré et que `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PHONE` et `ADMIN_PASSWORD` (mot de passe unique ≥ 8 caractères) sont définis dans `backend/.env`, puis exécutez depuis `backend/` :

```bash
npm run db:init
npm run db:seed
```

`npm run db:seed` insère les catégories/produits de démonstration et crée (ou met à jour sans duplication) le compte administrateur initial avec un mot de passe haché par `bcrypt` depuis `backend/.env`. *(Pour re-synchroniser uniquement le compte administrateur depuis `.env`, vous pouvez aussi exécuter `npm run create-admin`.)*

---

## 5. Démarrer l'application en local

Ouvrez deux terminaux :

**Terminal 1 — Back-end Express (`http://localhost:5000`) :**
```bash
cd backend
npm run dev
```

**Terminal 2 — Front-end React + Vite (`http://localhost:5173`) :**
```bash
cd frontend
npm run dev
```

Ouvrez ensuite [http://localhost:5173](http://localhost:5173) dans votre navigateur.

---

## 6. Remplacer les images de démonstration

Les 12 produits de démonstration utilisent des illustrations vectorielles locales situées dans `backend/uploads/products/`.
Vous pouvez remplacer l'image de n'importe quel produit directement depuis **Admin > Produits > Modifier** en téléversant une photo `.jpg`, `.jpeg`, `.png` ou `.webp` (max 3 Mo).

---

## 7. Documentation des endpoints REST API

### Authentification (`/api/auth`)
- `POST /api/auth/register` — Inscription client (`name`, `email`, `phone`, `password`, `confirmPassword`)
- `POST /api/auth/login` — Connexion (`email`, `password`) → définit le cookie HTTP-only `shopnow_token`
- `POST /api/auth/logout` — Déconnexion (supprime le cookie)
- `GET /api/auth/me` — Récupère l'utilisateur connecté (protégé)

### Catalogue & Paramètres publics
- `GET /api/products` — Liste paginée avec filtres `?search=&category=&featured=&sort=&page=&limit=`
- `GET /api/products/:id` — Détails d'un produit + produits similaires
- `GET /api/categories` — Liste des catégories avec nombre de produits actifs
- `GET /api/categories/:id` — Détails d'une catégorie
- `GET /api/settings` — Paramètres publics (nom, frais de livraison, devise MAD, contact)
- `GET /api/health` — État de l'API et de la connexion MySQL

### Panier & Commandes (`/api/orders`)
- `POST /api/orders/validate-cart` — Vérifie les prix, stocks et frais de livraison en base de données
- `POST /api/orders` — Crée une commande transactionnelle (protégé)
- `GET /api/orders/my-orders` — Historique des commandes du client connecté (protégé)
- `GET /api/orders/:id` — Détails d'une commande (propriétaire ou admin uniquement)

### Administration (`/api/admin` — protégé `authenticate` + `requireAdmin`)
- `GET /api/admin/stats` — Statistiques globales, commandes récentes, alertes stock faible
- `GET /api/admin/products` — Liste complète des produits (y compris masqués/ruptures)
- `POST /api/admin/products` — Création produit (multipart `image` optionnel)
- `PUT /api/admin/products/:id` — Modification produit
- `DELETE /api/admin/products/:id` — Suppression sécurisée (préserve `order_items`)
- `POST /api/admin/categories` — Création catégorie
- `PUT /api/admin/categories/:id` — Modification catégorie
- `DELETE /api/admin/categories/:id` — Suppression (bloquée si des produits utilisent la catégorie)
- `GET /api/admin/orders` — Liste des commandes (`?status=&search=`)
- `GET /api/admin/orders/:id` — Détails d'une commande
- `PATCH /api/admin/orders/:id/status` — Changement de statut validé côté serveur
- `GET /api/admin/customers` — Liste des clients (`?search=`)
- `GET /api/admin/customers/:id` — Détails d'un client + historique des commandes
- `PUT /api/admin/settings` — Mise à jour des frais de livraison et infos boutique

---

## 8. Scénarios de test recommandés

1. **Parcours Client** : Inscription → Recherche et filtrage catalogue → Consultation fiche produit → Ajout au panier → Ajustement des quantités → Passage de commande (Paiement à la livraison) → Vérification décrémentation du stock et page de confirmation → Consultation `/my-orders` → Déconnexion.
2. **Parcours Admin** : Connexion admin → Vérification des statistiques `/admin` → Ajout/Modification/Suppression d'un produit avec image → Tentative de suppression d'une catégorie utilisée (doit être refusée) → Changement de statut d'une commande → Vérification qu'un client standard reçoit une erreur `403` sur `/api/admin/*`.
3. **Cas d'erreur** : Connexion invalide (`401`), e-mail dupliqué (`409`), quantité supérieure au stock (`400`), panier vide, ID produit inexistant (`404`).
