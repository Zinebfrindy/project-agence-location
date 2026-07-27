const pool = require('../config/db');

const getPagination = (q) => {
  const page = Math.max(1, parseInt(q.page) || 1);
  const limit = Math.max(1, parseInt(q.limit) || 20);
  return { page, limit, offset: (page - 1) * limit };
};

// GET /api/dommages
const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const [[{ total }], [rows]] = await Promise.all([
      pool.query('SELECT COUNT(*) AS total FROM Dommage'),
      pool.query(`
        SELECT d.*, v.Immatr, v.Marque, v.Modele
        FROM Dommage d JOIN Vehicule v ON d.Id_veh = v.Id_veh
        ORDER BY d.Date DESC LIMIT ? OFFSET ?`, [limit, offset]),
    ]);
    res.json({ success: true, data: { total, page, limit, rows }, message: 'OK' });
  } catch (err) { next(err); }
};

// GET /api/dommages/:id
const getById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT d.*, v.Immatr, v.Marque, v.Modele
      FROM Dommage d JOIN Vehicule v ON d.Id_veh = v.Id_veh
      WHERE d.Id_dmg = ?`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Dommage introuvable.', data: null });
    res.json({ success: true, data: rows[0], message: 'OK' });
  } catch (err) { next(err); }
};

// POST /api/dommages
const create = async (req, res, next) => {
  try {
    const { Date, Type, Description, Estimation_frais, Id_veh } = req.body;
    if (!Date || !Type || !Id_veh) {
      return res.status(400).json({ success: false, message: 'Champs obligatoires manquants.', data: null });
    }
    const [result] = await pool.query(
      'INSERT INTO Dommage (Date, Type, Description, Estimation_frais, Id_veh) VALUES (?, ?, ?, ?, ?)',
      [Date, Type, Description || null, Estimation_frais ?? 0, Id_veh]
    );
    res.status(201).json({ success: true, data: { id: result.insertId }, message: 'Dommage enregistré.' });
  } catch (err) { next(err); }
};

// PUT /api/dommages/:id
const update = async (req, res, next) => {
  try {
    const { Date, Type, Description, Estimation_frais, Id_veh } = req.body;
    const [result] = await pool.query(
      'UPDATE Dommage SET Date=?, Type=?, Description=?, Estimation_frais=?, Id_veh=? WHERE Id_dmg=?',
      [Date, Type, Description, Estimation_frais, Id_veh, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Dommage introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Dommage mis à jour.' });
  } catch (err) { next(err); }
};

// DELETE /api/dommages/:id
const remove = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM Dommage WHERE Id_dmg = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Dommage introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Dommage supprimé.' });
  } catch (err) { next(err); }
};

module.exports = { getAll, getById, create, update, remove };
