-- Seed Data for Abouelkacim Car Management

-- 1. Categories
INSERT IGNORE INTO Categorie_vehicule (Nom, Description) VALUES
('Compacte', 'Voiture compacte économique'),
('Familiale', 'Spacieuse pour les familles'),
('4x4', 'Véhicule tout terrain'),
('Minibus', 'Transport de groupes'),
('Sportive', 'Haute performance');

-- 2. Clients
INSERT IGNORE INTO Client (Nom, Prenom, Date_naiss, Num_piece, Type_piece, Num_permis, Date_exp_permis, Tel, Email, Adresse, Nationalite, Date_inscription, Statut) VALUES
('El Amrani', 'Youssef', '1985-04-12', 'A123456', 'CIN', 'P123456', '2030-05-15', '0601020304', 'youssef.amrani@email.com', '12 Rue des Fleurs, Casablanca', 'Marocaine', CURDATE(), 'Actif'),
('Benali', 'Sara', '1990-08-25', 'B987654', 'CIN', 'P987654', '2028-11-20', '0611223344', 'sara.benali@email.com', '45 Avenue Hassan II, Rabat', 'Marocaine', CURDATE(), 'Actif'),
('Dupont', 'Jean', '1978-02-03', 'PASS1234', 'Passeport', 'FR123456', '2029-01-10', '+33612345678', 'jean.dupont@email.fr', 'Paris, France', 'Française', CURDATE(), 'Actif'),
('Lahlou', 'Mehdi', '1995-12-30', 'C456789', 'CIN', 'P456789', '2032-09-05', '0622334455', 'mehdi.lahlou@email.com', 'Quartier Gauthier, Casablanca', 'Marocaine', CURDATE(), 'Actif'),
('Chraibi', 'Kenza', '1988-06-18', 'D741852', 'CIN', 'P741852', '2027-04-12', '0633445566', 'kenza.chraibi@email.com', 'Marrakech', 'Marocaine', CURDATE(), 'Actif'),
('Tazi', 'Omar', '1982-11-05', 'E963258', 'CIN', 'P963258', '2031-10-30', '0644556677', 'omar.tazi@email.com', 'Fès', 'Marocaine', CURDATE(), 'Actif'),
('Smith', 'John', '1975-09-14', 'PASS5678', 'Passeport', 'UK987654', '2026-08-25', '+447911123456', 'john.smith@email.uk', 'London, UK', 'Britannique', CURDATE(), 'Actif'),
('Ziani', 'Fatima', '1992-03-22', 'F159357', 'CIN', 'P159357', '2033-02-15', '0655667788', 'fatima.ziani@email.com', 'Tanger', 'Marocaine', CURDATE(), 'Actif'),
('Mansouri', 'Amine', '1989-07-09', 'G258147', 'CIN', 'P258147', '2029-06-18', '0666778899', 'amine.mansouri@email.com', 'Agadir', 'Marocaine', CURDATE(), 'Actif'),
('Bennani', 'Salma', '1994-01-15', 'H369258', 'CIN', 'P369258', '2034-12-01', '0677889900', 'salma.bennani@email.com', 'Rabat', 'Marocaine', CURDATE(), 'Actif');

-- We need to get the IDs for categories to insert vehicles.
-- Let's just use subqueries to get category IDs safely.

-- 3. Vehicules
INSERT IGNORE INTO Vehicule (Immatr, Marque, Modele, Annee, Couleur, Carburant, Transmission, Km_actuel, Date_achat, Prix_achat, Tarif_jour, Statut, Id_cat) VALUES
('1234-A-50', 'Renault', 'Clio 5', 2022, 'Gris', 'Diesel', 'Manuelle', 45000, '2022-01-15', 180000, 250, 'Disponible', (SELECT Id_cat FROM Categorie_vehicule LIMIT 1 OFFSET 0)),
('5678-B-60', 'Peugeot', '208', 2023, 'Blanc', 'Essence', 'Automatique', 25000, '2023-03-10', 210000, 300, 'Disponible', (SELECT Id_cat FROM Categorie_vehicule LIMIT 1 OFFSET 0)),
('9012-C-40', 'Dacia', 'Duster', 2021, 'Noir', 'Diesel', 'Manuelle', 85000, '2021-06-20', 190000, 350, 'En_location', (SELECT Id_cat FROM Categorie_vehicule LIMIT 1 OFFSET 2)),
('3456-D-30', 'Hyundai', 'Tucson', 2024, 'Bleu', 'Hybride', 'Automatique', 12000, '2024-01-05', 380000, 600, 'Disponible', (SELECT Id_cat FROM Categorie_vehicule LIMIT 1 OFFSET 2)),
('7890-E-20', 'Volkswagen', 'Golf 8', 2022, 'Rouge', 'Diesel', 'Automatique', 55000, '2022-08-12', 320000, 450, 'En_maintenance', (SELECT Id_cat FROM Categorie_vehicule LIMIT 1 OFFSET 1)),
('2345-F-10', 'Mercedes', 'Classe C', 2023, 'Noir', 'Diesel', 'Automatique', 30000, '2023-11-25', 650000, 1200, 'Disponible', (SELECT Id_cat FROM Categorie_vehicule LIMIT 1 OFFSET 4)),
('6789-G-50', 'Ford', 'Fiesta', 2020, 'Blanc', 'Essence', 'Manuelle', 95000, '2020-02-14', 160000, 200, 'Disponible', (SELECT Id_cat FROM Categorie_vehicule LIMIT 1 OFFSET 0)),
('0123-H-60', 'Kia', 'Sportage', 2023, 'Gris', 'Diesel', 'Automatique', 22000, '2023-05-30', 350000, 550, 'Disponible', (SELECT Id_cat FROM Categorie_vehicule LIMIT 1 OFFSET 2)),
('4567-I-40', 'Toyota', 'Yaris', 2021, 'Rouge', 'Hybride', 'Automatique', 48000, '2021-09-18', 230000, 280, 'En_location', (SELECT Id_cat FROM Categorie_vehicule LIMIT 1 OFFSET 0)),
('8901-J-30', 'BMW', 'Série 3', 2024, 'Bleu', 'Diesel', 'Automatique', 8000, '2024-02-20', 700000, 1300, 'Disponible', (SELECT Id_cat FROM Categorie_vehicule LIMIT 1 OFFSET 4));

-- 4. Assurances (for some of the new cars)
INSERT IGNORE INTO Assurance (Num_police, Compagnie, Type_couverture, Montant_couverture, Date_deb, Date_fin, Id_veh) VALUES
('POL-2026-001', 'AXA', 'Tous risques', 1000000, '2026-01-01', '2026-12-31', (SELECT Id_veh FROM Vehicule WHERE Immatr='1234-A-50')),
('POL-2026-002', 'Saham', 'Tiers', 500000, '2026-02-15', '2027-02-14', (SELECT Id_veh FROM Vehicule WHERE Immatr='5678-B-60')),
('POL-2026-003', 'Wafa Assurance', 'Tous risques', 1200000, '2026-03-10', '2027-03-09', (SELECT Id_veh FROM Vehicule WHERE Immatr='9012-C-40')),
('POL-2026-004', 'RMA', 'Tous risques', 1500000, '2026-01-05', '2027-01-04', (SELECT Id_veh FROM Vehicule WHERE Immatr='3456-D-30')),
('POL-2026-005', 'Sanlam', 'Tous risques', 1300000, '2025-08-12', '2026-08-11', (SELECT Id_veh FROM Vehicule WHERE Immatr='7890-E-20')),
('POL-2026-006', 'AXA', 'Luxe', 2500000, '2025-11-25', '2026-11-24', (SELECT Id_veh FROM Vehicule WHERE Immatr='2345-F-10'));

-- 5. Maintenances
INSERT IGNORE INTO Maintenance (Type_intervention, Description, Date_deb, Date_fin, Cout, Statut, Id_veh) VALUES
('Vidange', 'Vidange huile moteur et filtres', '2026-04-10', '2026-04-10', 650, 'Terminée', (SELECT Id_veh FROM Vehicule WHERE Immatr='1234-A-50')),
('Plaquettes de frein', 'Remplacement plaquettes avant', '2026-04-15', '2026-04-15', 800, 'Terminée', (SELECT Id_veh FROM Vehicule WHERE Immatr='9012-C-40')),
('Révision générale', 'Révision 50000km', '2026-04-28', NULL, 1500, 'En_cours', (SELECT Id_veh FROM Vehicule WHERE Immatr='7890-E-20')),
('Pneus', 'Changement 2 pneus avant', '2026-05-05', NULL, 2400, 'Planifiée', (SELECT Id_veh FROM Vehicule WHERE Immatr='6789-G-50')),
('Climatisation', 'Recharge gaz', '2026-03-20', '2026-03-21', 400, 'Terminée', (SELECT Id_veh FROM Vehicule WHERE Immatr='5678-B-60'));

-- 6. Dommages
INSERT IGNORE INTO Dommage (Date, Type, Description, Estimation_frais, Id_veh) VALUES
('2026-02-10', 'Rayure', 'Rayure sur la porte gauche', 500, (SELECT Id_veh FROM Vehicule WHERE Immatr='1234-A-50')),
('2026-03-05', 'Choc', 'Pare-choc arrière fissuré', 1200, (SELECT Id_veh FROM Vehicule WHERE Immatr='9012-C-40')),
('2026-04-12', 'Vitre brisée', 'Rétroviseur droit cassé', 800, (SELECT Id_veh FROM Vehicule WHERE Immatr='7890-E-20')),
('2026-04-25', 'Tache', 'Tache sur le siège conducteur', 200, (SELECT Id_veh FROM Vehicule WHERE Immatr='0123-H-60'));

