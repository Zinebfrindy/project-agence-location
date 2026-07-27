const pool = require('../config/db');

const getPagination = (q) => {
  const page = Math.max(1, parseInt(q.page) || 1);
  const limit = Math.max(1, parseInt(q.limit) || 20);
  return { page, limit, offset: (page - 1) * limit };
};

// GET /api/vehicules
const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const [[{ total }], [rows]] = await Promise.all([
      pool.query('SELECT COUNT(*) AS total FROM Vehicule'),
      pool.query(`
        SELECT v.*, c.Nom AS Categorie_nom, c.Prix_jours,
          (SELECT ev.Km FROM Etat_vehicule ev
           JOIN Contrat co2 ON ev.Num_cont = co2.Num_cont
           WHERE co2.Id_veh = v.Id_veh
           ORDER BY ev.Id_etat DESC LIMIT 1) AS Km_actuel,
          NOT EXISTS (
            SELECT 1 FROM Contrat co
            WHERE co.Id_veh = v.Id_veh
              AND co.Statut IN ('En_cours', 'En_attente')
              AND CURRENT_DATE() BETWEEN co.Date_dep AND co.Date_rtr
          ) AS Est_Disponible
        FROM Vehicule v
        JOIN Categorie_vehicule c ON v.Ref_cat = c.Ref_cat
        ORDER BY v.Id_veh DESC LIMIT ? OFFSET ?`, [limit, offset]),
    ]);
    res.json({ success: true, data: { total, page, limit, rows }, message: 'OK' });
  } catch (err) { next(err); }
};

// GET /api/vehicules/disponible  ← must be registered BEFORE /:id
const getDisponibles = async (req, res, next) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const [rows] = await pool.query(`
      SELECT v.*, c.Nom AS Categorie_nom, c.Prix_jours,
        (SELECT ev.Km FROM Etat_vehicule ev
         JOIN Contrat co2 ON ev.Num_cont = co2.Num_cont
         WHERE co2.Id_veh = v.Id_veh
         ORDER BY ev.Id_etat DESC LIMIT 1) AS Km_actuel
      FROM Vehicule v
      JOIN Categorie_vehicule c ON v.Ref_cat = c.Ref_cat
      WHERE v.Id_veh NOT IN (
        SELECT Id_veh FROM Contrat
        WHERE Statut IN ('En_cours', 'En_attente')
          AND Date_dep <= ? AND Date_rtr >= ?
      )
      ORDER BY v.Marque, v.Modele`, [today, today]);
    res.json({ success: true, data: rows, message: 'OK' });
  } catch (err) { next(err); }
};

// GET /api/vehicules/:id
const getById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT v.*, c.Nom AS Categorie_nom, c.Prix_jours,
        (SELECT ev.Km FROM Etat_vehicule ev
         JOIN Contrat co2 ON ev.Num_cont = co2.Num_cont
         WHERE co2.Id_veh = v.Id_veh
         ORDER BY ev.Id_etat DESC LIMIT 1) AS Km_actuel
      FROM Vehicule v
      JOIN Categorie_vehicule c ON v.Ref_cat = c.Ref_cat
      WHERE v.Id_veh = ?`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Véhicule introuvable.', data: null });
    res.json({ success: true, data: rows[0], message: 'OK' });
  } catch (err) { next(err); }
};

// POST /api/vehicules
const create = async (req, res, next) => {
  try {
    const { Immatr, Marque, Modele, Couleur, Ref_cat } = req.body;
    if (!Immatr || !Marque || !Modele || !Couleur || !Ref_cat) {
      return res.status(400).json({ success: false, message: 'Champs obligatoires manquants.', data: null });
    }
    const [result] = await pool.query(
      'INSERT INTO Vehicule (Immatr, Marque, Modele, Couleur, Ref_cat) VALUES (?, ?, ?, ?, ?)',
      [Immatr, Marque, Modele, Couleur, Ref_cat]
    );
    res.status(201).json({ success: true, data: { id: result.insertId }, message: 'Véhicule créé.' });
  } catch (err) { next(err); }
};

// PUT /api/vehicules/:id
const update = async (req, res, next) => {
  try {
    const { Immatr, Marque, Modele, Couleur, Ref_cat } = req.body;
    const [result] = await pool.query(
      'UPDATE Vehicule SET Immatr=?, Marque=?, Modele=?, Couleur=?, Ref_cat=? WHERE Id_veh=?',
      [Immatr, Marque, Modele, Couleur, Ref_cat, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Véhicule introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Véhicule mis à jour.' });
  } catch (err) { next(err); }
};

// DELETE /api/vehicules/:id
const remove = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM Vehicule WHERE Id_veh = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Véhicule introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Véhicule supprimé.' });
  } catch (err) { next(err); }
};

module.exports = { getAll, getDisponibles, getById, create, update, remove };
