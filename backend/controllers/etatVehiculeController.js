const pool = require('../config/db');

const getPagination = (q) => {
  const page = Math.max(1, parseInt(q.page) || 1);
  const limit = Math.max(1, parseInt(q.limit) || 20);
  return { page, limit, offset: (page - 1) * limit };
};

// GET /api/etat-vehicules
const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const [[{ total }], [rows]] = await Promise.all([
      pool.query('SELECT COUNT(*) AS total FROM Etat_vehicule'),
      pool.query(`
        SELECT e.*, v.Immatr, v.Marque, v.Modele
        FROM Etat_vehicule e
        JOIN Contrat co ON e.Num_cont = co.Num_cont
        JOIN Vehicule v  ON co.Id_veh = v.Id_veh
        ORDER BY e.Id_etat DESC LIMIT ? OFFSET ?`, [limit, offset]),
    ]);
    res.json({ success: true, data: { total, page, limit, rows }, message: 'OK' });
  } catch (err) { next(err); }
};

// GET /api/etat-vehicules/:id
const getById = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Etat_vehicule WHERE Id_etat = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'État introuvable.', data: null });
    res.json({ success: true, data: rows[0], message: 'OK' });
  } catch (err) { next(err); }
};

// POST /api/etat-vehicules
const create = async (req, res, next) => {
  try {
    const { Type_etat, Km, Niveau_carburant, Etat_pneus, Carrosserie, Vitres, Interieur, Roue_secours, Decision_circulation, Observation, Num_cont } = req.body;
    if (!Type_etat || Km === undefined || !Niveau_carburant || !Etat_pneus || !Num_cont) {
      return res.status(400).json({ success: false, message: 'Champs obligatoires manquants.', data: null });
    }
    const [result] = await pool.query(
      'INSERT INTO Etat_vehicule (Type_etat, Km, Niveau_carburant, Etat_pneus, Carrosserie, Vitres, Interieur, Roue_secours, Decision_circulation, Observation, Num_cont) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [Type_etat, Km, Niveau_carburant, Etat_pneus, Carrosserie || 'Bon', Vitres || 'Bon', Interieur || 'Bon', Roue_secours ?? 1, Decision_circulation || 'Apte', Observation || null, Num_cont]
    );
    res.status(201).json({ success: true, data: { id: result.insertId }, message: 'État créé.' });
  } catch (err) { next(err); }
};

// PUT /api/etat-vehicules/:id
const update = async (req, res, next) => {
  try {
    const { Type_etat, Km, Niveau_carburant, Etat_pneus, Carrosserie, Vitres, Interieur, Roue_secours, Decision_circulation, Observation, Num_cont } = req.body;
    const [result] = await pool.query(
      'UPDATE Etat_vehicule SET Type_etat=?, Km=?, Niveau_carburant=?, Etat_pneus=?, Carrosserie=?, Vitres=?, Interieur=?, Roue_secours=?, Decision_circulation=?, Observation=?, Num_cont=? WHERE Id_etat=?',
      [Type_etat, Km, Niveau_carburant, Etat_pneus, Carrosserie, Vitres, Interieur, Roue_secours, Decision_circulation, Observation, Num_cont, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'État introuvable.', data: null });
    res.json({ success: true, data: null, message: 'État mis à jour.' });
  } catch (err) { next(err); }
};

// DELETE /api/etat-vehicules/:id
const remove = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM Etat_vehicule WHERE Id_etat = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'État introuvable.', data: null });
    res.json({ success: true, data: null, message: 'État supprimé.' });
  } catch (err) { next(err); }
};

module.exports = { getAll, getById, create, update, remove };
