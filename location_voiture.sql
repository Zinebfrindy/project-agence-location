-- MySQL dump 10.13  Distrib 8.0.45, for Linux (x86_64)
--
-- Host: localhost    Database: location_voiture
-- ------------------------------------------------------
-- Server version	8.0.45-0ubuntu0.24.04.1

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `Assurance`
--

DROP TABLE IF EXISTS `Assurance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Assurance` (
  `Num_police` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Compagnie` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Type_couverture` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Ex: Tous risques, Tiers, Vol/Incendie',
  `Montant_couverture` decimal(14,2) NOT NULL,
  `Date_deb` date NOT NULL,
  `Date_fin` date NOT NULL,
  `Id_veh` int unsigned NOT NULL,
  PRIMARY KEY (`Num_police`),
  KEY `idx_assur_veh` (`Id_veh`),
  CONSTRAINT `fk_assur_veh` FOREIGN KEY (`Id_veh`) REFERENCES `Vehicule` (`Id_veh`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Polices d assurance des véhicules du parc (couverture, validité, compagnie)';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Assurance`
--

LOCK TABLES `Assurance` WRITE;
/*!40000 ALTER TABLE `Assurance` DISABLE KEYS */;
INSERT INTO `Assurance` VALUES ('POL-2025-0001','AXA Maroc','Tous risques',500000.00,'2025-01-01','2026-12-31',1),('POL-2025-0002','Wafa Assurance','Tous risques',500000.00,'2025-01-01','2026-12-31',2),('POL-2025-0003','RMA Assurances','Tous risques',600000.00,'2025-03-01','2027-02-28',3),('POL-2025-0004','Saham Assurance','Tous risques',700000.00,'2025-06-01','2027-05-31',4),('POL-2025-0005','Atlanta Assurance','Luxe / Tous risques',1200000.00,'2025-01-15','2026-12-31',5),('POL-2025-0006','Mutuelle Centrale','Tiers étendu',400000.00,'2025-04-01','2027-03-31',6),('POL-2025-0007','AXA Maroc','Tous risques',650000.00,'2025-07-01','2027-06-30',7),('POL-2026-001','AXA','Tous risques',1000000.00,'2026-01-01','2026-12-31',8),('POL-2026-002','Saham','Tiers',500000.00,'2026-02-15','2027-02-14',9),('POL-2026-003','Wafa Assurance','Tous risques',1200000.00,'2026-03-10','2027-03-09',10),('POL-2026-004','RMA','Tous risques',1500000.00,'2026-01-05','2027-01-04',11),('POL-2026-005','Sanlam','Tous risques',1300000.00,'2025-08-12','2026-08-11',12),('POL-2026-006','AXA','Luxe',2500000.00,'2025-11-25','2026-11-24',13);
/*!40000 ALTER TABLE `Assurance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Categorie_vehicule`
--

DROP TABLE IF EXISTS `Categorie_vehicule`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Categorie_vehicule` (
  `Ref_cat` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Nom` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Prix_jours` decimal(10,2) NOT NULL,
  PRIMARY KEY (`Ref_cat`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Catégories de véhicules (économique, SUV, luxe…) et leur tarif journalier';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Categorie_vehicule`
--

LOCK TABLES `Categorie_vehicule` WRITE;
/*!40000 ALTER TABLE `Categorie_vehicule` DISABLE KEYS */;
INSERT INTO `Categorie_vehicule` VALUES ('CAT1','Compacte',250.00),('CAT2','Familiale',400.00),('CAT3','4x4',600.00),('CAT4','Minibus',800.00),('CAT5','Luxe',1200.00),('COM','Confort',300.00),('ECO','Économique',250.00),('LUX','Luxe',900.00),('SUV','SUV / 4x4',600.00),('UTI','Utilitaire',350.00);
/*!40000 ALTER TABLE `Categorie_vehicule` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Client`
--

DROP TABLE IF EXISTS `Client`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Client` (
  `Id_client` int unsigned NOT NULL AUTO_INCREMENT,
  `Nom` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Prenom` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Date_naiss` date NOT NULL,
  `Tel` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Adresse` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Num_piece` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Type_piece` enum('CIN','Passeport','Carte_sejour') COLLATE utf8mb4_unicode_ci NOT NULL,
  `Num_permis` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Date_exp_permis` date NOT NULL,
  PRIMARY KEY (`Id_client`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Dossier client : identité, coordonnées et permis de conduire';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Client`
--

LOCK TABLES `Client` WRITE;
/*!40000 ALTER TABLE `Client` DISABLE KEYS */;
INSERT INTO `Client` VALUES (1,'Moussaoui','Amine','1988-06-12','0661234567','12 Rue Ibn Battouta, Casablanca','AB123456','CIN','P-20-88-001','2028-06-12'),(2,'Benkirane','Loubna','1993-11-03','0662345678','45 Av. Mohammed V, Rabat','CD789012','CIN','P-20-93-002','2027-11-03'),(3,'El Fassi','Rachid','1980-03-25','0663456789','7 Boulevard Zerktouni, Marrakech','PA9876543','Passeport','P-20-80-003','2026-03-25'),(4,'Chraibi','Nadia','1995-08-17','0664567890','33 Rue Allal Ben Abdellah, Fès','EF345678','CIN','P-20-95-004','2029-08-17'),(5,'Hajji','Karim','1975-12-30','0665678901','22 Rue de la Médina, Tanger','GH901234','CIN','P-20-75-005','2025-12-30'),(6,'Bernoussi','Ilham','1990-05-08','0666789012','8 Rue Al Wahda, Agadir','IJ567890','CIN','P-20-90-006','2030-05-08'),(7,'kiram','marwane','2026-04-09','0767731488','hello','wa334455','CIN','4443333','2026-04-18'),(9,'El Amrani','Youssef','1985-04-12','0601020304','12 Rue des Fleurs, Casablanca','A123456','CIN','P123456','2030-05-15'),(10,'Benali','Sara','1990-08-25','0611223344','45 Avenue Hassan II, Rabat','B987654','CIN','P987654','2028-11-20'),(11,'Dupont','Jean','1978-02-03','+33612345678','Paris, France','PASS1234','Passeport','FR123456','2029-01-10'),(12,'Lahlou','Mehdi','1995-12-30','0622334455','Quartier Gauthier, Casablanca','C456789','CIN','P456789','2032-09-05'),(13,'Chraibi','Kenza','1988-06-18','0633445566','Marrakech','D741852','CIN','P741852','2027-04-12'),(14,'Tazi','Omar','1982-11-05','0644556677','Fès','E963258','CIN','P963258','2031-10-30'),(15,'Smith','John','1975-09-14','+447911123456','London, UK','PASS5678','Passeport','UK987654','2026-08-25'),(16,'Ziani','Fatima','1992-03-22','0655667788','Tanger','F159357','CIN','P159357','2033-02-15'),(17,'Mansouri','Amine','1989-07-09','0666778899','Agadir','G258147','CIN','P258147','2029-06-18'),(18,'Bennani','Salma','1994-01-15','0677889900','Rabat','H369258','CIN','P369258','2034-12-01'),(19,'kiram','marwane','2026-04-18','0767731476','jj','WA308482','CIN','WA308482','2026-04-29');
/*!40000 ALTER TABLE `Client` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Contrat`
--

DROP TABLE IF EXISTS `Contrat`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Contrat` (
  `Num_cont` int unsigned NOT NULL AUTO_INCREMENT,
  `Date_dep` date NOT NULL COMMENT 'Date de départ',
  `H_dep` time NOT NULL COMMENT 'Heure de départ',
  `Lieu_dep` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Lieu de prise en charge',
  `Date_rtr` date NOT NULL COMMENT 'Date de retour prévue',
  `H_rtr` time NOT NULL COMMENT 'Heure de retour prévue',
  `Lieu_rtr` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Lieu de restitution',
  `Km_auto` int unsigned NOT NULL DEFAULT '0' COMMENT 'Kilométrage au départ',
  `Duree` smallint unsigned NOT NULL COMMENT 'Durée en jours',
  `Montant_ht` decimal(12,2) NOT NULL,
  `TVA` decimal(5,2) NOT NULL DEFAULT '20.00',
  `TTC` decimal(12,2) NOT NULL,
  `Avance` decimal(12,2) NOT NULL DEFAULT '0.00',
  `Reste` decimal(12,2) NOT NULL DEFAULT '0.00',
  `Obs_dep` text COLLATE utf8mb4_unicode_ci COMMENT 'Observations au départ',
  `Obs_rtr` text COLLATE utf8mb4_unicode_ci COMMENT 'Observations au retour',
  `Statut` enum('En_cours','Terminé','Annulé','En_attente') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'En_attente',
  `Id_user` int unsigned NOT NULL,
  `Id_client` int unsigned NOT NULL,
  `Id_veh` int unsigned NOT NULL,
  `Id_second` int unsigned DEFAULT NULL,
  PRIMARY KEY (`Num_cont`),
  KEY `idx_cont_user` (`Id_user`),
  KEY `idx_cont_client` (`Id_client`),
  KEY `idx_cont_veh` (`Id_veh`),
  KEY `idx_cont_second` (`Id_second`),
  CONSTRAINT `fk_cont_client` FOREIGN KEY (`Id_client`) REFERENCES `Client` (`Id_client`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_cont_second` FOREIGN KEY (`Id_second`) REFERENCES `Second_conducteur` (`Id_second`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_cont_user` FOREIGN KEY (`Id_user`) REFERENCES `Utilisateur` (`Id_user`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_cont_veh` FOREIGN KEY (`Id_veh`) REFERENCES `Vehicule` (`Id_veh`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Contrat de location : conditions financières, dates, lieux et parties prenantes';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Contrat`
--

LOCK TABLES `Contrat` WRITE;
/*!40000 ALTER TABLE `Contrat` DISABLE KEYS */;
INSERT INTO `Contrat` VALUES (1,'2026-01-05','09:00:00','Casablanca Agence Centre','2026-01-10','09:00:00','Casablanca Agence Centre',42000,5,1250.00,20.00,1500.00,500.00,1000.00,'RAS','Retour en bon état','Terminé',2,1,1,1),(2,'2026-01-15','10:30:00','Rabat Agence','2026-01-18','10:30:00','Rabat Agence',55000,3,1200.00,20.00,1440.00,300.00,1140.00,'Légère rayure côté passager',NULL,'Terminé',2,2,3,NULL),(3,'2026-02-01','08:00:00','Marrakech Aéroport','2026-02-08','08:00:00','Marrakech Aéroport',18000,7,4200.00,20.00,5040.00,2000.00,3040.00,'Plein carburant',NULL,'En_cours',4,3,4,2),(4,'2026-02-14','14:00:00','Casablanca Agence Centre','2026-02-16','14:00:00','Casablanca Agence Centre',62000,2,1800.00,20.00,2160.00,2160.00,0.00,'RAS','RAS','Terminé',2,4,5,NULL),(5,'2026-03-01','07:30:00','Tanger Port','2026-03-04','07:30:00','Tanger Port',30000,3,750.00,20.00,900.00,200.00,700.00,'Petit choc pare-chocs avant',NULL,'En_cours',4,5,2,3),(10,'2026-04-30','08:00:00','Nouaceur - Casablanca','2026-05-02','08:00:00','f',0,2,500.00,20.00,600.00,0.00,600.00,NULL,NULL,'En_cours',5,7,7,5),(11,'2026-05-03','08:00:00','Nouaceur - Casablanca','2026-05-04','08:00:00','Tanger Port',0,1,250.00,20.00,300.00,0.00,300.00,NULL,NULL,'En_cours',5,7,7,NULL),(12,'2026-04-20','09:00:00','Agence Centre','2026-04-25','18:00:00','Aéroport',1000,5,1250.00,20.00,1500.00,500.00,1000.00,'RAS','RAS','Terminé',1,9,8,NULL),(13,'2026-05-01','10:00:00','Agence Centre','2026-05-10','10:00:00','Agence Centre',2000,9,3600.00,20.00,4320.00,1000.00,3320.00,'Petite rayure porte arriere',NULL,'En_cours',1,10,12,NULL),(14,'2026-05-05','08:00:00','Nouaceur - Casablanca','2026-05-11','08:00:00','jj',0,6,1500.00,20.00,1800.00,0.00,1800.00,NULL,NULL,'En_cours',5,18,7,6),(15,'2026-05-12','08:00:00','Nouaceur - Casablanca','2026-05-14','08:00:00','d',0,2,500.00,20.00,600.00,0.00,600.00,NULL,NULL,'En_cours',4,16,7,NULL),(16,'2026-05-15','08:00:00','Nouaceur - Casablanca','2026-05-20','08:00:00','d',0,5,1250.00,20.00,1500.00,0.00,1500.00,NULL,NULL,'En_cours',5,18,7,NULL);
/*!40000 ALTER TABLE `Contrat` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Dommage`
--

DROP TABLE IF EXISTS `Dommage`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Dommage` (
  `Id_dmg` int unsigned NOT NULL AUTO_INCREMENT,
  `Date` date NOT NULL,
  `Type` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Ex: Rayure, Choc, Bris de glace',
  `Description` text COLLATE utf8mb4_unicode_ci,
  `Estimation_frais` decimal(10,2) NOT NULL DEFAULT '0.00',
  `Id_veh` int unsigned NOT NULL,
  PRIMARY KEY (`Id_dmg`),
  KEY `idx_dmg_veh` (`Id_veh`),
  CONSTRAINT `fk_dmg_veh` FOREIGN KEY (`Id_veh`) REFERENCES `Vehicule` (`Id_veh`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Enregistrement des dommages constatés sur les véhicules du parc';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Dommage`
--

LOCK TABLES `Dommage` WRITE;
/*!40000 ALTER TABLE `Dommage` DISABLE KEYS */;
INSERT INTO `Dommage` VALUES (1,'2026-01-18','Rayure','Rayure longitudinale portière arrière droite',350.00,3),(2,'2026-02-10','Choc','Choc pare-chocs avant, déformation légère',890.00,2),(3,'2026-03-04','Bris de glace','Fissure vitre conducteur',650.00,7),(4,'2026-03-17','Intérieur','Tache indélébile siège passager avant',200.00,1),(5,'2026-04-01','Jante','Jante avant gauche voilée',750.00,4),(6,'2026-02-10','Rayure','Rayure sur la porte gauche',500.00,8),(7,'2026-03-05','Choc','Pare-choc arrière fissuré',1200.00,10),(8,'2026-04-12','Vitre brisée','Rétroviseur droit cassé',800.00,12),(9,'2026-04-25','Tache','Tache sur le siège conducteur',200.00,15);
/*!40000 ALTER TABLE `Dommage` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Etat_vehicule`
--

DROP TABLE IF EXISTS `Etat_vehicule`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Etat_vehicule` (
  `Id_etat` int unsigned NOT NULL AUTO_INCREMENT,
  `Type_etat` enum('Départ','Retour') COLLATE utf8mb4_unicode_ci NOT NULL,
  `Km` int unsigned NOT NULL,
  `Niveau_carburant` enum('Vide','1/4','1/2','3/4','Plein') COLLATE utf8mb4_unicode_ci NOT NULL,
  `Etat_pneus` enum('Bon','Moyen','Mauvais') COLLATE utf8mb4_unicode_ci NOT NULL,
  `Roue_secours` tinyint(1) NOT NULL DEFAULT '1' COMMENT '1=Présente, 0=Absente',
  `Decision_circulation` enum('Apte','Inapte') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Apte',
  `Observation` text COLLATE utf8mb4_unicode_ci,
  `Num_cont` int unsigned NOT NULL,
  `Carrosserie` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT 'Bon',
  `Vitres` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT 'Bon',
  `Interieur` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT 'Bon',
  PRIMARY KEY (`Id_etat`),
  KEY `idx_etat_cont` (`Num_cont`),
  CONSTRAINT `fk_etat_cont` FOREIGN KEY (`Num_cont`) REFERENCES `Contrat` (`Num_cont`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Fiche d état technique du véhicule au départ et au retour de location';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Etat_vehicule`
--

LOCK TABLES `Etat_vehicule` WRITE;
/*!40000 ALTER TABLE `Etat_vehicule` DISABLE KEYS */;
INSERT INTO `Etat_vehicule` VALUES (1,'Départ',42000,'Plein','Bon',1,'Apte','Véhicule propre, aucun dommage.',1,'Bon','Bon','Bon'),(2,'Retour',42750,'3/4','Bon',1,'Apte','Retour en parfait état.',1,'Bon','Bon','Bon'),(3,'Départ',55000,'3/4','Bon',1,'Apte','Légère rayure côté passager notée.',2,'Bon','Bon','Bon'),(4,'Départ',18000,'Plein','Bon',1,'Apte','RAS, véhicule neuf.',3,'Bon','Bon','Bon'),(5,'Départ',62000,'Plein','Bon',1,'Apte','Quelques traces d usage normales.',4,'Bon','Bon','Bon'),(6,'Retour',62380,'Plein','Bon',1,'Apte','Restitué propre et à temps.',4,'Bon','Bon','Bon'),(7,'Départ',30000,'1/2','Moyen',1,'Apte','Choc léger pare-chocs avant signalé.',5,'Bon','Bon','Bon'),(12,'Départ',0,'Plein','Bon',1,'Apte',NULL,10,'Bon','Bon','Bon'),(13,'Départ',0,'Plein','Bon',1,'Apte',NULL,11,'Bon','Bon','Bon'),(14,'Départ',0,'Plein','Bon',1,'Apte',NULL,14,'Bon','Bon','Bon'),(15,'Départ',0,'Plein','Bon',1,'Apte',NULL,15,'Bon','Bon','Bon'),(16,'Départ',0,'Plein','Bon',1,'Apte',NULL,16,'Bon','Bon','Bon');
/*!40000 ALTER TABLE `Etat_vehicule` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Facture`
--

DROP TABLE IF EXISTS `Facture`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Facture` (
  `Num_fact` int unsigned NOT NULL AUTO_INCREMENT,
  `Date_emission` date NOT NULL,
  `Montant_ht` decimal(12,2) NOT NULL,
  `TVA` decimal(5,2) NOT NULL DEFAULT '20.00',
  `TTC` decimal(12,2) NOT NULL,
  `Num_cont` int unsigned NOT NULL,
  PRIMARY KEY (`Num_fact`),
  KEY `idx_fact_cont` (`Num_cont`),
  CONSTRAINT `fk_fact_cont` FOREIGN KEY (`Num_cont`) REFERENCES `Contrat` (`Num_cont`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Factures comptables émises pour les contrats de location';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Facture`
--

LOCK TABLES `Facture` WRITE;
/*!40000 ALTER TABLE `Facture` DISABLE KEYS */;
INSERT INTO `Facture` VALUES (1,'2026-01-10',1250.00,20.00,1500.00,1),(2,'2026-01-18',1200.00,20.00,1440.00,2),(3,'2026-02-16',1800.00,20.00,2160.00,4),(5,'2026-02-08',4200.00,20.00,5040.00,3),(7,'2026-04-25',1250.00,20.00,1500.00,12);
/*!40000 ALTER TABLE `Facture` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Maintenance`
--

DROP TABLE IF EXISTS `Maintenance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Maintenance` (
  `Id_maint` int unsigned NOT NULL AUTO_INCREMENT,
  `Type_intervention` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Description` text COLLATE utf8mb4_unicode_ci,
  `Date_deb` date NOT NULL,
  `Date_fin` date DEFAULT NULL,
  `Cout` decimal(10,2) NOT NULL DEFAULT '0.00',
  `Statut` enum('Planifiée','En_cours','Terminée','Annulée') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Planifiée',
  `Id_veh` int unsigned NOT NULL,
  PRIMARY KEY (`Id_maint`),
  KEY `idx_maint_veh` (`Id_veh`),
  CONSTRAINT `fk_maint_veh` FOREIGN KEY (`Id_veh`) REFERENCES `Vehicule` (`Id_veh`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Interventions de maintenance préventive ou corrective sur les véhicules';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Maintenance`
--

LOCK TABLES `Maintenance` WRITE;
/*!40000 ALTER TABLE `Maintenance` DISABLE KEYS */;
INSERT INTO `Maintenance` VALUES (1,'Vidange huile','Vidange + filtre huile 10W40','2026-01-20','2026-01-20',450.00,'Terminée',1),(2,'Revision 50 000 km','Revision complète : filtres, bougies','2026-02-05','2026-02-06',1800.00,'Terminée',3),(3,'Remplacement pneus','4 pneus Michelin Energy Saver','2026-02-15','2026-02-15',2400.00,'Terminée',4),(4,'Reparation pare-chocs','Remplacement pare-chocs avant','2026-03-10',NULL,890.00,'En_cours',2),(5,'Controle climatisation','Recharge gaz R134a + filtre habitacle','2026-03-20',NULL,320.00,'Planifiée',5),(6,'Vidange huile','Vidange + filtre air','2026-04-01',NULL,480.00,'Planifiée',6),(7,'Vidange','Vidange huile moteur et filtres','2026-04-10','2026-04-10',650.00,'Terminée',8),(8,'Plaquettes de frein','Remplacement plaquettes avant','2026-04-15','2026-04-15',800.00,'Terminée',10),(9,'Révision générale','Révision 50000km','2026-04-28',NULL,1500.00,'En_cours',12),(10,'Pneus','Changement 2 pneus avant','2026-05-05',NULL,2400.00,'Planifiée',14),(11,'Climatisation','Recharge gaz','2026-03-20','2026-03-21',400.00,'Terminée',9);
/*!40000 ALTER TABLE `Maintenance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Paiement`
--

DROP TABLE IF EXISTS `Paiement`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Paiement` (
  `Num_paie` int unsigned NOT NULL AUTO_INCREMENT,
  `Montant` decimal(12,2) NOT NULL,
  `Mode_paiement` enum('Espèces','Carte_bancaire','Virement','Chèque') COLLATE utf8mb4_unicode_ci NOT NULL,
  `Date_paiement` date NOT NULL,
  `Quittance` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Numéro de quittance / ticket',
  `Num_cont` int unsigned NOT NULL,
  PRIMARY KEY (`Num_paie`),
  KEY `idx_paie_cont` (`Num_cont`),
  CONSTRAINT `fk_paie_cont` FOREIGN KEY (`Num_cont`) REFERENCES `Contrat` (`Num_cont`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Paiements associés à un contrat de location (avances, soldes…)';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Paiement`
--

LOCK TABLES `Paiement` WRITE;
/*!40000 ALTER TABLE `Paiement` DISABLE KEYS */;
INSERT INTO `Paiement` VALUES (1,500.00,'Espèces','2026-01-05','QT-2026-001',1),(2,1000.00,'Carte_bancaire','2026-01-10','QT-2026-002',1),(3,300.00,'Espèces','2026-01-15','QT-2026-003',2),(4,1140.00,'Virement','2026-01-18','QT-2026-004',2),(5,2000.00,'Carte_bancaire','2026-02-01','QT-2026-005',3),(6,2160.00,'Chèque','2026-02-14','QT-2026-006',4),(7,200.00,'Espèces','2026-03-01','QT-2026-007',5),(9,500.00,'Espèces','2026-04-20','Q-2026-001',12),(10,1000.00,'Carte_bancaire','2026-04-25','Q-2026-002',12),(11,1000.00,'Virement','2026-05-01','Q-2026-003',13);
/*!40000 ALTER TABLE `Paiement` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Second_conducteur`
--

DROP TABLE IF EXISTS `Second_conducteur`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Second_conducteur` (
  `Id_second` int unsigned NOT NULL AUTO_INCREMENT,
  `Nom` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Prenom` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Date_naiss` date NOT NULL,
  `Num_piece` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Type_piece` enum('CIN','Passeport','Carte_sejour') COLLATE utf8mb4_unicode_ci NOT NULL,
  `Num_permis` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Date_exp_permis` date NOT NULL,
  `Tel` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Adresse` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`Id_second`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Conducteur additionnel autorisé sur le contrat de location';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Second_conducteur`
--

LOCK TABLES `Second_conducteur` WRITE;
/*!40000 ALTER TABLE `Second_conducteur` DISABLE KEYS */;
INSERT INTO `Second_conducteur` VALUES (1,'Lahmidi','Saad','1991-04-18','KL112233','CIN','S-20-91-001','2028-04-18','0671234567','5 Rue des Orangers, Casablanca'),(2,'Bouchta','Zineb','1986-09-22','MN445566','CIN','S-20-86-002','2026-09-22','0672345678','19 Av. Hassan II, Rabat'),(3,'El Idrissi','Omar','1983-01-11','OQ778899','CIN','S-20-83-003','2027-01-11','0673456789','3 Bd. Anfa, Casablanca'),(4,'Sabiri','Meriem','1997-07-05','PQ001122','CIN','S-20-97-004','2029-07-05','0674567890','10 Rue Tarik, Tanger'),(5,'Guessous','Anas','1978-12-15','XY334455','Passeport','S-20-78-005','2025-12-15','0675678901','8 Derb Sidi Ali, Fès'),(6,'Saidi','Khalid','1987-10-12','S112233','CIN','P112233','2029-05-15','0688997766','Casablanca'),(7,'Ouazzani','Nadia','1992-04-05','O998877','CIN','P998877','2030-01-20','0699887766','Rabat');
/*!40000 ALTER TABLE `Second_conducteur` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Utilisateur`
--

DROP TABLE IF EXISTS `Utilisateur`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Utilisateur` (
  `Id_user` int unsigned NOT NULL AUTO_INCREMENT,
  `Nom` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Prenom` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Role` enum('Admin','Agent','Comptable','Responsable') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Agent',
  `Statut` enum('Actif','Inactif','Suspendu') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Actif',
  `Email` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Username` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Date_create` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Password` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`Id_user`),
  UNIQUE KEY `Email` (`Email`),
  UNIQUE KEY `Username` (`Username`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Comptes des utilisateurs internes (employés, admins, etc.)';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Utilisateur`
--

LOCK TABLES `Utilisateur` WRITE;
/*!40000 ALTER TABLE `Utilisateur` DISABLE KEYS */;
INSERT INTO `Utilisateur` VALUES (1,'Benali','Karima','Admin','Actif','karima.benali@locationvoiture.ma','kbenali','2024-01-15 08:00:00',NULL),(2,'Tazi','Youssef','Agent','Inactif','youssef.tazi@locationvoiture.ma','ytazi','2024-02-01 09:30:00',NULL),(4,'Ouali','Hassan','Responsable','Inactif','hassan.ouali@locationvoiture.ma','houali','2024-03-05 08:45:00',NULL),(5,'Radi','Fatima','Agent','Inactif','fatima.radi@locationvoiture.ma','fradi','2024-04-20 11:00:00',NULL),(6,'Frindy','Mademoiselle Zineb','Admin','Actif','zineb@locationvoiture.ma','zineb','2026-05-01 23:40:54','$2a$10$c.mzgXllwNKuAz.HXYfIzuqRd.olcO/w8xpScPFt1TRsqLJWaeE7i');
/*!40000 ALTER TABLE `Utilisateur` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Vehicule`
--

DROP TABLE IF EXISTS `Vehicule`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Vehicule` (
  `Id_veh` int unsigned NOT NULL AUTO_INCREMENT,
  `Immatr` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Numéro d immatriculation',
  `Marque` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Modele` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Couleur` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Ref_cat` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`Id_veh`),
  UNIQUE KEY `Immatr` (`Immatr`),
  KEY `idx_veh_ref_cat` (`Ref_cat`),
  CONSTRAINT `fk_veh_cat` FOREIGN KEY (`Ref_cat`) REFERENCES `Categorie_vehicule` (`Ref_cat`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Parc de véhicules disponibles, rattachés à une catégorie tarifaire';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Vehicule`
--

LOCK TABLES `Vehicule` WRITE;
/*!40000 ALTER TABLE `Vehicule` DISABLE KEYS */;
INSERT INTO `Vehicule` VALUES (1,'12-A-3456','Dacia','Sandero','Blanc','ECO'),(2,'34-B-7890','Renault','Clio','Gris','ECO'),(3,'56-C-1122','Volkswagen','Golf','Noir','COM'),(4,'78-D-3344','Toyota','RAV4','Bleu','SUV'),(5,'90-E-5566','BMW','Série 5','Noir','LUX'),(6,'11-F-7788','Ford','Transit','Blanc','UTI'),(7,'22-G-9900','Peugeot','3008','Rouge','ECO'),(8,'1234-A-50','Renault','Clio 5','Gris','CAT1'),(9,'5678-B-60','Peugeot','208','Blanc','CAT1'),(10,'9012-C-40','Dacia','Duster','Noir','CAT3'),(11,'3456-D-30','Hyundai','Tucson','Bleu','CAT3'),(12,'7890-E-20','Volkswagen','Golf 8','Rouge','CAT2'),(13,'2345-F-10','Mercedes','Classe C','Noir','CAT5'),(14,'6789-G-50','Ford','Fiesta','Blanc','CAT1'),(15,'0123-H-60','Kia','Sportage','Gris','CAT3'),(16,'4567-I-40','Toyota','Yaris','Rouge','CAT1'),(17,'8901-J-30','BMW','Série 3','Bleu','CAT5');
/*!40000 ALTER TABLE `Vehicule` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-05-02  1:41:48
