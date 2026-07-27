-- Seed Data for Abouelkacim Car Management

-- 1. Categories
INSERT IGNORE INTO Categorie_vehicule (Ref_cat, Nom, Prix_jours) VALUES
('CAT1', 'Compacte', 250.00),
('CAT2', 'Familiale', 400.00),
('CAT3', '4x4', 600.00),
('CAT4', 'Minibus', 800.00),
('CAT5', 'Luxe', 1200.00);

-- 2. Clients
INSERT IGNORE INTO Client (Nom, Prenom, Date_naiss, Num_piece, Type_piece, Num_permis, Date_exp_permis, Tel, Adresse) VALUES
('El Amrani', 'Youssef', '1985-04-12', 'A123456', 'CIN', 'P123456', '2030-05-15', '0601020304', '12 Rue des Fleurs, Casablanca'),
('Benali', 'Sara', '1990-08-25', 'B987654', 'CIN', 'P987654', '2028-11-20', '0611223344', '45 Avenue Hassan II, Rabat'),
('Dupont', 'Jean', '1978-02-03', 'PASS1234', 'Passeport', 'FR123456', '2029-01-10', '+33612345678', 'Paris, France'),
('Lahlou', 'Mehdi', '1995-12-30', 'C456789', 'CIN', 'P456789', '2032-09-05', '0622334455', 'Quartier Gauthier, Casablanca'),
('Chraibi', 'Kenza', '1988-06-18', 'D741852', 'CIN', 'P741852', '2027-04-12', '0633445566', 'Marrakech'),
('Tazi', 'Omar', '1982-11-05', 'E963258', 'CIN', 'P963258', '2031-10-30', '0644556677', 'Fès'),
('Smith', 'John', '1975-09-14', 'PASS5678', 'Passeport', 'UK987654', '2026-08-25', '+447911123456', 'London, UK'),
('Ziani', 'Fatima', '1992-03-22', 'F159357', 'CIN', 'P159357', '2033-02-15', '0655667788', 'Tanger'),
('Mansouri', 'Amine', '1989-07-09', 'G258147', 'CIN', 'P258147', '2029-06-18', '0666778899', 'Agadir'),
('Bennani', 'Salma', '1994-01-15', 'H369258', 'CIN', 'P369258', '2034-12-01', '0677889900', 'Rabat');

-- 3. Vehicules
INSERT IGNORE INTO Vehicule (Immatr, Marque, Modele, Couleur, Ref_cat) VALUES
('1234-A-50', 'Renault', 'Clio 5', 'Gris', 'CAT1'),
('5678-B-60', 'Peugeot', '208', 'Blanc', 'CAT1'),
('9012-C-40', 'Dacia', 'Duster', 'Noir', 'CAT3'),
('3456-D-30', 'Hyundai', 'Tucson', 'Bleu', 'CAT3'),
('7890-E-20', 'Volkswagen', 'Golf 8', 'Rouge', 'CAT2'),
('2345-F-10', 'Mercedes', 'Classe C', 'Noir', 'CAT5'),
('6789-G-50', 'Ford', 'Fiesta', 'Blanc', 'CAT1'),
('0123-H-60', 'Kia', 'Sportage', 'Gris', 'CAT3'),
('4567-I-40', 'Toyota', 'Yaris', 'Rouge', 'CAT1'),
('8901-J-30', 'BMW', 'Série 3', 'Bleu', 'CAT5');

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

-- 7. Second_conducteur
INSERT IGNORE INTO Second_conducteur (Nom, Prenom, Date_naiss, Num_piece, Type_piece, Num_permis, Date_exp_permis, Tel, Adresse) VALUES
('Saidi', 'Khalid', '1987-10-12', 'S112233', 'CIN', 'P112233', '2029-05-15', '0688997766', 'Casablanca'),
('Ouazzani', 'Nadia', '1992-04-05', 'O998877', 'CIN', 'P998877', '2030-01-20', '0699887766', 'Rabat');

-- Let's also add 2 sample contracts
-- Get an existing user id for Id_user (Assuming user ID 1 exists)
INSERT IGNORE INTO Contrat (Date_dep, H_dep, Lieu_dep, Date_rtr, H_rtr, Lieu_rtr, Km_auto, Duree, Montant_ht, TVA, TTC, Avance, Reste, Obs_dep, Obs_rtr, Statut, Id_user, Id_client, Id_veh) VALUES
('2026-04-20', '09:00:00', 'Agence Centre', '2026-04-25', '18:00:00', 'Aéroport', 1000, 5, 1250.00, 20.00, 1500.00, 500.00, 1000.00, 'RAS', 'RAS', 'Terminé', 1, (SELECT Id_client FROM Client WHERE Num_piece='A123456'), (SELECT Id_veh FROM Vehicule WHERE Immatr='1234-A-50')),
('2026-05-01', '10:00:00', 'Agence Centre', '2026-05-10', '10:00:00', 'Agence Centre', 2000, 9, 3600.00, 20.00, 4320.00, 1000.00, 3320.00, 'Petite rayure porte arriere', NULL, 'En_cours', 1, (SELECT Id_client FROM Client WHERE Num_piece='B987654'), (SELECT Id_veh FROM Vehicule WHERE Immatr='7890-E-20'));

-- Paiements for those contracts
INSERT IGNORE INTO Paiement (Montant, Mode_paiement, Date_paiement, Quittance, Num_cont) VALUES
(500.00, 'Espèces', '2026-04-20', 'Q-2026-001', (SELECT MAX(Num_cont) FROM Contrat WHERE Id_client = (SELECT Id_client FROM Client WHERE Num_piece='A123456'))),
(1000.00, 'Carte_bancaire', '2026-04-25', 'Q-2026-002', (SELECT MAX(Num_cont) FROM Contrat WHERE Id_client = (SELECT Id_client FROM Client WHERE Num_piece='A123456'))),
(1000.00, 'Virement', '2026-05-01', 'Q-2026-003', (SELECT MAX(Num_cont) FROM Contrat WHERE Id_client = (SELECT Id_client FROM Client WHERE Num_piece='B987654')));

-- Factures
INSERT IGNORE INTO Facture (Date_emission, Montant_ht, TVA, TTC, Num_cont) VALUES
('2026-04-25', 1250.00, 20.00, 1500.00, (SELECT MAX(Num_cont) FROM Contrat WHERE Id_client = (SELECT Id_client FROM Client WHERE Num_piece='A123456')));

