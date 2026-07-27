const pool = require('../config/db');

const getPagination = (q) => {
  const page = Math.max(1, parseInt(q.page) || 1);
  const limit = Math.max(1, parseInt(q.limit) || 20);
  return { page, limit, offset: (page - 1) * limit };
};

// GET /api/categories
const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const [[{ total }], [rows]] = await Promise.all([
      pool.query('SELECT COUNT(*) AS total FROM Categorie_vehicule'),
      pool.query('SELECT * FROM Categorie_vehicule ORDER BY Ref_cat LIMIT ? OFFSET ?', [limit, offset]),
    ]);
    res.json({ success: true, data: { total, page, limit, rows }, message: 'OK' });
  } catch (err) { next(err); }
};

// GET /api/categories/:id
const getById = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Categorie_vehicule WHERE Ref_cat = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Catégorie introuvable.', data: null });
    res.json({ success: true, data: rows[0], message: 'OK' });
  } catch (err) { next(err); }
};

// POST /api/categories
const create = async (req, res, next) => {
  try {
    const { Ref_cat, Nom, Prix_jours } = req.body;
    if (!Ref_cat || !Nom || Prix_jours === undefined) {
      return res.status(400).json({ success: false, message: 'Champs obligatoires manquants.', data: null });
    }
    await pool.query('INSERT INTO Categorie_vehicule (Ref_cat, Nom, Prix_jours) VALUES (?, ?, ?)', [Ref_cat, Nom, Prix_jours]);
    res.status(201).json({ success: true, data: { id: Ref_cat }, message: 'Catégorie créée.' });
  } catch (err) { next(err); }
};

// PUT /api/categories/:id
const update = async (req, res, next) => {
  try {
    const { Nom, Prix_jours } = req.body;
    const [result] = await pool.query(
      'UPDATE Categorie_vehicule SET Nom=?, Prix_jours=? WHERE Ref_cat=?',
      [Nom, Prix_jours, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Catégorie introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Catégorie mise à jour.' });
  } catch (err) { next(err); }
};

// DELETE /api/categories/:id
const remove = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM Categorie_vehicule WHERE Ref_cat = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Catégorie introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Catégorie supprimée.' });
  } catch (err) { next(err); }
};

module.exports = { getAll, getById, create, update, remove };
