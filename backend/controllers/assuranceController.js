const pool = require('../config/db');

const getPagination = (q) => {
  const page = Math.max(1, parseInt(q.page) || 1);
  const limit = Math.max(1, parseInt(q.limit) || 20);
  return { page, limit, offset: (page - 1) * limit };
};

// GET /api/assurances
const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const [[{ total }], [rows]] = await Promise.all([
      pool.query('SELECT COUNT(*) AS total FROM Assurance'),
      pool.query(`
        SELECT a.*, v.Immatr, v.Marque, v.Modele
        FROM Assurance a JOIN Vehicule v ON a.Id_veh = v.Id_veh
        ORDER BY a.Date_fin DESC LIMIT ? OFFSET ?`, [limit, offset]),
    ]);
    res.json({ success: true, data: { total, page, limit, rows }, message: 'OK' });
  } catch (err) { next(err); }
};

// GET /api/assurances/:id
const getById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT a.*, v.Immatr, v.Marque, v.Modele
      FROM Assurance a JOIN Vehicule v ON a.Id_veh = v.Id_veh
      WHERE a.Num_police = ?`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Assurance introuvable.', data: null });
    res.json({ success: true, data: rows[0], message: 'OK' });
  } catch (err) { next(err); }
};

// POST /api/assurances
const create = async (req, res, next) => {
  try {
    const { Num_police, Compagnie, Type_couverture, Montant_couverture, Date_deb, Date_fin, Id_veh } = req.body;
    if (!Num_police || !Compagnie || !Type_couverture || !Montant_couverture || !Date_deb || !Date_fin || !Id_veh) {
      return res.status(400).json({ success: false, message: 'Champs obligatoires manquants.', data: null });
    }
    await pool.query(
      'INSERT INTO Assurance (Num_police, Compagnie, Type_couverture, Montant_couverture, Date_deb, Date_fin, Id_veh) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [Num_police, Compagnie, Type_couverture, Montant_couverture, Date_deb, Date_fin, Id_veh]
    );
    res.status(201).json({ success: true, data: { id: Num_police }, message: 'Assurance créée.' });
  } catch (err) { next(err); }
};

// PUT /api/assurances/:id
const update = async (req, res, next) => {
  try {
    const { Compagnie, Type_couverture, Montant_couverture, Date_deb, Date_fin, Id_veh } = req.body;
    const [result] = await pool.query(
      'UPDATE Assurance SET Compagnie=?, Type_couverture=?, Montant_couverture=?, Date_deb=?, Date_fin=?, Id_veh=? WHERE Num_police=?',
      [Compagnie, Type_couverture, Montant_couverture, Date_deb, Date_fin, Id_veh, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Assurance introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Assurance mise à jour.' });
  } catch (err) { next(err); }
};

// DELETE /api/assurances/:id
const remove = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM Assurance WHERE Num_police = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Assurance introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Assurance supprimée.' });
  } catch (err) { next(err); }
};

module.exports = { getAll, getById, create, update, remove };
