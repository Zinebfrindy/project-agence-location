const pool = require('../config/db');

const getPagination = (q) => {
  const page = Math.max(1, parseInt(q.page) || 1);
  const limit = Math.max(1, parseInt(q.limit) || 20);
  return { page, limit, offset: (page - 1) * limit };
};

// GET /api/paiements
const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const [[{ total }], [rows]] = await Promise.all([
      pool.query('SELECT COUNT(*) AS total FROM Paiement'),
      pool.query(`
        SELECT p.*, co.Date_dep, co.Date_rtr, co.TTC
        FROM Paiement p JOIN Contrat co ON p.Num_cont = co.Num_cont
        ORDER BY p.Num_paie DESC LIMIT ? OFFSET ?`, [limit, offset]),
    ]);
    res.json({ success: true, data: { total, page, limit, rows }, message: 'OK' });
  } catch (err) { next(err); }
};

// GET /api/paiements/:id
const getById = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Paiement WHERE Num_paie = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Paiement introuvable.', data: null });
    res.json({ success: true, data: rows[0], message: 'OK' });
  } catch (err) { next(err); }
};

// POST /api/paiements
const create = async (req, res, next) => {
  try {
    const { Montant, Mode_paiement, Date_paiement, Quittance, Num_cont } = req.body;
    if (!Montant || !Mode_paiement || !Date_paiement || !Num_cont) {
      return res.status(400).json({ success: false, message: 'Champs obligatoires manquants.', data: null });
    }
    const [result] = await pool.query(
      'INSERT INTO Paiement (Montant, Mode_paiement, Date_paiement, Quittance, Num_cont) VALUES (?, ?, ?, ?, ?)',
      [Montant, Mode_paiement, Date_paiement, Quittance || null, Num_cont]
    );
    res.status(201).json({ success: true, data: { id: result.insertId }, message: 'Paiement enregistré.' });
  } catch (err) { next(err); }
};

// PUT /api/paiements/:id
const update = async (req, res, next) => {
  try {
    const { Montant, Mode_paiement, Date_paiement, Quittance, Num_cont } = req.body;
    const [result] = await pool.query(
      'UPDATE Paiement SET Montant=?, Mode_paiement=?, Date_paiement=?, Quittance=?, Num_cont=? WHERE Num_paie=?',
      [Montant, Mode_paiement, Date_paiement, Quittance, Num_cont, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Paiement introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Paiement mis à jour.' });
  } catch (err) { next(err); }
};

// DELETE /api/paiements/:id
const remove = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM Paiement WHERE Num_paie = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Paiement introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Paiement supprimé.' });
  } catch (err) { next(err); }
};

module.exports = { getAll, getById, create, update, remove };
