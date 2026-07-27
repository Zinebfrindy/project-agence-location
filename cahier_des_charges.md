# Cahier des Charges : Système de Gestion de Location de Voitures (Abouelkacim Car Management)

## 1. Présentation du Projet
**Nom du projet :** Abouelkacim Car Management  
**Objectif :** Développer une application web complète (Dashboard) permettant à une agence de location de voitures de gérer l'intégralité de son activité commerciale, de la réservation des véhicules à la facturation, en passant par le suivi de l'état des véhicules et de leur maintenance.

## 2. Utilisateurs Cibles
L'application est destinée aux professionnels de l'agence :
- **Administrateurs / Gérants :** Ont un accès complet à toutes les fonctionnalités, aux statistiques financières et à la gestion des utilisateurs.
- **Agents de location :** Utilisent le système pour créer des contrats, ajouter des clients, enregistrer les paiements et effectuer les états des lieux des véhicules.

## 3. Spécifications Fonctionnelles

### 3.1. Gestion des Véhicules
- Ajout, modification, et suppression de véhicules de la flotte.
- Suivi des détails techniques (Marque, Modèle, Immatriculation, Catégorie, Kilométrage, etc.).
- Gestion de la disponibilité des véhicules.
- Suivi de l'historique des **Assurances** (Date d'expiration, prime, compagnie).
- Suivi de l'historique des **Maintenances** (Vidanges, réparations, coûts).
- Enregistrement des **Dommages** occasionnés avec description et date.

### 3.2. Gestion des Clients et Conducteurs
- Fichier client complet avec historique des locations.
- Informations d'identification : Nom, Prénom, Pièce d'identité, Permis de conduire et date d'expiration, Adresse, Téléphone.
- Possibilité d'associer un **Second Conducteur** à un contrat.

### 3.3. Gestion des Contrats de Location
- Création de contrats avec sélection d'un client, d'un agent et d'un véhicule disponible.
- Sécurisation contre le "double-booking" : Le système empêche la réservation d'un véhicule aux dates où il est déjà loué.
- Saisie détaillée : Date et heure de départ, Date et heure de retour, Lieux de départ/retour.
- Calcul automatique : Durée de la location, Montant HT, TTC (TVA paramétrable), Reste à payer.
- État des contrats : En attente, En cours, Terminé, Annulé.
- Impression des contrats avec un rendu professionnel ("Print Mode").

### 3.4. État des Lieux du Véhicule (Départ / Retour)
- Saisie de l'état du véhicule au moment de la remise au client (Départ) et lors de la restitution (Retour).
- Paramètres évalués : Kilométrage, Niveau de carburant, État des pneus, Carrosserie, Vitres, Intérieur, Présence de roue de secours, Décision de circulation (Apte/Inapte).
- Possibilité d'ajouter des observations générales (chocs, rayures, etc.).

### 3.5. Gestion de la Facturation et des Paiements
- **Factures :** Génération automatique et gestion des factures liées aux contrats. Suivi du montant total, payé et du reste.
- **Paiements :** Saisie des encaissements (Espèces, Carte, Chèque, Virement) associés aux factures.

### 3.6. Tableau de Bord (Dashboard)
- Vue d'ensemble sur l'activité (Véhicules en cours de location, retours prévus).
- KPI financiers : Chiffre d'affaires, taux de recouvrement.
- Alertes : Assurances arrivant à échéance, véhicules nécessitant une maintenance.

## 4. Spécifications Techniques

### 4.1. Architecture Logicielle
L'application repose sur une architecture moderne Client-Serveur séparée.
- **Frontend (Client UI) :** Application Single Page (SPA) développée en **React** (Vite).
- **Backend (API Serveur) :** API RESTful développée en **Node.js** avec **Express**.
- **Base de données :** Base de données relationnelle **MySQL**.

### 4.2. Technologies Utilisées
- **Langages :** JavaScript (ES6+), HTML5, CSS3.
- **Frontend :** 
  - React, React Router (Navigation).
  - Axios (Requêtes HTTP).
  - Tailwind CSS (Styling et design responsive).
  - Date-fns / React-datepicker (Gestion des dates).
  - React Hot Toast (Notifications).
- **Backend :** 
  - Node.js, Express.
  - MySQL2 (Driver de base de données).
  - JSON Web Tokens (JWT) et Bcrypt (Authentification et hachage).

### 4.3. Interface Utilisateur (UI/UX)
- Design moderne, épuré et premium (Inspiration "Glassmorphism" / Mode Clair et Mode Sombre).
- Thème de couleurs professionnel (Bleu Navy, nuances de gris).
- Tableaux de données extensibles permettant de voir les informations liées (ex: afficher les maintenances en déroulant la ligne d'un véhicule).
- Optimisation de l'impression (`@media print`) pour masquer l'interface de navigation et générer des documents A4 propres (couleurs de fond forcées, polices lisibles).

## 5. Sécurité et Performances
- Authentification requise pour l'accès au système.
- Mots de passe chiffrés en base de données (Bcrypt).
- Protection des routes backend par middlewares JWT.
- Paramétrage CORS pour séparer l'hôte de l'API et l'hôte du Frontend.

## 6. Déploiement et Environnement
- Serveur local ou cloud compatible Node.js.
- Variables d'environnement (`.env`) utilisées pour la configuration des ports, secrets JWT et identifiants de base de données.
- Scripts de lancement simultanés (ex: `concurrently`) pour l'environnement de développement.
