const pool = require('../config/db');

const getPagination = (q) => {
  const page = Math.max(1, parseInt(q.page) || 1);
  const limit = Math.max(1, parseInt(q.limit) || 20);
  return { page, limit, offset: (page - 1) * limit };
};

// GET /api/maintenances
const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const [[{ total }], [rows]] = await Promise.all([
      pool.query('SELECT COUNT(*) AS total FROM Maintenance'),
      pool.query(`
        SELECT m.*, v.Immatr, v.Marque, v.Modele
        FROM Maintenance m JOIN Vehicule v ON m.Id_veh = v.Id_veh
        ORDER BY m.Id_maint DESC LIMIT ? OFFSET ?`, [limit, offset]),
    ]);
    res.json({ success: true, data: { total, page, limit, rows }, message: 'OK' });
  } catch (err) { next(err); }
};

// GET /api/maintenances/:id
const getById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT m.*, v.Immatr, v.Marque, v.Modele
      FROM Maintenance m JOIN Vehicule v ON m.Id_veh = v.Id_veh
      WHERE m.Id_maint = ?`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Maintenance introuvable.', data: null });
    res.json({ success: true, data: rows[0], message: 'OK' });
  } catch (err) { next(err); }
};

// POST /api/maintenances
const create = async (req, res, next) => {
  try {
    const { Type_intervention, Description, Date_deb, Date_fin, Cout, Statut, Id_veh } = req.body;
    if (!Type_intervention || !Date_deb || !Id_veh) {
      return res.status(400).json({ success: false, message: 'Champs obligatoires manquants.', data: null });
    }
    const [result] = await pool.query(
      'INSERT INTO Maintenance (Type_intervention, Description, Date_deb, Date_fin, Cout, Statut, Id_veh) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [Type_intervention, Description || null, Date_deb, Date_fin || null, Cout ?? 0, Statut || 'Planifiée', Id_veh]
    );
    res.status(201).json({ success: true, data: { id: result.insertId }, message: 'Maintenance créée.' });
  } catch (err) { next(err); }
};

// PUT /api/maintenances/:id
const update = async (req, res, next) => {
  try {
    const { Type_intervention, Description, Date_deb, Date_fin, Cout, Statut, Id_veh } = req.body;
    const [result] = await pool.query(
      'UPDATE Maintenance SET Type_intervention=?, Description=?, Date_deb=?, Date_fin=?, Cout=?, Statut=?, Id_veh=? WHERE Id_maint=?',
      [Type_intervention, Description, Date_deb, Date_fin, Cout, Statut, Id_veh, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Maintenance introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Maintenance mise à jour.' });
  } catch (err) { next(err); }
};

// DELETE /api/maintenances/:id
const remove = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM Maintenance WHERE Id_maint = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Maintenance introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Maintenance supprimée.' });
  } catch (err) { next(err); }
};

module.exports = { getAll, getById, create, update, remove };
