const pool = require('../config/db');

const getPagination = (q) => {
  const page = Math.max(1, parseInt(q.page) || 1);
  const limit = Math.max(1, parseInt(q.limit) || 20);
  return { page, limit, offset: (page - 1) * limit };
};

const CONTRAT_JOIN = `
  SELECT co.*,
    u.Nom AS User_nom, u.Prenom AS User_prenom,
    cl.Nom AS Client_nom, cl.Prenom AS Client_prenom,
    cl.Date_naiss AS Client_date_naiss, cl.Tel AS Client_tel,
    cl.Adresse AS Client_adresse, cl.Num_permis AS Client_num_permis,
    cl.Date_exp_permis AS Client_date_exp_permis,
    cl.Type_piece AS Client_type_piece, cl.Num_piece AS Client_num_piece,
    v.Immatr, v.Marque, v.Modele, v.Couleur,
    cat.Prix_jours,
    sc.Nom AS Second_nom, sc.Prenom AS Second_prenom,
    sc.Date_naiss AS Second_date_naiss, sc.Num_permis AS Second_num_permis,
    sc.Date_exp_permis AS Second_date_exp_permis,
    sc.Type_piece AS Second_type_piece, sc.Num_piece AS Second_num_piece,
    sc.Tel AS Second_tel, sc.Adresse AS Second_adresse,
    -- État Départ
    ev_dep.Id_etat AS Dep_id_etat,
    ev_dep.Km AS Etat_km, ev_dep.Niveau_carburant, ev_dep.Etat_pneus,
    ev_dep.Carrosserie, ev_dep.Vitres, ev_dep.Interieur,
    ev_dep.Roue_secours, ev_dep.Decision_circulation, ev_dep.Observation,
    -- État Retour
    ev_rtr.Id_etat AS Rtr_id_etat,
    ev_rtr.Km AS Rtr_km, ev_rtr.Niveau_carburant AS Rtr_carburant,
    ev_rtr.Etat_pneus AS Rtr_pneus, ev_rtr.Carrosserie AS Rtr_carrosserie,
    ev_rtr.Vitres AS Rtr_vitres, ev_rtr.Interieur AS Rtr_interieur,
    ev_rtr.Roue_secours AS Rtr_roue_secours,
    ev_rtr.Decision_circulation AS Rtr_decision,
    ev_rtr.Observation AS Rtr_observation
  FROM Contrat co
  JOIN Utilisateur u ON co.Id_user = u.Id_user
  JOIN Client cl ON co.Id_client = cl.Id_client
  JOIN Vehicule v ON co.Id_veh = v.Id_veh
  LEFT JOIN Categorie_vehicule cat ON v.Ref_cat = cat.Ref_cat
  LEFT JOIN Second_conducteur sc ON co.Id_second = sc.Id_second
  LEFT JOIN Etat_vehicule ev_dep ON co.Num_cont = ev_dep.Num_cont AND ev_dep.Type_etat = 'Départ'
  LEFT JOIN Etat_vehicule ev_rtr ON co.Num_cont = ev_rtr.Num_cont AND ev_rtr.Type_etat = 'Retour'
`;

// GET /api/contrats
const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const [[{ total }], [rows]] = await Promise.all([
      pool.query('SELECT COUNT(*) AS total FROM Contrat'),
      pool.query(`${CONTRAT_JOIN} ORDER BY co.Num_cont DESC LIMIT ? OFFSET ?`, [limit, offset]),
    ]);
    res.json({ success: true, data: { total, page, limit, rows }, message: 'OK' });
  } catch (err) { next(err); }
};

// GET /api/contrats/:id
const getById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(`${CONTRAT_JOIN} WHERE co.Num_cont = ?`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Contrat introuvable.', data: null });
    res.json({ success: true, data: rows[0], message: 'OK' });
  } catch (err) { next(err); }
};

// GET /api/contrats/client/:id
const getByClient = async (req, res, next) => {
  try {
    const [rows] = await pool.query(`${CONTRAT_JOIN} WHERE co.Id_client = ? ORDER BY co.Num_cont DESC`, [req.params.id]);
    res.json({ success: true, data: rows, message: 'OK' });
  } catch (err) { next(err); }
};

// GET /api/contrats/vehicule/:id
const getByVehicule = async (req, res, next) => {
  try {
    const [rows] = await pool.query(`${CONTRAT_JOIN} WHERE co.Id_veh = ? ORDER BY co.Num_cont DESC`, [req.params.id]);
    res.json({ success: true, data: rows, message: 'OK' });
  } catch (err) { next(err); }
};

// POST /api/contrats
const create = async (req, res, next) => {
  try {
    const {
      Date_dep, H_dep, Lieu_dep, Date_rtr, H_rtr, Lieu_rtr,
      Km_auto, Duree, Montant_ht, TVA, TTC, Avance, Reste,
      Obs_dep, Obs_rtr, Statut, Id_user, Id_client, Id_veh, Id_second,
    } = req.body;

    if (!Date_dep || !H_dep || !Lieu_dep || !Date_rtr || !H_rtr || !Lieu_rtr ||
        !Duree || !Montant_ht || !Id_user || !Id_client || !Id_veh) {
      return res.status(400).json({ success: false, message: 'Champs obligatoires manquants.', data: null });
    }

    const depDatetime = `${Date_dep} ${H_dep}:00`;
    const rtrDatetime = `${Date_rtr} ${H_rtr}:00`;

    // Overlap validation precisely with time
    const [overlap] = await pool.query(`
      SELECT Num_cont, Date_rtr, H_rtr FROM Contrat
      WHERE Id_veh = ? 
        AND Statut NOT IN ('Annulé', 'Terminé')
        AND CONCAT(Date_dep, ' ', H_dep, ':00') < ? 
        AND CONCAT(Date_rtr, ' ', H_rtr, ':00') > ?
      ORDER BY Date_rtr DESC
    `, [Id_veh, rtrDatetime, depDatetime]);

    if (overlap.length > 0) {
      const latestRtrDate = overlap[0].Date_rtr;
      const latestRtrTime = overlap[0].H_rtr || '00:00';
      const formattedLatestRtr = new Date(latestRtrDate).toISOString().split('T')[0];
      return res.status(400).json({ 
        success: false, 
        message: `Le véhicule est déjà réservé durant cette période. La fin du contrat existant est le ${formattedLatestRtr} à ${latestRtrTime}.`, 
        data: null 
      });
    }

    // Safe parsing of numerics
    const parsedKm = parseInt(Km_auto, 10) || 0;
    const parsedDuree = parseInt(Duree, 10) || 0;
    const parsedHt = parseFloat(Montant_ht) || 0;
    const parsedTva = parseFloat(TVA) ?? 20;
    const parsedTtc = parseFloat(TTC) || 0;
    const parsedAvance = parseFloat(Avance) || 0;
    const parsedReste = parseFloat(Reste) || 0;

    const [result] = await pool.query(`
      INSERT INTO Contrat
        (Date_dep, H_dep, Lieu_dep, Date_rtr, H_rtr, Lieu_rtr,
         Km_auto, Duree, Montant_ht, TVA, TTC, Avance, Reste,
         Obs_dep, Obs_rtr, Statut, Id_user, Id_client, Id_veh, Id_second)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [Date_dep, H_dep, Lieu_dep, Date_rtr, H_rtr, Lieu_rtr,
       parsedKm, parsedDuree, parsedHt, parsedTva, parsedTtc, parsedAvance, parsedReste,
       Obs_dep || null, Obs_rtr || null, Statut || 'En_attente',
       Id_user, Id_client, Id_veh, Id_second || null]
    );
    res.status(201).json({ success: true, data: { id: result.insertId }, message: 'Contrat créé.' });
  } catch (err) { next(err); }
};

// PUT /api/contrats/:id
const update = async (req, res, next) => {
  try {
    const {
      Date_dep, H_dep, Lieu_dep, Date_rtr, H_rtr, Lieu_rtr,
      Km_auto, Duree, Montant_ht, TVA, TTC, Avance, Reste,
      Obs_dep, Obs_rtr, Statut, Id_user, Id_client, Id_veh, Id_second,
    } = req.body;

    const depDatetime = `${Date_dep} ${H_dep}:00`;
    const rtrDatetime = `${Date_rtr} ${H_rtr}:00`;

    // Overlap validation precisely with time
    const [overlap] = await pool.query(`
      SELECT Num_cont, Date_rtr, H_rtr FROM Contrat
      WHERE Id_veh = ? 
        AND Num_cont != ?
        AND Statut NOT IN ('Annulé', 'Terminé')
        AND CONCAT(Date_dep, ' ', H_dep, ':00') < ? 
        AND CONCAT(Date_rtr, ' ', H_rtr, ':00') > ?
      ORDER BY Date_rtr DESC
    `, [Id_veh, req.params.id, rtrDatetime, depDatetime]);

    if (overlap.length > 0) {
      const latestRtrDate = overlap[0].Date_rtr;
      const latestRtrTime = overlap[0].H_rtr || '00:00';
      const formattedLatestRtr = new Date(latestRtrDate).toISOString().split('T')[0];
      return res.status(400).json({ 
        success: false, 
        message: `Le véhicule est déjà réservé durant cette période. La fin du contrat existant est le ${formattedLatestRtr} à ${latestRtrTime}.`, 
        data: null 
      });
    }

    // Safe parsing of numerics
    const parsedKm = parseInt(Km_auto, 10) || 0;
    const parsedDuree = parseInt(Duree, 10) || 0;
    const parsedHt = parseFloat(Montant_ht) || 0;
    const parsedTva = parseFloat(TVA) ?? 20;
    const parsedTtc = parseFloat(TTC) || 0;
    const parsedAvance = parseFloat(Avance) || 0;
    const parsedReste = parseFloat(Reste) || 0;

    const [result] = await pool.query(`
      UPDATE Contrat SET
        Date_dep=?, H_dep=?, Lieu_dep=?, Date_rtr=?, H_rtr=?, Lieu_rtr=?,
        Km_auto=?, Duree=?, Montant_ht=?, TVA=?, TTC=?, Avance=?, Reste=?,
        Obs_dep=?, Obs_rtr=?, Statut=?, Id_user=?, Id_client=?, Id_veh=?, Id_second=?
      WHERE Num_cont=?`,
      [Date_dep, H_dep, Lieu_dep, Date_rtr, H_rtr, Lieu_rtr,
       parsedKm, parsedDuree, parsedHt, parsedTva, parsedTtc, parsedAvance, parsedReste,
       Obs_dep, Obs_rtr, Statut, Id_user, Id_client, Id_veh, Id_second || null,
       req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Contrat introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Contrat mis à jour.' });
  } catch (err) { next(err); }
};

// DELETE /api/contrats/:id
const remove = async (req, res, next) => {
  try {
    // Delete related factures first (ON DELETE RESTRICT prevents deletion otherwise)
    await pool.query('DELETE FROM Facture WHERE Num_cont = ?', [req.params.id]);
    const [result] = await pool.query('DELETE FROM Contrat WHERE Num_cont = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Contrat introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Contrat supprimé.' });
  } catch (err) { next(err); }
};

module.exports = { getAll, getById, getByClient, getByVehicule, create, update, remove };
